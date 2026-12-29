// TQ3-03, HNG-03: khối *Nguyên liệu* một ngày, bốn phần. Mỗi thứ đúng một nhóm; số là số backend trả, null không đoán; lượng mua luôn kèm *gợi ý, chủ quán
// quyết* (ADR-149 điểm 6–8, I-025). Ca gửi số ngày muốn đủ dời từ tong-ket-ky-nguyen-lieu.test.tsx (TQ-11).
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { GoiDen } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";

import { NguyenLieuNgay, nhomMua } from "./_components/nguyen-lieu-ngay";
import { KhoiNguyenLieu } from "./_components/sau-khoi";
import { dem, LOI, mo, tongKet } from "./tong-quan.test-utils";

afterEach(cleanup);

type Thu = components["schemas"]["PeriodSupplyItem"];
const uoc = (days_left: string | null, status: Thu["usage_estimate"]["status"] = "ready") => ({ status, usage_days: 7, used_in_window: "21", days_left });
function thu(p: Partial<Thu> = {}): Thu {
  return {
    supply_item_id: 1, name: "Bột gạo", purchase_unit: "kg", purchased_in_period: "20", used_in_period: "12.5", balance: "7.5",
    check_reminder: false, usage_estimate: uoc("0.9"),
    // estimated_cost_vnd cố ý khác lượng × đơn giá: FE phải bày nguyên số backend, không tự nhân.
    target_days: 3, target_days_is_default: true, suggested_quantity: "1.5", unit_price_vnd: 30000, estimated_cost_vnd: 45001, ...p,
  };
}
const cacThu = [
  thu(),
  thu({ supply_item_id: 2, name: "Rau thơm", usage_estimate: uoc(null, "out_by_ledger"), balance: "0", suggested_quantity: "0.8", unit_price_vnd: null, estimated_cost_vnd: null, target_days: 5, target_days_is_default: false }),
  thu({ supply_item_id: 3, name: "Hành", usage_estimate: uoc("1.0"), check_reminder: true }),
  thu({ supply_item_id: 4, name: "Giò", usage_estimate: uoc("6.0"), suggested_quantity: "0", estimated_cost_vnd: 0 }),
  thu({ supply_item_id: 5, name: "Trứng", purchase_unit: "quả", usage_estimate: uoc(null, "no_usage"), suggested_quantity: null, estimated_cost_vnd: null }),
];
const KHOI = <KhoiNguyenLieu><NguyenLieuNgay /></KhoiNguyenLieu>;
function bay(supply: Thu[], ghi: () => { status: number; body?: unknown } = () => ({ status: 200, body: {} }), doi = {}) {
  return mo(KHOI, { "/owner-period-summary": tongKet({ supply }), "PUT /supply-items/1/target-days": ghi, ...doi });
}
const docKy = (g: GoiDen[]) => dem(g, "/owner-period-summary");
const ghi = (g: GoiDen[]) => g.filter((x) => x.method === "PUT");
const chu = (e: Element) => e.textContent?.replace(/\u00a0/g, " ");
const khoi = () => screen.findByRole("region", { name: "Nguyên liệu" });
const phan = (ten: string | RegExp) => screen.findByRole("region", { name: ten });
async function moNgan(nut: RegExp | string = "Mọi thứ, đặt số ngày muốn đủ") {
  fireEvent.click(await screen.findByRole("button", { name: nut }));
  return screen.findByRole("dialog", { name: "Nguyên liệu" });
}
async function moHopThoai(ten = "Bột gạo") {
  if (!screen.queryByRole("dialog")) await moNgan();
  fireEvent.click(await screen.findByRole("button", { name: `Đặt số ngày muốn đủ ${ten}` }));
  return within(await screen.findByRole("dialog", { name: `Đặt số ngày muốn đủ ${ten}` }));
}

