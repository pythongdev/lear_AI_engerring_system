// Test hồi quy P4A-06 (nhân viên) — Claude viết TRƯỚC khi có code (L2). Người thi công làm cho xanh, KHÔNG sửa điều kiện kiểm.
// Giữ: người làm tự đăng ký, chủ quán duyệt và gán một trong BỐN vai trạm (shop-facts §3; không có `owner` — ADR-109 điểm 3
// Sửa đổi), từ chối, khoá người nghỉ, mở lại kèm mật khẩu tạm (ADR-109 điểm 9); trang KHÔNG bày mật khẩu và không có cửa
// xoá — tài khoản khoá vẫn nằm trong danh sách (QD không xoá cứng); duyệt chỉ gắn vào người chưa có tài khoản và không phải
// chủ quán (cờ chủ quán không có đường qua màn duyệt); không tự khoá chính mình; ghi chờ backend xác nhận rồi đọc lại,
// không ghi tay cache (ADR-102 điểm 2); bấm hai lần gửi một lệnh.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";
import { duLieuNhanVienRong } from "./nhan-vien-danh-gia-test-utils";

import Page from "./page";

type TaiKhoan = components["schemas"]["Accounts"]["accounts"][number];

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/chu-quan/nhan-vien",
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(cleanup);

function tk(account_id: number, display_name: string, status: TaiKhoan["status"], person_id: number | null = null,
  role_code: string | null = null): TaiKhoan {
  return {
    account_id, phone: account_id === 3 ? "0912345678" : null, username: display_name.toLowerCase().replace(/\s+/g, ""), email: account_id === 4 ? null : `tk${account_id}@gmail.com`,
    display_name, status, role_code, person_id, created_at: "2026-10-18T02:00:00Z", google_linked: false, rejection_reason: null,
  };
}

// Thứ tự backend cố ý trộn trạng thái: trang chia nhóm, giữ thứ tự trong nhóm.
const mauTaiKhoan = {
  accounts: [
    tk(1, "Chủ Lan", "hoat_dong", 1, "owner"),
    tk(2, "Minh", "cho_duyet"),
    tk(3, "Hoa", "hoat_dong", 3, "trang_banh"),
    tk(4, "Tuấn", "khoa", 4, "quay"),
    tk(5, "Bình", "cho_duyet"),
    tk(6, "Nam", "tu_choi"),
  ],
};
// Người 1 là chủ quán có tài khoản; người 3 đã có tài khoản; người 8 là chủ quán chưa có tài khoản; người 9 trống.
const mauNguoi = {
  people: [
    { person_id: 1, display_name: "Chủ Lan", is_owner: true },
    { person_id: 3, display_name: "Hoa", is_owner: false },
    { person_id: 8, display_name: "Chủ Hai", is_owner: true },
    { person_id: 9, display_name: "Cô Mai", is_owner: false },
  ],
};
const phien = { person_id: 1, display_name: "Chủ Lan", role_code: "owner", is_owner: true, must_change_password: false, counter_duty_id: 0, google_linked: false };

type TraLoi = { status: number; body?: unknown };
function moTrang(tl: { doc?: (lan: number) => TraLoi; nguoi?: () => TraLoi; ghi?: (g: GoiDen) => TraLoi } = {}) {
  let lan = 0;
  const bodies: Record<string, unknown> = duLieuNhanVienRong();
  return voiBackend(<Page />, (g) => {
    if (g.method === "GET" && g.path === "/accounts") {
      lan += 1;
      return tl.doc ? tl.doc(lan) : { status: 200, body: mauTaiKhoan };
    }
    if (g.method === "GET" && g.path === "/people") return tl.nguoi ? tl.nguoi() : { status: 200, body: mauNguoi };
    if (g.method === "GET" && g.path === "/sessions/current") return { status: 200, body: phien };
    if (g.method === "GET" && bodies[g.path]) return { status: 200, body: bodies[g.path] };
    if (g.method !== "GET") return tl.ghi ? tl.ghi(g) : { status: 599, body: { code: "khong_co_trong_hop_dong" } };
    return { status: 599, body: { code: "khong_co_trong_hop_dong" } };
  });
}
const soLanDoc = (g: GoiDen[], path = "/accounts") => g.filter((x) => x.method === "GET" && x.path === path).length;
const ghi = (g: GoiDen[]) => g.filter((x) => x.method !== "GET");
const ketQua = (account_id: number, status: string, person_id?: number) => ({ status: 200, body: { account_id, status, person_id } });

