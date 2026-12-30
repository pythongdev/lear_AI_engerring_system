// Test NV-15 — Claude viết TRƯỚC khi sửa code. Giữ ADR-152 trên trang Nhân viên: việc chờ trước khối số (điểm 1), thẻ sát mép
// dưới sm (điểm 5), vùng chạm 44 px đặt ở nơi dùng kể cả hộp thoại (điểm 6). ADR-172: danh sách và lịch tháng một cách bày ở
// mọi bề rộng, không bảng (NV2-02, NV2-05).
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
  username: name, phone: null, email: null, created_at: "2026-01-01T00:00:00Z", google_linked: false, rejection_reason: null,
});
const coChoDuyet: K["Accounts"] = { accounts: [
  account(1, "Chủ Lan", "hoat_dong", 1, "owner"), account(3, "Hoa", "hoat_dong", 3, "trang_banh"), account(5, "Bình", "cho_duyet", null, null),
] };
const khongChoDuyet: K["Accounts"] = { accounts: coChoDuyet.accounts.filter((t) => t.status !== "cho_duyet") };
const attendance: K["AttendanceDays"] = { attendance_days: [{
  attendance_day_id: 1, worker_person_id: 3, worker_name: "Hoa", work_date: "2026-12-06", arrived_at: "2026-12-05T17:15:00Z",
  left_at: null, person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-05T18:00:00Z",
  cancelled_at: null, cancelled_by_person_id: null, cancelled_by_name: null, cancel_note: null,
}] };
const records: K["TrainingRecords"] = { training_records: [{
  training_record_id: 1, training_lesson_id: null, training_lesson_name: null, trainee_person_id: 9, trainee_name: "Mai", rating: "not_yet", remark: null,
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

describe("NV2-02 — danh sách nhân viên mọi bề rộng", () => {
  it.each([true, false])("dienThoai=%s: một danh sách dòng, không bảng; link hồ sơ cao 44 px", async (dt) => {
    dienThoai(dt);
    moTrang();
    const ds = await screen.findByRole("list", { name: "Danh sách nhân viên" });
    expect(screen.queryByRole("table")).toBeNull();
    const xem = within(ds).getByRole("link", { name: "Xem hồ sơ Hoa" });
    expect(xem.className).toContain("min-h-11");
    fireEvent.click(xem);
    expect(dieuHuong.replace).toHaveBeenCalledWith("/chu-quan/nhan-vien?nguoi=3");
  });
});

describe("NV2-05 — lịch chấm công mọi bề rộng", () => {
  it.each([true, false])("dienThoai=%s: một lưới bảy cột, không bảng, không danh sách 31 dòng; ngày sau hôm nay tắt", async (dt) => {
    dienThoai(dt);
    dieuHuong.query = "nguoi=3";
    moTrang();
    fireEvent.click(await screen.findByRole("button", { name: "Công, tiền" }));
    fireEvent.click(await screen.findByRole("button", { name: /^Chấm công/ }));
    const lich = await screen.findByRole("group", { name: "Lịch chấm công tháng 12/2026" });
    expect(lich.className).toContain("grid-cols-7");
    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.queryByRole("list", { name: "Lịch chấm công tháng" })).toBeNull();
    const ngay = within(lich).getAllByRole<HTMLButtonElement>("button");
    expect(ngay).toHaveLength(31);
    expect(ngay[5].getAttribute("aria-label")).toBe("Ngày 06/12: có đi làm 00:15");
    expect(ngay[5].getAttribute("aria-current")).toBe("date");
    expect(ngay[4].getAttribute("aria-label")).toBe("Ngày 05/12: chưa ghi nhận");
    expect(ngay[6].disabled).toBe(true);
  });
});

describe("NV-15 — việc trước số, thẻ sát mép, vùng chạm", () => {
  it("có tài khoản chờ duyệt thì dòng việc chờ đứng trước khối số và mở ngăn Tài khoản", async () => {
    moTrang();
    const viec = await screen.findByRole("region", { name: "Cần xử lý" });
    expect(within(viec).getByText(/1 tài khoản chờ duyệt/)).toBeTruthy();
    const so = screen.getByRole("heading", { name: "Người làm" });
    expect(viec.compareDocumentPosition(so) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(within(viec).getByRole("button", { name: /tài khoản chờ duyệt/ }));
    expect(await screen.findByRole("region", { name: "Chờ duyệt" })).toBeTruthy();
  });

  it("không có tài khoản chờ duyệt thì không có dòng việc chờ", async () => {
    moTrang(khongChoDuyet);
    await screen.findByText(/^0 chờ duyệt/);
    expect(screen.queryByRole("region", { name: "Cần xử lý" })).toBeNull();
  });

  it("vỏ trang đặt vùng chạm 44 px cho nút và ô nhập; dòng tài khoản sát mép dưới sm; tiêu đề ngoài thẻ có lề chữ", async () => {
    moTrang();
    const h1 = await screen.findByRole("heading", { level: 1, name: "Nhân viên" });
    const dau = h1.closest("header")!;
    expect(dau.className).toContain("max-sm:px-3");
    const vo = dau.parentElement!;
    expect(vo.className).toContain("[&_button]:min-h-11");
    expect(vo.className).toContain("[&_select]:min-h-11");
    expect(screen.getByRole("button", { name: /^Duyệt, khoá, mở lại/ }).className).toContain("max-sm:rounded-none");
    expect(screen.getByRole("heading", { level: 2, name: "Người làm" }).className).toContain("max-sm:px-3");
    expect(screen.getByRole("heading", { level: 2, name: "Tài khoản đăng nhập" }).className).toContain("max-sm:px-3");
  });

  it("DTN-06 A1: từ thẻ Thông tin sang được ngăn Tài khoản, hồ sơ đóng", async () => {
    dieuHuong.query = "nguoi=3"; moTrang();
    fireEvent.click(await screen.findByRole("button", { name: "Thông tin" })); fireEvent.click(screen.getByRole("button", { name: "Mở Tài khoản đăng nhập" }));
    expect(dieuHuong.replace).toHaveBeenCalledWith("/chu-quan/nhan-vien"); expect(await screen.findByRole("region", { name: "Chờ duyệt" })).toBeTruthy();
  });

  it("hộp thoại của hồ sơ (ngoài vỏ trang) tự đặt vùng chạm 44 px", async () => {
    dieuHuong.query = "nguoi=3";
    moTrang();
    fireEvent.click(await screen.findByRole("button", { name: "Làm việc" }));
    fireEvent.click(await screen.findByRole("button", { name: /^Đánh giá của chủ quán/ }));
    // Ngăn hồ sơ cũng nằm ngoài vỏ trang: nút kỳ và Đọc lại của mục từng chỉ cao 32 px (đo 2026-12-23).
    expect(screen.getByRole("dialog", { name: "Hoa" }).className).toContain("[&_button]:min-h-11");
    fireEvent.click(await screen.findByRole("button", { name: "Thêm đánh giá" }));
    const hop = (await screen.findAllByRole("dialog")).at(-1)!;
    expect(hop.className).toContain("[&_button]:min-h-11");
  });
});