describe("xếp nhóm", () => {
  it.each([
    [uoc("0.9"), "1.5", "gap"], [uoc("1.0"), "1.5", "them"], [uoc("5.0"), "0", "du"], [uoc(null, "out_by_ledger"), null, "gap"],
    [uoc(null, "no_usage"), null, "chua"], [uoc(null, "zero_usage"), null, "chua"],
  ] as const)("%j, gợi ý %s ⇒ %s", (usage_estimate, suggested_quantity, nhom) => {
    expect(nhomMua(thu({ usage_estimate, suggested_quantity }))).toBe(nhom);
  });
});

describe("khối Nguyên liệu", () => {
  it("A1: tiêu đề mang số thứ; mỗi dòng có số còn, số ngày, lượng gợi ý, tiền của riêng thứ ấy; không có tổng của nhóm", async () => {
    bay(cacThu, undefined, { "/expense-categories": LOI });
    const k = await khoi();
    expect(await within(k).findByText("Phải mua 2 thứ")).toBeTruthy();
    const gap = await phan("Mua ngay · 2 thứ"), them = await phan("Mua thêm · 1 thứ");
    expect(within(gap).getAllByRole("listitem").map(chu)).toEqual([
      "Bột gạoCòn 7,5 kg, dùng được khoảng 0,9 ngày1,5 kgkhoảng 45.001 đ", "Rau thơmCòn 0 kg, hết theo sổ0,8 kgchưa có giá",
    ]);
    expect(within(them).getAllByRole("listitem").map(chu)).toEqual(["HànhNên kiểm traCòn 7,5 kg, dùng được khoảng 1,0 ngày1,5 kgkhoảng 45.001 đ"]);
    for (const p of [gap, them]) {
      expect(within(p).getByText("Lượng mua là gợi ý, chủ quán quyết.")).toBeTruthy();
      expect(within(p).getByRole("link", { name: "Ghi đã mua ở Khoản chi" }).getAttribute("href")).toBe("/chu-quan/khoan-chi");
      expect(chu(p)).not.toMatch(/Tổng|Cộng|90\.002/);
    }
  });

  it("A2: đủ dùng nhóm theo loại chi; thứ chưa tính được đứng riêng, gọi tên, không nằm trong số đủ dùng", async () => {
    const loai = (expense_category_id: number, name: string) => ({ expense_category_id, name, paid_from_till: true, tracks_supply: true, billed_monthly: false, owner_wage: false });
    bay([...cacThu, thu({ supply_item_id: 6, name: "Tiêu", balance: "2", usage_estimate: uoc("9.0"), suggested_quantity: "0", check_reminder: true })], undefined, {
      "/expense-categories": { expense_categories: [loai(8, "Gia vị"), loai(9, "Thực phẩm")] },
      "/supply-items": { supply_items: [[4, 9], [6, 8]].map(([supply_item_id, expense_category_id]) => ({ supply_item_id, expense_category_id })) },
    });
    const du = await phan("Đủ dùng · 2 thứ");
    await within(du).findByRole("list", { name: "Thực phẩm" });
    expect(within(du).getAllByRole("list").map((l) => [l.getAttribute("aria-label"), chu(l)])).toEqual([["Gia vị", "TiêuNên kiểm tra2 kg"], ["Thực phẩm", "Giò7,5 kg"]]);
    expect(within(du).getByText("Chưa tính được lượng cần mua: Trứng. Không tính vào đủ dùng.")).toBeTruthy();
  });

  it("loại chi lỗi: vẫn bày đủ thứ, nói chưa xếp theo loại", async () => {
    bay(cacThu, undefined, { "/expense-categories": LOI });
    const du = await phan("Đủ dùng · 1 thứ");
    expect(await within(du).findByText("Chưa đọc được loại chi, nên chưa xếp theo loại.")).toBeTruthy();
    expect(chu(within(du).getByRole("list", { name: "Đủ dùng" }))).toBe("Giò7,5 kg");
  });

  it("nhóm rỗng nói bằng chữ", async () => {
    bay([cacThu[3]]);
    expect(within(await phan("Mua ngay · 0 thứ")).getByText("Không có thứ nào phải mua ngay.")).toBeTruthy();
    expect(within(await phan("Mua thêm · 0 thứ")).getByText("Không có thứ nào cần mua thêm.")).toBeTruthy();
    cleanup();
    bay([]);
    expect(within(await phan("Mua ngay · 0 thứ")).getByText("Chưa có nguyên liệu nào đang dùng.")).toBeTruthy();
  });

  it("không thứ nào phải mua ngay: Đủ dùng; mọi thứ chưa tính được thì không nói đủ", async () => {
    bay([cacThu[3]]);
    expect(await within(await khoi()).findByText("Đủ dùng", { selector: ".rounded-full" })).toBeTruthy();
    cleanup();
    bay([cacThu[4]]);
    const k = await khoi();
    expect(await within(k).findByText("Chưa tính được", { selector: ".rounded-full" })).toBeTruthy();
    expect(within(k).queryByText("Đủ dùng", { selector: ".rounded-full" })).toBeNull();
  });

  it("nguồn lỗi: nói chưa đọc được, không nhãn, không số", async () => {
    mo(KHOI, { "/owner-period-summary": LOI });
    const k = await khoi();
    expect((await within(k).findByRole("alert")).textContent).toContain("Chưa đọc được nguyên liệu.");
    expect(within(k).queryByText(/\d thứ|Phải mua/)).toBeNull();
    expect(within(k).queryByText("Đủ dùng", { selector: ".rounded-full" })).toBeNull();
    for (const ten of ["Mua ngay", "Mua thêm", "Đủ dùng"]) expect(within(await phan(ten)).getByText("Chưa đọc được")).toBeTruthy();
  });
});

