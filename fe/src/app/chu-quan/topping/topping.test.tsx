// Test trang Topping (T-210, viết lại ở SMN-08). Giữ: nhóm và lựa chọn là đúng thứ backend trả; màn không tính giá; đổi mức nói món đổi theo
// và combo giữ mức cũ, mức trùng thì không gửi; mặc định không ẩn được; nhóm không có phần nhận nhân thì không có ô mức cộng; thêm nhân
// xong nêu combo đang cộng 0đ; ẩn · bật lại bắt buộc lý do; ghi xong đọc lại; lời từ chối gắn đúng ô.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";

import Page from "./page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/chu-quan/topping",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(cleanup);

const mau: components["schemas"]["OptionGroupsAdmin"] = { option_groups: [
  { option_group_id: 1, name: "Nhân", chooses_filling: true, menu_item_ids: [10], prerequisite_option_ids: [], options: [
    { menu_option_id: 1, name: "Chay", surcharge_vnd: 0, is_default: false, hidden_at: null },
    { menu_option_id: 2, name: "Thịt", surcharge_vnd: 1000, is_default: true, hidden_at: null },
    { menu_option_id: 6, name: "Mộc nhĩ", surcharge_vnd: 1000, is_default: false, hidden_at: null },
    { menu_option_id: 5, name: "Thịt + nấm", surcharge_vnd: 1000, is_default: false, hidden_at: "2026-10-19T03:00:00Z" },
  ] },
  { option_group_id: 2, name: "Lượng nhân", chooses_filling: false, menu_item_ids: [10], prerequisite_option_ids: [2, 5, 6], options: [
    { menu_option_id: 3, name: "Thường", surcharge_vnd: 0, is_default: true, hidden_at: null },
    { menu_option_id: 4, name: "Nhiều nhân", surcharge_vnd: 1000, is_default: false, hidden_at: null },
  ] },
  { option_group_id: 3, name: "Rau", chooses_filling: false, menu_item_ids: [20], prerequisite_option_ids: [], options: [
    { menu_option_id: 7, name: "Ít rau", surcharge_vnd: 0, is_default: true, hidden_at: null },
    { menu_option_id: 8, name: "Nhiều rau", surcharge_vnd: 0, is_default: false, hidden_at: null },
  ] },
] };
const thanhPhan = (id: number, takes_filling: boolean) => ({ menu_component_id: id, component_name: `TP ${id}`, quantity: 1, takes_filling, base_price_vnd: 3000, station_codes: ["gap_banh" as const] });
const sanPham: components["schemas"]["MenuCategoryList"] = { categories: [], uncategorized_items: [
  { menu_item_id: 10, item_name: "Bánh cuốn", components: [thanhPhan(100, true)], discontinued: false, first_sold_at: "2026-09-01T00:00:00Z" },
  { menu_item_id: 20, item_name: "Canh", components: [thanhPhan(200, false)], discontinued: false, first_sold_at: "2026-09-01T00:00:00Z" },
] };
const motCombo = (id: number, name: string, item: number, item_name: string, hidden_at: string | null = null) => ({ menu_combo_id: id, name, price_vnd: 20000,
  image_url: null, person_id: 1, person_name: "Chủ", created_at: "2026-10-16T01:00:00Z", hidden_at, hidden_by_person_id: null, hidden_by_name: null,
  items: [{ menu_item_id: item, item_name, quantity: 1, discontinued: false, surcharges: item === 10 ? [{ menu_option_id: 6, option_name: "Mộc nhĩ", surcharge_vnd: 1000 }] : [] }] });
const combos = { combos: [motCombo(1, "Suất giò", 10, "Bánh cuốn"), motCombo(2, "Suất canh", 20, "Canh"), motCombo(3, "Suất cũ", 10, "Bánh cuốn", "2026-12-01T01:00:00Z")] };