function go(o: HTMLElement, nhan: string, giaTri: string) {
  fireEvent.change(within(o).getByLabelText(nhan), { target: { value: giaTri } });
}
const oSai = (o: HTMLElement, nhan: string) => within(o).getByLabelText(nhan).getAttribute("aria-invalid");
// NV2-07: tài khoản nằm trong một ngăn, mỗi lần một nhóm; mỗi việc mở một ngăn chồng lên. Đường tới nút đổi, điều kiện kiểm giữ.
const bam = (nut: HTMLElement) => { nut.focus(); fireEvent.click(nut); };
const dongMo = () => screen.findByRole("button", { name: /^Duyệt, khoá, mở lại/ });
async function moNgan() {
  if (!screen.queryByRole("dialog", { name: "Tài khoản đăng nhập" })) bam(await dongMo());
  return screen.findByRole("group", { name: "Nhóm tài khoản" });
}
async function nhom(ten: string) {
  bam(within(await moNgan()).getByRole("button", { name: new RegExp(`^${ten} `) }));
  return screen.getByRole("region", { name: ten });
}
const nhomCuaNut: Record<string, string> = { "Duyệt": "Chờ duyệt", "Từ chối": "Chờ duyệt", "Khoá": "Đang làm", "Mở lại": "Đã khoá", "Duyệt lại": "Đã từ chối" };
async function mo(nhanNut: string) {
  await nhom(nhomCuaNut[nhanNut.replace(/ \S+$/, "")]);
  bam(await screen.findByRole("button", { name: nhanNut }));
  return screen.getByRole("form", { name: nhanNut });
}
const tenTrong = (vung: HTMLElement) => within(vung).getAllByRole("listitem").map((li) => li.querySelector("h3")?.textContent);