describe("ngăn Nguyên liệu", () => {
  it("mở từ phần Đủ dùng ở Tất cả; bốn bộ lọc có số; đóng thì focus về đúng nút", async () => {
    bay(cacThu);
    const o = await screen.findByRole("button", { name: "Mọi thứ, đặt số ngày muốn đủ" });
    o.focus();
    const ngan = await moNgan();
    const loc = within(ngan).getByRole("group", { name: "Lọc nguyên liệu" });
    expect(within(loc).getAllByRole("button").map(chu)).toEqual(["Mua ngay2", "Mua thêm1", "Đủ dùng1", "Tất cả5"]);
    expect(within(loc).getByRole("button", { pressed: true }).textContent).toBe("Tất cả5");
    fireEvent.click(within(loc).getByRole("button", { name: /^Mua thêm/ }));
    expect(within(within(ngan).getByRole("list", { name: "Mua thêm" })).getAllByRole("listitem")).toHaveLength(1);
    expect(within(ngan).getByText("Nên kiểm tra")).toBeTruthy();
    expect(within(ngan).getByRole("link", { name: "Mở Khoản chi" }).getAttribute("href")).toBe("/chu-quan/khoan-chi");
    fireEvent.click(within(ngan).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(document.activeElement).toBe(o));
  });

  it("thẻ: nguyên số backend; null nói chưa tính được, chưa có giá; giá mua gần nhất; ba dạng cùng thứ tự", async () => {
    bay(cacThu, undefined, { "/expense-categories": LOI });
    const ngan = await moNgan();
    const dong = () => within(within(ngan).getByRole("list", { name: "Tất cả nguyên liệu" })).getAllByRole("listitem").map(chu);
    await within(ngan).findByText("Chưa đọc được loại chi, nên chưa xếp theo loại.");
    expect(dong()[0]).toContain("Đã dùng hôm nay 12,5 kgMuốn đủ 3 ngày (mặc định)Gợi ý mua 1,5 kg, khoảng 45.001 đGiá mua gần nhất 30.000 đ/kg");
    expect(dong()[1]).toContain("Muốn đủ 5 ngàyGợi ý mua 0,8 kg, chưa có giá");
    expect(dong()[1]).not.toContain("Giá mua gần nhất");
    expect(dong()[4]).toContain("Còn 7,5 quả, chưa ghi ngày dùng");
    expect(dong()[4]).toContain("Lượng gợi ý: Chưa tính được");
    expect(within(ngan).getByText("Số còn theo sổ. Lượng mua là gợi ý, chủ quán quyết.")).toBeTruthy();
    for (const dang of ["Danh sách", "Gọn"]) {
      fireEvent.click(within(ngan).getByRole("button", { name: dang }));
      expect(dong().map((t) => cacThu.findIndex((x) => t?.startsWith(x.name)))).toEqual([0, 1, 2, 3, 4]);
    }
    expect(dong()[2]).toBe("HànhMua thêmNên kiểm tra7,5 kg");
  });

  it("Tất cả xếp theo loại chi của thứ ấy; thứ chưa có loại đứng cuối, không mất", async () => {
    const loai = (expense_category_id: number, name: string) => ({ expense_category_id, name, paid_from_till: true, tracks_supply: true, billed_monthly: false, owner_wage: false });
    bay(cacThu, undefined, {
      "/expense-categories": { expense_categories: [loai(8, "Gia vị"), loai(9, "Thực phẩm"), loai(10, "Điện nước")] },
      "/supply-items": { supply_items: [[1, 9], [2, 8], [3, 9], [4, 9], [5, null]].map(([supply_item_id, expense_category_id]) => ({ supply_item_id, expense_category_id })) },
    });
    const ngan = await moNgan();
    await within(ngan).findByRole("list", { name: "Thực phẩm" });
    const ten = (l: string) => within(within(ngan).getByRole("list", { name: l })).getAllByRole("listitem").map((x) => cacThu.find((t) => x.textContent?.startsWith(t.name))?.name);
    expect(within(ngan).getAllByRole("heading", { level: 3 }).map(chu)).toEqual(["Gia vị", "Thực phẩm", "Chưa xếp loại chi"]);
    expect([ten("Gia vị"), ten("Thực phẩm"), ten("Chưa xếp loại chi")]).toEqual([["Rau thơm"], ["Bột gạo", "Hành", "Giò"], ["Trứng"]]);
  });
});

