// TQ3-23 A3–A4 (ADR-182 điểm 5–7): cờ trả theo tháng, tháng của hoá đơn và số ngày chia ở Khoản chi.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import Page from "./page";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(), useRouter: () => ({ replace: vi.fn() }) }));
afterEach(cleanup);
type K = components["schemas"];
type Goi = { method: string; path: string; body: unknown };
const muc = (id: number, name: string, p: Partial<K["ExpenseCategory"]> = {}): K["ExpenseCategory"] => ({ expense_category_id: id, name, paid_from_till: true, tracks_supply: false, billed_monthly: false, owner_wage: false, items: [], ...p });
const cacMuc = [muc(1, "Điện", { billed_monthly: true, owner_wage: false }), muc(2, "Quảng cáo"), muc(3, "Rau", { tracks_supply: true })];
const khoan = (p: Partial<K["Expense"]> = {}): K["Expense"] => ({ expense_id: 9, expense_category_id: 2, category_name: "Quảng cáo", paid_from_till: true, amount_vnd: 900000, paid_date: "2026-10-18",
  received_date: null, bill_month: null, spread_days: 1, supplier_id: null, supplier_name: null, document_no: null, on_credit: false, person_id: 1, person_name: "Hoa", created_at: "2026-10-18T01:00:00Z", ...p });