describe("trang nhân viên — danh sách", () => {
  it("đọc mọi tài khoản một lần, chia bốn nhóm theo thứ tự, giữ thứ tự backend trong nhóm", async () => {
    const goi = moTrang();
    expect(within(await moNgan()).getAllByRole("button").map((b) => b.textContent)).toEqual(["Chờ duyệt 2", "Đang làm 2", "Đã khoá 1", "Đã từ chối 1"]);
    expect(tenTrong(await nhom("Chờ duyệt"))).toEqual(["Minh", "Bình"]);
    expect(tenTrong(await nhom("Đang làm"))).toEqual(["Chủ Lan", "Hoa"]);
    expect(tenTrong(await nhom("Đã khoá"))).toEqual(["Tuấn"]);
    expect(tenTrong(await nhom("Đã từ chối"))).toEqual(["Nam"]);
    // NV-14: tiêu đề ngăn là h2, tên tài khoản là h3 ngay dưới.
    expect(screen.getByRole("heading", { name: "Tài khoản đăng nhập", level: 2 })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Nam", level: 3 })).toBeTruthy();
    // Không lọc theo trạng thái ở backend: một lần đọc cho cả bốn nhóm.
    expect(soLanDoc(goi)).toBe(1);
  });

  it("mỗi tài khoản bày số điện thoại, Gmail và vai theo tên của quán; không bày mật khẩu", async () => {
    moTrang();
    const dangLam = await nhom("Đang làm");
    const hoa = within(dangLam).getAllByRole("listitem")[1];
    expect(hoa.textContent).toContain("0912345678");
    expect(hoa.textContent).toContain("tk3@gmail.com");
    expect(hoa.textContent).toContain("Người tráng bánh");
    expect(document.body.textContent ?? "").not.toMatch(/mật khẩu/i);
    const khoa = await nhom("Đã khoá");
    expect(khoa.textContent).toContain("Người đứng quầy");
    expect(khoa.textContent).toContain("Số điện thoại: Chưa có · Gmail: Chưa có");
    expect(document.body.textContent ?? "").not.toMatch(/mật khẩu/i);
  });

  it("không có nút xoá, sửa tên, đổi vai hay đặt lại mật khẩu; tài khoản từ chối chỉ có Duyệt lại", async () => {
    moTrang();
    for (const ten of ["Chờ duyệt", "Đang làm", "Đã khoá", "Đã từ chối"]) {
      await nhom(ten); expect(screen.queryByRole("button", { name: /xoá|xóa|sửa|đổi vai|đặt lại/i })).toBeNull();
    }
    const tuChoi = await nhom("Đã từ chối");
    expect(within(tuChoi).getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["Duyệt lại Nam"]);
  });

  it("nút đúng theo trạng thái; không có nút khoá chính tài khoản đang đăng nhập", async () => {
    moTrang();
    await nhom("Chờ duyệt");
    expect(screen.getByRole("button", { name: "Duyệt Minh" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Từ chối Minh" })).toBeTruthy();
    await nhom("Đang làm");
    expect(screen.getByRole("button", { name: "Khoá Hoa" })).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole("button", { name: "Khoá Chủ Lan" })).toBeNull());
    expect(screen.queryByRole("button", { name: "Mở lại Hoa" })).toBeNull();
    await nhom("Đã khoá");
    expect(screen.getByRole("button", { name: "Mở lại Tuấn" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Khoá Tuấn" })).toBeNull();
  });

  it("nhóm trống nói không có", async () => {
    moTrang({ doc: () => ({ status: 200, body: { accounts: [tk(1, "Chủ Lan", "hoat_dong", 1, "owner")] } }) });
    const cho = await nhom("Chờ duyệt");
    expect(cho.textContent).toMatch(/Không có tài khoản nào/);
  });

  it("đọc lỗi: báo không đọc được", async () => {
    moTrang({ doc: () => ({ status: 500, body: { code: "internal_error" } }) });
    await waitFor(async () => expect((await dongMo()).textContent).toBe("Duyệt, khoá, mở lại Chưa đọc được danh sách tài khoản"));
    bam(await dongMo());
    await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(/Chưa đọc được danh sách tài khoản/));
    expect(screen.queryByRole("group", { name: "Nhóm tài khoản" })).toBeNull();
  });
});

describe("NV2-07 — dòng Tài khoản đăng nhập và ngăn", () => {
  it("dòng có tóm tắt đếm theo nhóm; người trong quán chỉ đọc khi mở ngăn; đóng ngăn focus về dòng", async () => {
    const goi = moTrang();
    await waitFor(async () => expect((await dongMo()).textContent).toBe("Duyệt, khoá, mở lại 2 chờ duyệt · 2 đang làm · 1 đã khoá"));
    expect((await dongMo()).className).toContain("min-h-16");
    expect(soLanDoc(goi, "/people")).toBe(0);
    expect(document.getElementById("tai-khoan")).toBeNull();
    await moNgan(); await waitFor(() => expect(soLanDoc(goi, "/people")).toBe(1));
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const nut = await dongMo(); await waitFor(() => expect(document.activeElement).toBe(nut));
  });
  it.each([["Chờ duyệt", mauTaiKhoan.accounts], ["Đang làm", mauTaiKhoan.accounts.filter((t) => t.status !== "cho_duyet")]])("mở ở nhóm %s", async (ten, accounts) => {
    moTrang({ doc: () => ({ status: 200, body: { accounts } }) });
    const chon = within(await moNgan()).getAllByRole("button").filter((b) => b.getAttribute("aria-pressed") === "true");
    expect(chon.map((b) => b.textContent?.replace(/ \d+$/, ""))).toEqual([ten]);
    expect(screen.getByRole("region", { name: ten })).toBeTruthy();
  });
  it("duyệt xong dòng rời nhóm: vẫn ở Chờ duyệt, có lời báo, focus về nút đầu của ngăn", async () => {
    const daDuyet = { accounts: mauTaiKhoan.accounts.map((t) => t.account_id === 2 ? { ...t, status: "hoat_dong" as const, person_id: 10, role_code: "quay" } : t) };
    moTrang({ doc: (lan) => ({ status: 200, body: lan === 1 ? mauTaiKhoan : daDuyet }), ghi: () => ketQua(2, "hoat_dong", 10) });
    const f = await mo("Duyệt Minh"); go(f, "Vai", "quay");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận duyệt" }));
    expect(await screen.findByText("Đã duyệt Minh.")).toBeTruthy();
    await waitFor(() => expect(screen.getAllByRole("dialog")).toHaveLength(1));
    expect(tenTrong(screen.getByRole("region", { name: "Chờ duyệt" }))).toEqual(["Bình"]);
    await waitFor(() => expect(document.activeElement?.textContent).toBe("Chờ duyệt 1"));
  });
  it("máy khác đã khoá trước: đọc lại đưa dòng sang nhóm khác, lời Trạng thái đã đổi vẫn còn trong ngăn", async () => {
    const daKhoa = { accounts: mauTaiKhoan.accounts.map((t) => t.account_id === 3 ? { ...t, status: "khoa" as const } : t) };
    moTrang({ doc: (lan) => ({ status: 200, body: lan === 1 ? mauTaiKhoan : daKhoa }), ghi: () => ({ status: 409, body: { code: "account_not_active" } }) });
    const f = await mo("Khoá Hoa"); fireEvent.click(within(f).getByRole("button", { name: "Xác nhận khoá" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(await screen.findByText("Trạng thái tài khoản đã đổi. Đã đọc lại danh sách.")).toBeTruthy();
    expect(screen.queryByText(/Đã ghi, chưa cập nhật/)).toBeNull();
  });
  it("Từ chối và Khoá là hỏi lại (alertdialog) có câu nói hậu quả; Duyệt và Mở lại là form", async () => {
    moTrang(); await mo("Từ chối Minh");
    const hoi = screen.getByRole("alertdialog", { name: "Từ chối Minh" });
    expect(document.getElementById(hoi.getAttribute("aria-describedby")!)?.textContent).toMatch(/không đăng nhập được; lần đăng ký vẫn được giữ/);
    fireEvent.click(within(hoi).getByRole("button", { name: "Giữ lại" }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Từ chối Minh" })));
    await mo("Duyệt Minh"); expect(screen.getByRole("dialog", { name: "Duyệt Minh" })).toBeTruthy();
  });
});

describe("trang nhân viên — duyệt", () => {
  it("vai chỉ bốn vai trạm, không có chủ quán", async () => {
    moTrang();
    const f = await mo("Duyệt Minh");
    const vai = within(f).getByLabelText("Vai") as HTMLSelectElement;
    expect([...vai.options].filter((o) => o.value !== "").map((o) => [o.value, o.textContent])).toEqual([
      ["quay", "Người đứng quầy"], ["trang_banh", "Người tráng bánh"], ["gap_banh", "Người gấp bánh"],
      ["canh_don_ban", "Người canh & dọn"],
    ]);
  });

  it("người gắn được: mặc định tạo người mới; chỉ người chưa có tài khoản và không phải chủ quán", async () => {
    moTrang();
    const f = await mo("Duyệt Minh");
    const nguoi = within(f).getByLabelText("Người trong quán") as HTMLSelectElement;
    await waitFor(() => expect(nguoi.options.length).toBe(2));
    expect(nguoi.value).toBe("");
    expect(nguoi.options[0].textContent).toContain("Minh");
    expect([...nguoi.options].map((o) => o.value)).toEqual(["", "9"]);
  });

  it("chưa chọn vai: không gửi, đánh dấu ô Vai", async () => {
    const goi = moTrang();
    const f = await mo("Duyệt Minh");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận duyệt" }));
    await waitFor(() => expect(oSai(f, "Vai")).toBe("true"));
    expect(ghi(goi)).toEqual([]);
  });

  it("tạo người mới: gửi đúng vai, không gửi person_id; báo, đọc lại tài khoản và người", async () => {
    const goi = moTrang({ ghi: () => ketQua(2, "hoat_dong", 10) });
    const f = await mo("Duyệt Minh");
    go(f, "Vai", "gap_banh");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận duyệt" }));
    expect(await screen.findByText("Đã duyệt Minh.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/accounts/2/approval", body: { role_code: "gap_banh" } }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
    await waitFor(() => expect(soLanDoc(goi, "/people")).toBe(2));
  });

  it("gắn người sẵn có: gửi person_id số nguyên", async () => {
    const goi = moTrang({ ghi: () => ketQua(5, "hoat_dong", 9) });
    const f = await mo("Duyệt Bình");
    await waitFor(() => expect((within(f).getByLabelText("Người trong quán") as HTMLSelectElement).options.length).toBe(2));
    go(f, "Vai", "canh_don_ban");
    go(f, "Người trong quán", "9");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận duyệt" }));
    expect(await screen.findByText("Đã duyệt Bình.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/accounts/5/approval", body: { role_code: "canh_don_ban", person_id: 9 } }]);
  });

  it("đã có người khác duyệt (409 account_not_pending): nói trạng thái đã đổi, đọc lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 409, body: { code: "account_not_pending" } }) });
    const f = await mo("Duyệt Minh");
    go(f, "Vai", "quay");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận duyệt" }));
    await waitFor(() => expect(f.textContent ?? "").toMatch(/Trạng thái tài khoản đã đổi/));
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });

  // T-203 (F-071): backend từ chối gắn vào người mang cờ chủ quán — lời gắn đúng ô, nói rõ lý do, đọc lại.
  it("gắn vào người chủ quán bị từ chối (409 account_person_is_owner, field person_id): gắn ô Người trong quán, đọc lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 409, body: { code: "account_person_is_owner", field: "person_id" } }) });
    const f = await mo("Duyệt Bình");
    await waitFor(() => expect((within(f).getByLabelText("Người trong quán") as HTMLSelectElement).options.length).toBe(2));
    go(f, "Vai", "quay");
    go(f, "Người trong quán", "9");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận duyệt" }));
    await waitFor(() => expect(oSai(f, "Người trong quán")).toBe("true"));
    expect(f.textContent ?? "").toMatch(/chủ quán/i);
    await waitFor(() => expect(soLanDoc(goi, "/people")).toBe(2));
  });

  it("phản hồi lạ: nói chưa xác nhận được kết quả, không tự gửi lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 500, body: { khong: "phai Error" } }) });
    const f = await mo("Duyệt Minh");
    go(f, "Vai", "quay");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận duyệt" }));
    await waitFor(() => expect(f.textContent ?? "").toMatch(/chưa xác nhận được kết quả/i));
    expect(ghi(goi)).toHaveLength(1);
  });

  it("bấm gửi hai lần liền chỉ gửi một lệnh", async () => {
    const goi = moTrang({ ghi: () => ketQua(2, "hoat_dong", 10) });
    const f = await mo("Duyệt Minh");
    go(f, "Vai", "quay");
    const nut = within(f).getByRole("button", { name: "Xác nhận duyệt" });
    fireEvent.click(nut);
    fireEvent.click(nut);
    expect(await screen.findByText("Đã duyệt Minh.")).toBeTruthy();
    expect(ghi(goi)).toHaveLength(1);
  });
});

describe("trang nhân viên — từ chối, khoá, mở lại", () => {
  it("từ chối qua bước xác nhận; huỷ thì không gửi", async () => {
    const goi = moTrang({ ghi: () => ketQua(5, "tu_choi") });
    let f = await mo("Từ chối Bình");
    fireEvent.click(within(f).getByRole("button", { name: "Giữ lại" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(ghi(goi)).toEqual([]);
    f = await mo("Từ chối Bình");
    go(f, "Lý do từ chối", "  Không phải người của quán ");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận từ chối" }));
    expect(await screen.findByText("Đã từ chối Bình.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/accounts/5/rejection", body: { reason: "Không phải người của quán" } }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });

  // T-583 (ADR-183 điểm 10): lý do bắt buộc, chỉ chủ quán đọc; từ chối rồi vẫn duyệt lại được bằng đúng form duyệt.
  it.each([["bỏ trống", ""], ["chỉ có khoảng trắng", "   "], ["quá 500 chữ", "a".repeat(501)]])("từ chối với lý do %s: không gửi, đánh dấu ô", async (_, gt) => {
    const goi = moTrang();
    const f = await mo("Từ chối Bình");
    go(f, "Lý do từ chối", gt);
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận từ chối" }));
    await waitFor(() => expect(oSai(f, "Lý do từ chối")).toBe("true"));
    expect(ghi(goi)).toEqual([]);
  });

  it("backend từ chối lý do (400, field reason): gắn đúng ô, không báo chuyện người đã chọn", async () => {
    moTrang({ ghi: () => ({ status: 400, body: { code: "invalid_request", field: "reason" } }) });
    const f = await mo("Từ chối Bình");
    go(f, "Lý do từ chối", "x");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận từ chối" }));
    await waitFor(() => expect(oSai(f, "Lý do từ chối")).toBe("true"));
    expect(f.textContent).toMatch(/Ghi lý do/);
    expect(f.textContent).not.toMatch(/người đã chọn/);
  });

  it("nhóm Đã từ chối hiện lý do; dòng cũ ghi Không có lý do; nhóm khác không nói gì về lý do", async () => {
    moTrang({ doc: () => ({ status: 200, body: { accounts: [
      { ...tk(6, "Nam", "tu_choi"), rejection_reason: "Nhầm người" }, tk(7, "Tí", "tu_choi"), tk(2, "Minh", "cho_duyet")] } }) });
    const [nam, ti] = within(await nhom("Đã từ chối")).getAllByRole("listitem");
    expect(nam.textContent).toContain("Lý do từ chối: Nhầm người");
    expect(ti.textContent).toContain("Không có lý do");
    expect((await nhom("Chờ duyệt")).textContent).not.toMatch(/lý do/i);
  });

  it("duyệt lại: mở đúng form duyệt, gửi cửa duyệt, báo và đọc lại", async () => {
    const goi = moTrang({ ghi: () => ketQua(6, "hoat_dong", 9) });
    const f = await mo("Duyệt lại Nam");
    await waitFor(() => expect((within(f).getByLabelText("Người trong quán") as HTMLSelectElement).options.length).toBe(2));
    go(f, "Vai", "quay");
    go(f, "Người trong quán", "9");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận duyệt lại" }));
    expect(await screen.findByText("Đã duyệt lại Nam.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/accounts/6/approval", body: { role_code: "quay", person_id: 9 } }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });

  it("duyệt lại yêu cầu không còn lối vào: nói lý do, không bảo từ chối lần nữa", async () => {
    moTrang({ ghi: () => ({ status: 409, body: { code: "account_no_login_way" } }) });
    const f = await mo("Duyệt lại Nam");
    go(f, "Vai", "quay");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận duyệt lại" }));
    await waitFor(() => expect(f.textContent).toMatch(/không ai vào được/));
    expect(f.textContent).not.toMatch(/Hãy từ chối/);
  });

  it("khoá: nói mọi phiên kết thúc ngay; gửi đúng tài khoản, báo, đọc lại", async () => {
    const goi = moTrang({ ghi: () => ketQua(3, "khoa", 3) });
    const f = await mo("Khoá Hoa");
    expect(screen.getByRole("alertdialog", { name: "Khoá Hoa" }).textContent ?? "").toMatch(/phiên.*kết thúc ngay/);
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận khoá" }));
    expect(await screen.findByText("Đã khoá tài khoản Hoa.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/accounts/3/lock", body: undefined }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });

  it("mở lại: mật khẩu tạm dưới 8 ký tự thì không gửi, đánh dấu ô; ô là ô mật khẩu", async () => {
    const goi = moTrang();
    const f = await mo("Mở lại Tuấn");
    const o = within(f).getByLabelText("Mật khẩu tạm") as HTMLInputElement;
    expect(o.type).toBe("password");
    go(f, "Mật khẩu tạm", "1234567");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận mở lại" }));
    await waitFor(() => expect(oSai(f, "Mật khẩu tạm")).toBe("true"));
    expect(ghi(goi)).toEqual([]);
  });

  it("mở lại: gửi mật khẩu tạm, báo người ấy phải đổi, đọc lại, không bày lại mật khẩu", async () => {
    const goi = moTrang({ ghi: () => ketQua(4, "hoat_dong", 4) });
    const f = await mo("Mở lại Tuấn");
    go(f, "Mật khẩu tạm", "tam-12345");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận mở lại" }));
    expect(await screen.findByText(/Đã mở lại tài khoản Tuấn\..*đổi/)).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/accounts/4/unlock", body: { temporary_password: "tam-12345" } }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
    expect(document.body.textContent ?? "").not.toContain("tam-12345");
  });

  it("mở lại bị từ chối password_too_short: gắn ô mật khẩu tạm", async () => {
    moTrang({ ghi: () => ({ status: 400, body: { code: "password_too_short" } }) });
    const f = await mo("Mở lại Tuấn");
    go(f, "Mật khẩu tạm", "abcdefgh");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận mở lại" }));
    await waitFor(() => expect(oSai(f, "Mật khẩu tạm")).toBe("true"));
  });

  it("khoá tài khoản đã bị khoá ở máy khác (409 account_not_active): nói trạng thái đã đổi, đọc lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 409, body: { code: "account_not_active" } }) });
    const f = await mo("Khoá Hoa");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận khoá" }));
    await waitFor(() => expect(f.textContent ?? "").toMatch(/Trạng thái tài khoản đã đổi/));
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });
});

// T-568 (ADR-183 điểm 9): chủ quán gỡ Google của người làm; Google của chính mình thì phải gõ mật khẩu.
describe("trang nhân viên — Google", () => {
  const coGoogle = (...ids: number[]) => ({ doc: () => ({ status: 200, body: { accounts: mauTaiKhoan.accounts.map((t) => ({ ...t, google_linked: ids.includes(t.account_id) })) } }) });

  it("nút Gỡ Google chỉ ở tài khoản đang làm hay đã khoá có gắn Google", async () => {
    moTrang(coGoogle(2, 3, 4));
    expect(within(await nhom("Chờ duyệt")).queryByRole("button", { name: /Gỡ Google/ })).toBeNull();
    const dangLam = await nhom("Đang làm");
    expect(within(dangLam).getAllByRole("button", { name: /Gỡ Google/ }).map((b) => b.getAttribute("aria-label"))).toEqual(["Gỡ Google Hoa"]);
    expect(dangLam.textContent).toContain("Đã gắn Google");
    expect(within(await nhom("Đã khoá")).getByRole("button", { name: "Gỡ Google Tuấn" })).toBeTruthy();
  });

  it("hỏi lại rồi mới gỡ, gửi một lời, đọc lại danh sách", async () => {
    const goi = moTrang({ ...coGoogle(3), ghi: () => ({ status: 200, body: { status: "ok" } }) });
    await nhom("Đang làm");
    bam(screen.getByRole("button", { name: "Gỡ Google Hoa" }));
    const hoi = screen.getByRole("alertdialog", { name: "Gỡ Google của Hoa" });
    expect(ghi(goi)).toEqual([]);
    const nut = within(hoi).getByRole("button", { name: "Xác nhận gỡ Google" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await screen.findByText("Đã gỡ Google của Hoa.")).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/accounts/3/google-link/release", body: undefined }]);
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });

  it("người ấy chưa có mật khẩu: nói cách làm tiếp", async () => {
    moTrang({ ...coGoogle(3), ghi: () => ({ status: 409, body: { code: "google_last_login_way" } }) });
    await nhom("Đang làm");
    bam(screen.getByRole("button", { name: "Gỡ Google Hoa" }));
    const hoi = screen.getByRole("alertdialog", { name: "Gỡ Google của Hoa" });
    fireEvent.click(within(hoi).getByRole("button", { name: "Xác nhận gỡ Google" }));
    await waitFor(() => expect(hoi.textContent).toMatch(/Quên mật khẩu trước/));
  });

  it("duyệt yêu cầu không còn lối vào: bảo từ chối, đọc lại", async () => {
    const goi = moTrang({ ghi: () => ({ status: 409, body: { code: "account_no_login_way" } }) });
    const f = await mo("Duyệt Minh");
    go(f, "Vai", "quay");
    fireEvent.click(within(f).getByRole("button", { name: "Xác nhận duyệt" }));
    await waitFor(() => expect(f.textContent).toMatch(/Hãy từ chối yêu cầu này/));
    await waitFor(() => expect(soLanDoc(goi)).toBe(2));
  });

  it("dòng của chính mình: Google của tôi, gỡ phải gõ mật khẩu qua cửa của chính chủ", async () => {
    phien.google_linked = true;
    try {
      const goi = moTrang({ ...coGoogle(1), ghi: () => ({ status: 401, body: { code: "invalid_credentials" } }) });
      await nhom("Đang làm");
      bam(await screen.findByRole("button", { name: "Google của tôi Chủ Lan" }));
      const ngan = await screen.findByRole("dialog", { name: "Google của tôi" });
      fireEvent.click(within(ngan).getByRole("button", { name: "Gỡ Google" }));
      go(ngan, "Mật khẩu hiện tại", "sai");
      fireEvent.click(within(ngan).getByRole("button", { name: "Xác nhận gỡ Google" }));
      await waitFor(() => expect(oSai(ngan, "Mật khẩu hiện tại")).toBe("true"));
      expect(ghi(goi)).toEqual([{ method: "POST", path: "/accounts/current/google-link/release", body: { current_password: "sai" } }]);
    } finally { phien.google_linked = false; }
  });
});