describe("đặt số ngày muốn đủ", () => {
  it("đang đọc loại chi thì chưa bày dòng nào, nên không có hộp thoại nào bị mất khi danh sách xếp lại", async () => {
    bay([thu()]);
    const ngan = await moNgan();
    if (within(ngan).queryByText("Đang đọc loại chi…")) expect(within(ngan).queryByRole("button", { name: /^Đặt số ngày/ })).toBeNull();
    const hop = await moHopThoai();
    await new Promise((r) => setTimeout(r, 50));
    expect(hop.getByLabelText("Lý do").isConnected).toBe(true);
  });

  it("đặt số ngày: bấm hai lần chỉ một PUT đúng thân, rồi đọc lại tổng kết", async () => {
    const goi = bay([thu()]);
    const hop = await moHopThoai();
    fireEvent.change(hop.getByLabelText("Số ngày muốn đủ"), { target: { value: "5" } });
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "Cuối tuần đông" } });
    const luu = hop.getByRole("button", { name: "Lưu" });
    fireEvent.click(luu);
    fireEvent.click(luu);
    await waitFor(() => expect(docKy(goi).length).toBe(2));
    expect(ghi(goi)).toEqual([{ method: "PUT", path: "/supply-items/1/target-days", body: { target_days: 5, reason: "Cuối tuần đông" } }]);
    expect(await screen.findByText("Đã đặt Bột gạo muốn đủ 5 ngày.")).toBeTruthy();
  });

  it("về mặc định gửi target_days null; nút tắt khi đang dùng mặc định", async () => {
    const goi = bay([thu({ target_days: 5, target_days_is_default: false }), thu({ supply_item_id: 2, name: "Giò" })]);
    const hop = await moHopThoai();
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "Bỏ đặt riêng" } });
    fireEvent.click(hop.getByRole("button", { name: "Về mặc định" }));
    await waitFor(() => expect(docKy(goi).length).toBe(2));
    expect(ghi(goi).map((g) => g.body)).toEqual([{ target_days: null, reason: "Bỏ đặt riêng" }]);

    const hopGio = await moHopThoai("Giò");
    expect((hopGio.getByRole("button", { name: "Về mặc định" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("bấm Về mặc định bị chặn vì thiếu lý do rồi bấm Lưu: gửi số đã nhập, không mang cờ mặc định", async () => {
    const goi = bay([thu({ target_days: 5, target_days_is_default: false })]);
    const hop = await moHopThoai();
    fireEvent.change(hop.getByLabelText("Số ngày muốn đủ"), { target: { value: "7" } });
    fireEvent.click(hop.getByRole("button", { name: "Về mặc định" }));
    expect(await hop.findByText("Nhập lý do.")).toBeTruthy();
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "Thử lại" } });
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(ghi(goi).length).toBe(1));
    expect(ghi(goi)[0].body).toEqual({ target_days: 7, reason: "Thử lại" });
  });

  it("miền số ngày theo hợp đồng int32: 1000000000 gửi được, 2147483648 bị chặn", async () => {
    const goi = bay([thu()]);
    const hop = await moHopThoai();
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "x" } });
    fireEvent.change(hop.getByLabelText("Số ngày muốn đủ"), { target: { value: "2147483648" } });
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    expect(await hop.findByText("Nhập số nguyên từ 1 trở lên.")).toBeTruthy();
    expect(ghi(goi)).toEqual([]);
    fireEvent.change(hop.getByLabelText("Số ngày muốn đủ"), { target: { value: "1000000000" } });
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(ghi(goi).map((g) => g.body)).toEqual([{ target_days: 1000000000, reason: "x" }]));
  });

  it("thiếu lý do hay số không hợp lệ: không gửi", async () => {
    const goi = bay([thu()]);
    const hop = await moHopThoai();
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    expect(await hop.findByText("Nhập lý do.")).toBeTruthy();
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "x" } });
    fireEvent.change(hop.getByLabelText("Số ngày muốn đủ"), { target: { value: "0" } });
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    expect(await hop.findByText("Nhập số nguyên từ 1 trở lên.")).toBeTruthy();
    expect(ghi(goi)).toEqual([]);
  });

  it("backend từ chối kèm field: chữ lỗi gắn đúng ô, không đọc lại", async () => {
    const goi = bay([thu()], () => ({ status: 400, body: { code: "invalid_request", field: "target_days" } }));
    const hop = await moHopThoai();
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "x" } });
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    const o = hop.getByLabelText("Số ngày muốn đủ");
    await waitFor(() => expect(o.getAttribute("aria-invalid")).toBe("true"));
    expect(document.getElementById(o.getAttribute("aria-describedby") ?? "")?.textContent).toBe("Nhập số nguyên từ 1 trở lên.");
    expect(docKy(goi).length).toBe(1);
  });

  it("mất phản hồi: báo chưa rõ kết quả, không gửi lại ngầm, không đọc lại", async () => {
    const goi = bay([thu()], () => { throw new TypeError("Failed to fetch"); });
    const hop = await moHopThoai();
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "x" } });
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    expect(await hop.findByRole("alert")).toHaveProperty("textContent",
      "Chưa rõ kết quả lưu vì không nhận được phản hồi. Hãy đọc lại tổng kết để kiểm tra, không gửi lại.");
    expect(ghi(goi).length).toBe(1);
    expect(docKy(goi).length).toBe(1);
  });
});