function mo(k = khoan(), ghi: (g: Goi) => { status: number; body: unknown } = () => ({ status: 200, body: k }), them: K["ExpenseCategory"][] = []) {
  const goi: Goi[] = [];
  render(<ApiProvider fetch={async (req: Request) => {
    const chu = await req.text(), g = { method: req.method, path: new URL(req.url).pathname.replace(/^\/api/, ""), body: chu ? JSON.parse(chu) : undefined };
    goi.push(g);
    const doc: Record<string, unknown> = { "/owner-overview": { sale_date: "2026-10-19" }, "/expense-categories": { expense_categories: [...cacMuc, ...them] }, "/supply-items": { supply_items: [] },
      "/expenses": { from: "2026-10-19", to: "2026-10-19", expenses: [k], credit_total_vnd: 0, total_vnd: 1, day_totals: [] } };
    const r = g.method === "GET" ? { status: 200, body: doc[g.path] } : ghi(g);
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}><Page /></ApiProvider>);
  return () => goi.filter((g) => g.method !== "GET").map((g) => [g.method, g.path, g.body]);
}
const dat = (f: HTMLElement, nhan: string, value: string) => fireEvent.change(within(f).getByLabelText(nhan), { target: { value } });
async function formTao() {
  await screen.findByRole("list", { name: "Danh sách loại chi" });
  fireEvent.click(screen.getByRole("button", { name: "Ghi khoản chi" }));
  const f = screen.getByRole("form", { name: "Ghi khoản chi" });
  dat(f, "Số tiền (đồng)", "300000"); dat(f, "Ngày chi", "2026-10-18");
  return f;
}
async function formSua(ten: string) {
  fireEvent.click(await screen.findByRole("button", { name: `Sửa ${ten} ngày 18/10/2026` }));
  return screen.getByRole("form", { name: "Sửa khoản chi" });
}

describe("ghi khoản chi", () => {
  it("loại trả theo tháng: bắt chọn tháng, gửi mùng 1, không có ô chia ngày", async () => {
    const ghi = mo(); const f = await formTao();
    dat(f, "Loại chi", "1");
    expect(within(f).queryByLabelText("Chia mấy ngày")).toBeNull();
    fireEvent.submit(f);
    expect(await within(f).findByText("Chọn tháng của hoá đơn.")).toBeTruthy(); expect(ghi()).toEqual([]);
    dat(f, "Hoá đơn của tháng", "2026-09"); fireEvent.submit(f);
    await screen.findByText("Đã ghi khoản chi.");
    expect(ghi()).toEqual([["POST", "/expenses", { expense_category_id: 1, amount_vnd: 300000, paid_date: "2026-10-18", bill_month: "2026-09-01" }]]);
  });
  it.each([["", {}], ["1", {}], ["30", { spread_days: 30 }]])("loại thường, chia '%s' ngày thì thân gửi thêm %j", async (chia, them) => {
    const ghi = mo(); const f = await formTao();
    dat(f, "Loại chi", "2"); dat(f, "Chia mấy ngày", chia); fireEvent.submit(f);
    await screen.findByText("Đã ghi khoản chi.");
    expect(ghi()[0][2]).toEqual({ expense_category_id: 2, amount_vnd: 300000, paid_date: "2026-10-18", ...them });
  });
  it.each(["0", "367", "1.5", "x"])("chia '%s' ngày thì không gửi, lỗi gắn đúng ô", async (chia) => {
    const ghi = mo(); const f = await formTao();
    dat(f, "Loại chi", "2"); dat(f, "Chia mấy ngày", chia); fireEvent.submit(f);
    const loi = await within(f).findByText("Nhập từ 1 tới 366 ngày, hoặc để trống.");
    expect(within(f).getByLabelText("Chia mấy ngày").getAttribute("aria-describedby")).toContain(loi.id); expect(ghi()).toEqual([]);
  });
  it("loại theo dõi lượng không có ô tháng lẫn ô chia ngày", async () => {
    mo(); const f = await formTao(); dat(f, "Loại chi", "3");
    expect(within(f).queryByLabelText("Chia mấy ngày")).toBeNull(); expect(within(f).queryByLabelText("Hoá đơn của tháng")).toBeNull();
  });
});

describe("sửa khoản chi", () => {
  it("chuyển khoản mang tháng sang loại thường: gửi bill_month null", async () => {
    const ghi = mo(khoan({ expense_category_id: 1, category_name: "Điện", bill_month: "2026-09-01" })); const f = await formSua("Điện");
    expect((within(f).getByLabelText("Hoá đơn của tháng") as HTMLInputElement).value).toBe("2026-09");
    dat(f, "Loại chi", "2"); dat(f, "Lý do", "nhầm mục"); fireEvent.submit(f);
    await screen.findByText("Đã sửa khoản chi.");
    expect(ghi()).toEqual([["PUT", "/expenses/9", { expense_category_id: 2, expense_item_id: null, amount_vnd: 900000, paid_date: "2026-10-18", bill_month: null, reason: "nhầm mục" }]]);
  });
  it("chuyển khoản chia 10 ngày sang loại trả theo tháng: gửi tháng và trả số ngày chia về 1", async () => {
    const ghi = mo(khoan({ spread_days: 10 })); const f = await formSua("Quảng cáo");
    dat(f, "Loại chi", "1"); dat(f, "Hoá đơn của tháng", "2026-10"); dat(f, "Lý do", "x"); fireEvent.submit(f);
    await screen.findByText("Đã sửa khoản chi.");
    expect(ghi()[0][2]).toMatchObject({ bill_month: "2026-10-01", spread_days: 1 });
  });
  it("chỉ đổi số ngày chia thì đi cửa riêng, để ngày đã đối soát vẫn sửa được", async () => {
    const ghi = mo(); const f = await formSua("Quảng cáo");
    dat(f, "Chia mấy ngày", "30"); dat(f, "Lý do", "chia cả tháng"); fireEvent.submit(f); fireEvent.submit(f);
    await screen.findByText("Đã sửa khoản chi.");
    expect(ghi()).toEqual([["PUT", "/expenses/9/allocation", { bill_month: null, spread_days: 30, reason: "chia cả tháng" }]]);
  });
  it("khoản cũ của loại trả theo tháng chưa khai tháng: sửa tiền không phải khai", async () => {
    const ghi = mo(khoan({ expense_category_id: 1, category_name: "Điện" })); const f = await formSua("Điện");
    dat(f, "Số tiền (đồng)", "5"); dat(f, "Lý do", "x"); fireEvent.submit(f);
    await screen.findByText("Đã sửa khoản chi.");
    expect(ghi()[0]).toEqual(["PUT", "/expenses/9", { expense_category_id: 1, expense_item_id: null, amount_vnd: 5, paid_date: "2026-10-18", reason: "x" }]);
  });
  it("danh sách nói tháng hoá đơn hay số ngày chia", async () => {
    mo(khoan({ spread_days: 10 })); expect(await screen.findByText("900.000 đ · chia 10 ngày")).toBeTruthy(); cleanup();
    mo(khoan({ bill_month: "2026-09-01" })); expect(await screen.findByText("900.000 đ · hoá đơn tháng 09/2026")).toBeTruthy();
  });
});

describe("cờ trả theo tháng của mục chi", () => {
  it("bật cho mục đã có cần lý do; mục theo dõi lượng không có nút; mục đã bật thì nút là thôi", async () => {
    const ghi = mo(); await screen.findByRole("list", { name: "Danh sách loại chi" });
    expect(screen.getAllByRole("button", { name: "Trả theo tháng" })).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: "Thôi trả theo tháng" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Trả theo tháng" }));
    const f = screen.getByRole("form", { name: "Bật trả theo tháng" });
    fireEvent.submit(f); expect(await within(f).findByText("Không được để trống.")).toBeTruthy(); expect(ghi()).toEqual([]);
    dat(f, "Lý do", "trả cuối tháng"); fireEvent.submit(f);
    await screen.findByText("Quảng cáo nay trả theo tháng.");
    expect(ghi()).toEqual([["PUT", "/expense-categories/2/billed-monthly", { billed_monthly: true, reason: "trả cuối tháng" }]]);
  });
  it("thêm mục mới trả theo tháng; mục theo dõi lượng không có ô ấy", async () => {
    const ghi = mo(); fireEvent.click(await screen.findByRole("button", { name: "＋ Thêm mục chi" }));
    const f = screen.getByRole("form", { name: "Thêm loại chi" });
    dat(f, "Tên loại chi", "Wifi"); dat(f, "Nguồn tiền", "ket"); dat(f, "Theo dõi lượng", "co");
    expect(within(f).queryByLabelText("Trả theo tháng")).toBeNull();
    dat(f, "Theo dõi lượng", "khong"); dat(f, "Trả theo tháng", "co"); fireEvent.submit(f);
    await waitFor(() => expect(ghi()).toEqual([["POST", "/expense-categories", { name: "Wifi", paid_from_till: true, tracks_supply: false, billed_monthly: true }]]));
  });
});

describe("cờ công của chủ quán (TKY-23)", () => {
  it("đánh dấu cần lý do; mục từ két và mục theo dõi lượng không có nút", async () => {
    const ghi = mo(undefined, undefined, [muc(4, "Công của Hoa", { paid_from_till: false }), muc(5, "Công tháng", { paid_from_till: false, owner_wage: true })]); await screen.findByRole("list", { name: "Danh sách loại chi" });
    const nut = screen.getAllByRole("button", { name: "Là công của tôi" }); expect(nut).toHaveLength(1); expect(screen.getAllByRole("button", { name: "Bỏ dấu công của tôi" })).toHaveLength(1);
    fireEvent.click(nut[0]); const f = screen.getByRole("form", { name: "Đánh dấu là công của tôi" });
    fireEvent.submit(f); expect(await within(f).findByText("Không được để trống.")).toBeTruthy(); expect(ghi()).toEqual([]);
    dat(f, "Lý do", "lương tháng của tôi"); fireEvent.submit(f);
    await screen.findByText("Công của Hoa nay là công của bạn.");
    expect(ghi()).toEqual([["PUT", "/expense-categories/4/owner-wage", { owner_wage: true, reason: "lương tháng của tôi" }]]);
  });
  it("mục còn khoản mua nợ thì lời từ chối nói đúng chỗ vướng, không đổ cho ô Lý do", async () => {
    mo(undefined, () => ({ status: 400, body: { code: "invalid_request", field: "owner_wage" } }), [muc(4, "Công của Hoa", { paid_from_till: false })]);
    fireEvent.click(await screen.findByRole("button", { name: "Là công của tôi" })); const f = screen.getByRole("form", { name: "Đánh dấu là công của tôi" });
    dat(f, "Lý do", "lương của tôi"); fireEvent.submit(f); expect(await within(f).findByText(/^Chưa đánh dấu được vì mục này có khoản mua nợ mối/)).toBeTruthy(); expect(within(f).getByLabelText("Lý do").getAttribute("aria-invalid")).not.toBe("true");
  });
});