type TraLoi = { status: number; body?: unknown };
function moTrang(ghi?: (g: GoiDen) => TraLoi, hongDoc: string[] = []) {
  return voiBackend(<Page />, (g) => {
    if (hongDoc.includes(g.path)) return { status: 500, body: { code: "internal_error" } };
    if (g.method === "GET" && g.path === "/option-groups") return { status: 200, body: mau };
    if (g.method === "GET" && g.path === "/menu-categories") return { status: 200, body: sanPham };
    if (g.method === "GET" && g.path === "/menu-combos") return { status: 200, body: combos };
    if (g.path === "/price-changes") return { status: 200, body: { changes: [], next_before_id: null } };
    if (g.method !== "GET" && ghi) return ghi(g);
    return { status: 599, body: { code: "khong_co_trong_hop_dong" } };
  });
}
const soLanDoc = (g: GoiDen[]) => g.filter((x) => x.method === "GET" && x.path === "/option-groups").length;
const cacGhi = (g: GoiDen[]) => g.filter((x) => x.method !== "GET");
const nhom = async (ten: string) => (await screen.findByRole("heading", { name: ten })).closest("section") as HTMLElement;
const moNgan = async (nut: string) => { fireEvent.click(await screen.findByRole("button", { name: nut })); return screen.findByRole("dialog"); };
const go = (f: HTMLElement, o: string, chu: string) => fireEvent.change(within(f).getByLabelText(o), { target: { value: chu } });
const oMuc = "Cộng cho mỗi phần nhận nhân (đồng)";

