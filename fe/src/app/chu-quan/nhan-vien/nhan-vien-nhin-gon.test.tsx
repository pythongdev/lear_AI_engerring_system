// Test NV-15 — Claude viết TRƯỚC khi sửa code. Giữ ADR-152 trên trang Nhân viên: việc chờ trước khối số (điểm 1), thẻ sát mép
// dưới sm (điểm 5), vùng chạm 44 px đặt ở nơi dùng kể cả hộp thoại (điểm 6), bảng thành dòng danh sách dưới sm mà không bớt
// cột hay ngày nào (điểm 7, 10). Trên sm và khi máy không có matchMedia vẫn là bảng như cũ.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { duLieuNhanVienRong } from "./nhan-vien-danh-gia-test-utils";
import Page from "./page";

type K = components["schemas"];
const dieuHuong = vi.hoisted(() => ({ replace: vi.fn(), query: "" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: dieuHuong.replace }),
  useSearchParams: () => new URLSearchParams(dieuHuong.query),
}));
function dienThoai(duoiSm: boolean) {
  vi.stubGlobal("matchMedia", vi.fn((query: string) => ({
    matches: duoiSm, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  })));
}
beforeEach(() => {
  dieuHuong.query = "";
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-05T18:30:00Z")); // Việt Nam đã là 06/12/2026
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

const profiles: K["StaffProfiles"] = { staff_profiles: [
  { person_id: 3, display_name: "Hoa", start_date: "2024-10-06" },
  { person_id: 9, display_name: "Mai", start_date: null },
] };
const account = (id: number, name: string, status: string, person: number | null, role: string | null): K["Accounts"]["accounts"][number] => ({
  account_id: id, display_name: name, status, person_id: person, role_code: role,
  username: name, phone: null, email: null, created_at: "2026-01-01T00:00:00Z",
});
const coChoDuyet: K["Accounts"] = { accounts: [
  account(1, "Chủ Lan", "hoat_dong", 1, "owner"), account(3, "Hoa", "hoat_dong", 3, "trang_banh"), account(5, "Bình", "cho_duyet", null, null),
] };
const khongChoDuyet: K["Accounts"] = { accounts: coChoDuyet.accounts.filter((t) => t.status !== "cho_duyet") };
const attendance: K["AttendanceDays"] = { attendance_days: [{
  attendance_day_id: 1, worker_person_id: 3, worker_name: "Hoa", work_date: "2026-12-06", arrived_at: "2026-12-05T17:15:00Z",
  person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-05T18:00:00Z",
  cancelled_at: null, cancelled_by_person_id: null, cancelled_by_name: null, cancel_note: null,
}] };
const records: K["TrainingRecords"] = { training_records: [{
  training_record_id: 1, trainee_person_id: 9, trainee_name: "Mai", rating: "not_yet", remark: null,
  person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-01T00:00:00Z", hidden_at: null, hidden_by_person_id: null, hidden_by_name: null,
}] };

function moTrang(accounts: K["Accounts"] = coChoDuyet) {
  const bodies: Record<string, unknown> = {
    ...duLieuNhanVienRong(),
    "/staff-profiles": profiles, "/attendance-days": attendance, "/training-records": records, "/accounts": accounts,
    "/sessions/current": { person_id: 1, display_name: "Chủ Lan", role_code: "owner", is_owner: true, must_change_password: false, counter_duty_id: 0 },
  };
  const fetch = async (request: Request) => {
    const path = new URL(request.url).pathname.replace(/^\/api/, "");
    return new Response(JSON.stringify(bodies[path] ?? { code: "khong_co_trong_hop_dong" }), {
      status: bodies[path] ? 200 : 599, headers: { "content-type": "application/json" },
    });
  };
  return render(<ApiProvider fetch={fetch}><Page /></ApiProvider>);
}

describe("NV-15 — danh sách nhân viên dưới sm", () => {
  it("dưới sm là danh sách dòng, mỗi dòng đủ tám cột của bảng và nút Xem hồ sơ cao 44 px", async () => {
    dienThoai(true);
    moTrang();
    const ds = await screen.findByRole("list", { name: "Danh sách nhân viên" });
    expect(screen.queryByRole("table", { name: "Danh sách nhân viên" })).toBeNull();
    const dong = within(ds).getAllByRole("listitem");
    expect(dong.map((d) => d.querySelector("[data-o='tieu-de']")?.textContent)).toEqual(["Hoa", "Mai"]);
    const hoa = within(dong[0]);
    expect(await hoa.findByText("Người tráng bánh")).toBeTruthy();
    for (const ten of ["Ngày bắt đầu / đã làm", "Hôm nay có đi làm", "Giờ đến", "Đánh giá gần nhất", "Việc đang giao / quá hạn", "Đào tạo"])
      expect(hoa.getByText(ten).tagName).toBe("DT");
    expect(hoa.getByText("06/10/2024")).toBeTruthy();
    expect(await hoa.findByText("Có")).toBeTruthy();
    expect(hoa.getByText("00:15")).toBeTruthy();
    expect(within(dong[1]).getByText("Chưa nhập")).toBeTruthy();
    expect(await within(dong[1]).findByText("Cần đào tạo")).toBeTruthy();
    const xem = hoa.getByRole("link", { name: "Xem hồ sơ Hoa" });
    expect(xem.className).toContain("min-h-11");
    fireEvent.click(xem);
    expect(dieuHuong.replace).toHaveBeenCalledWith("/chu-quan/nhan-vien?nguoi=3");
  });

  it("trên sm vẫn là bảng tám cột như cũ", async () => {
    dienThoai(false);
    moTrang();
    const bang = await screen.findByRole("table", { name: "Danh sách nhân viên" });
    expect(within(bang).getAllByRole("columnheader")).toHaveLength(8);
    expect(screen.queryByRole("list", { name: "Danh sách nhân viên" })).toBeNull();
    expect(within(bang).getByRole("link", { name: "Xem hồ sơ Hoa" }).className).toContain("min-h-11");
  });
});

describe("NV-15 — lịch chấm công dưới sm", () => {
  it("dưới sm mỗi ngày của tháng một dòng; ngày có công có Huỷ, ngày đã qua chưa có công có Tick, ngày sau hôm nay không có nút", async () => {
    dienThoai(true);
    dieuHuong.query = "nguoi=3";
    moTrang();
    const lich = await screen.findByRole("list", { name: "Lịch chấm công tháng" });
    expect(screen.queryByRole("table", { name: "Lịch chấm công tháng" })).toBeNull();
    const ngay = within(lich).getAllByRole("listitem");
    expect(ngay).toHaveLength(31);
    expect(ngay[0].querySelector("time")?.getAttribute("dateTime")).toBe("2026-12-01");
    expect(within(ngay[0]).getByText(/Thứ 3/)).toBeTruthy();
    const ngay6 = within(ngay[5]);
    expect(await ngay6.findByText("Có đi làm")).toBeTruthy();
    expect(ngay6.getByText("00:15")).toBeTruthy();
    expect(ngay6.getByRole("button", { name: /Huỷ/ })).toBeTruthy();
    expect(ngay[5].querySelector("time")?.getAttribute("aria-current")).toBe("date");
    expect(within(ngay[4]).getByRole("button", { name: "Tick có đi làm Hoa ngày 05/12/2026" })).toBeTruthy();
    expect(within(ngay[6]).queryAllByRole("button")).toHaveLength(0);
  });

  it("trên sm lịch vẫn là bảng bảy cột", async () => {
    dienThoai(false);
    dieuHuong.query = "nguoi=3";
    moTrang();
    const bang = await screen.findByRole("table", { name: "Lịch chấm công tháng" });
    expect(within(bang).getAllByRole("columnheader")).toHaveLength(7);
  });
});

describe("NV-15 — việc trước số, thẻ sát mép, vùng chạm", () => {
  it("có tài khoản chờ duyệt thì dòng việc chờ đứng trước khối số và dẫn tới phần Tài khoản", async () => {
    moTrang();
    const viec = await screen.findByRole("region", { name: "Việc cần xử lý" });
    expect(within(viec).getByText(/1 tài khoản chờ duyệt/)).toBeTruthy();
    const lienKet = within(viec).getByRole("link", { name: "Xem tài khoản chờ duyệt" });
    expect(lienKet.getAttribute("href")).toBe("#tai-khoan");
    expect(lienKet.className).toContain("min-h-11");
    const so = screen.getByRole("region", { name: "Tổng quan nhân viên" });
    expect(viec.compareDocumentPosition(so) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("không có tài khoản chờ duyệt thì không có dòng việc chờ", async () => {
    moTrang(khongChoDuyet);
    await screen.findByRole("heading", { name: "Chờ duyệt" });
    expect(screen.queryByRole("region", { name: "Việc cần xử lý" })).toBeNull();
  });

  it("vỏ trang đặt vùng chạm 44 px cho nút và ô nhập; thẻ số và nhóm tài khoản sát mép dưới sm; tiêu đề ngoài thẻ có lề chữ", async () => {
    moTrang();
    const h1 = await screen.findByRole("heading", { level: 1, name: "Nhân viên" });
    expect(h1.className).toContain("max-sm:px-3");
    const vo = h1.parentElement!;
    expect(vo.className).toContain("[&_button]:min-h-11");
    expect(vo.className).toContain("[&_select]:min-h-11");
    const theSo = within(screen.getByRole("region", { name: "Tổng người làm" })).getByText("Tổng người làm").closest("[data-slot='card']");
    expect(theSo?.className).toContain("max-sm:rounded-none");
    const nhom = (await screen.findByRole("heading", { name: "Chờ duyệt" })).closest("[data-slot='card']");
    expect(nhom?.className).toContain("max-sm:rounded-none");
    expect(screen.getByRole("heading", { level: 2, name: "Danh sách nhân viên" }).className).toContain("max-sm:px-3");
    expect(screen.getByRole("heading", { level: 2, name: "Tài khoản" }).className).toContain("max-sm:px-3");
  });

  it("hộp thoại của hồ sơ (ngoài vỏ trang) tự đặt vùng chạm 44 px", async () => {
    dieuHuong.query = "nguoi=3";
    moTrang();
    fireEvent.click(await screen.findByRole("button", { name: "Thêm đánh giá" }));
    const hop = await screen.findByRole("dialog");
    expect(hop.className).toContain("[&_button]:min-h-11");
  });
});