describe("trang topping", () => {
  it("mỗi nhóm một thẻ: hiện khi nào, món nào dùng, mức cộng, mặc định; đã ẩn gom một dòng; không biểu mẫu nào mở sẵn (A1, A3)", async () => {
    moTrang();
    const n = await nhom("Nhân");
    await within(n).findByText("Luôn hiện. Dùng cho Bánh cuốn");
    expect(within(n).getAllByText("+1.000đ").length).toBeGreaterThan(0);
    expect(within(n).getAllByText("Mặc định")).toHaveLength(1);
    expect(within(n).getByText("Đã ẩn 1: Thịt + nấm")).toBeTruthy();
    expect(within(n).getByText("Không chọn lượng nhân")).toBeTruthy();
    expect(within(await nhom("Lượng nhân")).getByText("Hiện khi khách chọn Thịt, Mộc nhĩ. Dùng cho Bánh cuốn")).toBeTruthy();
    expect(screen.queryAllByRole("form")).toHaveLength(0);
  });

  it("đổi mức: nêu món đổi theo, combo giữ mức; mức trùng không gửi; mức mới gửi kèm lý do rồi đọc lại (A2)", async () => {
    const goi = moTrang(() => ({ status: 200, body: { menu_option_id: 6 } }));
    await nhom("Nhân");
    const d = await moNgan("Mộc nhĩ");
    expect(await within(d).findByText("Bánh cuốn")).toBeTruthy();
    expect(within(d).getByText("Suất giò, giữ mức +1.000đ")).toBeTruthy();
    expect(within(d).queryByText(/Suất canh|Suất cũ/)).toBeNull();
    const f = within(d).getByRole("form", { name: "Đổi mức Mộc nhĩ" });
    go(f, "Lý do", "Nấm lên giá"); fireEvent.submit(f);
    expect(await within(f).findByText("Mức này đang dùng rồi, chưa đổi gì.")).toBeTruthy();
    expect(cacGhi(goi)).toHaveLength(0);
    go(f, oMuc, "1500"); fireEvent.submit(f);
    await screen.findByText("Đã đổi mức cộng của Mộc nhĩ.");
    expect(cacGhi(goi)).toEqual([{ method: "PUT", path: "/menu-options/6/surcharge", body: { surcharge_vnd: 1500, reason: "Nấm lên giá" } }]);
    await waitFor(() => expect(soLanDoc(goi)).toBeGreaterThan(1));
  });

  it("gõ thừa số 0 thì hỏi lại một lần rồi mới gửi", async () => {
    const goi = moTrang(() => ({ status: 200, body: { menu_option_id: 6 } }));
    await nhom("Nhân");
    const f = within(await moNgan("Mộc nhĩ")).getByRole("form");
    go(f, oMuc, "10000"); go(f, "Lý do", "Lên giá"); fireEvent.submit(f);
    expect(await within(f).findByRole("alert")).toBeTruthy();
    expect(cacGhi(goi)).toHaveLength(0);
    fireEvent.submit(f);
    await screen.findByText("Đã đổi mức cộng của Mộc nhĩ.");
    expect(cacGhi(goi)).toHaveLength(1);
  });

  it("mặc định không ẩn được và nói vì sao (A3)", async () => {
    moTrang();
    await nhom("Nhân");
    const d = await moNgan("Thịt");
    expect(within(d).getByText("Đang là mặc định nên không ẩn được.")).toBeTruthy();
    expect(within(d).queryByRole("button", { name: /^Ẩn/ })).toBeNull();
  });

  it("nhóm Rau không tính tiền: không mức cộng, không ô mức; thêm thì gửi 0 (A4)", async () => {
    const goi = moTrang(() => ({ status: 201, body: { menu_option_id: 9, option_group_id: 3, name: "Rau riêng", surcharge_vnd: 0 } }));
    const n = await nhom("Rau");
    await within(n).findByText("Không tính tiền. Luôn hiện. Dùng cho Canh");
    expect(within(n).queryByText(/\dđ/)).toBeNull();
    const f = within(await moNgan("Thêm vào Rau")).getByRole("form");
    expect(within(f).queryByLabelText(oMuc)).toBeNull();
    go(f, "Tên lựa chọn", "Rau riêng"); fireEvent.submit(f);
    await screen.findByText("Đã thêm Rau riêng vào Rau.");
    expect(cacGhi(goi)[0].body).toEqual({ name: "Rau riêng", surcharge_vnd: 0, enables_option_group_ids: [] });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("chưa đọc được món thì không dám nói nhóm nào không tính tiền", async () => {
    moTrang(undefined, ["/menu-categories"]);
    const n = await nhom("Rau");
    expect(within(n).getByText(/Chưa đọc được món nào dùng/)).toBeTruthy();
    expect(within(n).queryByText(/Không tính tiền/)).toBeNull();
  });

  it("thêm nhân: chọn sẵn Có, gửi nhóm Lượng nhân, xong nêu combo đang cộng 0đ kèm đường sang Combo (A5, SMN-02 A4)", async () => {
    const goi = moTrang(() => ({ status: 201, body: { menu_option_id: 9, option_group_id: 1, name: "Chả", surcharge_vnd: 2000 } }));
    await nhom("Nhân");
    const d = await moNgan("Thêm vào Nhân");
    const f = within(d).getByRole("form");
    const cau = within(f).getByRole("group", { name: "Khách chọn nhân này thì có được chọn lượng nhân không?" });
    expect((within(cau).getByLabelText("Có") as HTMLInputElement).checked).toBe(true);
    go(f, "Tên lựa chọn", " Chả "); go(f, oMuc, "2000"); fireEvent.submit(f);
    expect(await within(d).findByText(/1 combo đang cộng 0đ cho Chả/)).toBeTruthy();
    expect(within(d).getByText("Suất giò")).toBeTruthy();
    expect(within(d).queryByText(/Suất canh|Suất cũ/)).toBeNull();
    expect(within(d).getByRole("link", { name: "Sang Combo" }).getAttribute("href")).toBe("/chu-quan/combo");
    expect(cacGhi(goi)).toEqual([{ method: "POST", path: "/option-groups/1/options", body: { name: "Chả", surcharge_vnd: 2000, enables_option_group_ids: [2] } }]);
    await waitFor(() => expect(soLanDoc(goi)).toBeGreaterThan(1));
  });

  it("chọn Không thì không mở nhóm nào; Lượng nhân không có gì để hỏi (SMN-02)", async () => {
    const goi = moTrang(() => ({ status: 201, body: { menu_option_id: 9, option_group_id: 1, name: "Chay nấm", surcharge_vnd: 0 } }));
    await nhom("Nhân");
    const f = within(await moNgan("Thêm vào Nhân")).getByRole("form");
    go(f, "Tên lựa chọn", "Chay nấm"); go(f, oMuc, "0"); fireEvent.click(within(f).getByLabelText("Không")); fireEvent.submit(f);
    await screen.findByText("Đã thêm Chay nấm vào Nhân.");
    expect(cacGhi(goi)[0].body).toEqual({ name: "Chay nấm", surcharge_vnd: 0, enables_option_group_ids: [] });
    const l = await moNgan("Thêm vào Lượng nhân");
    expect(within(l).queryAllByRole("radio")).toHaveLength(0);
  });

  it("trùng tên: lời gắn ô Tên lựa chọn", async () => {
    moTrang(() => ({ status: 409, body: { code: "menu_option_name_taken" } }));
    await nhom("Lượng nhân");
    const f = within(await moNgan("Thêm vào Lượng nhân")).getByRole("form");
    go(f, "Tên lựa chọn", "Thường"); go(f, oMuc, "0"); fireEvent.submit(f);
    await waitFor(() => expect(within(f).getByLabelText("Tên lựa chọn").getAttribute("aria-invalid")).toBe("true"));
    expect(f.textContent).toMatch(/đã có lựa chọn cùng tên/);
  });

  it("SMN-18: đổi tên cần lý do, tên cũ không gửi, trùng tên về ô Tên; đổi được cả mặc định; nói trước nếu màn bếp có ô riêng theo tên", async () => {
    let lan = 0;
    const goi = moTrang(() => ++lan === 1 ? { status: 409, body: { code: "menu_option_name_taken" } } : { status: 200, body: { menu_option_id: 2, name: "Thịt băm" } });
    const d = await moNgan("Thịt");
    fireEvent.click(within(d).getByRole("button", { name: "Đổi tên Thịt" }));
    const f = within(d).getByRole("form", { name: "Đổi tên Thịt" });
    expect(within(d).getAllByRole("form")).toHaveLength(1); expect(within(f).queryByText(/ô riêng cho/)).toBeNull();
    fireEvent.submit(f); expect(await within(f).findByText("Vẫn là tên cũ, chưa đổi gì.")).toBeTruthy(); expect(within(f).getByText("Nhập lý do.")).toBeTruthy();
    go(f, "Tên lựa chọn", "Thịt + mộc nhĩ"); expect(within(f).getByText(/chuyển sang ô Mộc nhĩ, số vẫn đủ/)).toBeTruthy();
    go(f, "Tên lựa chọn", " Thịt băm "); expect(within(f).getByText(/ô riêng cho Thịt.*số vẫn đủ.*nửa thịt nửa mộc nhĩ/)).toBeTruthy();
    go(f, "Lý do", "cho rõ"); expect(cacGhi(goi)).toHaveLength(0);
    fireEvent.submit(f); fireEvent.submit(f);
    await waitFor(() => expect(within(f).getByLabelText("Tên lựa chọn").getAttribute("aria-invalid")).toBe("true"));
    expect(cacGhi(goi)).toEqual([{ method: "PUT", path: "/menu-options/2", body: { name: "Thịt băm", reason: "cho rõ" } }]);
    fireEvent.submit(f);
    expect(await screen.findByText("Đã đổi tên Thịt thành Thịt băm.")).toBeTruthy(); expect(soLanDoc(goi)).toBeGreaterThan(1);
  });
  it("SMN-18: nhóm không phải nhân thì đổi tên không nhắc gì về ô bếp", async () => {
    moTrang(); const d = await moNgan("Ít rau");
    fireEvent.click(within(d).getByRole("button", { name: "Đổi tên Ít rau" }));
    go(d, "Tên lựa chọn", "Không rau"); expect(within(d).queryByText(/ô riêng/)).toBeNull();
  });
  it("ẩn, bật lại bắt buộc lý do và gửi đúng đường gọi", async () => {
    const goi = moTrang(() => ({ status: 200, body: { menu_option_id: 6 } }));
    await nhom("Nhân");
    const d = await moNgan("Mộc nhĩ");
    fireEvent.click(within(d).getByRole("button", { name: "Ẩn Mộc nhĩ" }));
    const f = await within(d).findByRole("form", { name: "Ẩn Mộc nhĩ" });
    fireEvent.submit(f);
    await waitFor(() => expect(within(f).getByLabelText("Lý do").getAttribute("aria-invalid")).toBe("true"));
    expect(cacGhi(goi)).toHaveLength(0);
    go(f, "Lý do", "Hết nấm"); fireEvent.submit(f);
    await screen.findByText("Đã ẩn Mộc nhĩ.");
    const f2 = within(await moNgan("Thịt + nấm")).getByRole("form", { name: "Bật lại Thịt + nấm" });
    go(f2, "Lý do", "Có nấm lại"); fireEvent.submit(f2);
    await screen.findByText("Đã bật lại Thịt + nấm.");
    expect(cacGhi(goi)).toEqual([
      { method: "POST", path: "/menu-options/6/hiding", body: { reason: "Hết nấm" } },
      { method: "POST", path: "/menu-options/5/unhiding", body: { reason: "Có nấm lại" } },
    ]);
  });
});
