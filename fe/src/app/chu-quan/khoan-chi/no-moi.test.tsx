// TKY-19 — phần Nợ mối của trang Khoản chi và ba ô mua hàng (ADR-187 điểm 5, I-055).
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import Page from "./page";

const nav = vi.hoisted(() => ({ search: "" }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(nav.search), useRouter: () => ({ replace: vi.fn() }) }));
afterEach(() => { cleanup(); nav.search = ""; });
type K = components["schemas"];
const moi = (id: number, name: string, mua: number, tra: number, hidden = false): K["Supplier"] => ({ supplier_id: id, name, hidden, credit_total_vnd: mua, paid_total_vnd: tra, debt_vnd: mua - tra, last_purchase_date: mua ? "2026-12-20" : null, last_payment_date: tra ? "2026-12-22" : null });
// Tổng của backend cố ý khác tổng ba dòng: màn không được tự cộng.
const dsMoi: K["Suppliers"] = { suppliers: [moi(1, "Cô Ba thịt", 500000, 200000), moi(2, "Chú Tư rau", 0, 0), moi(3, "Bà Sáu", 90000, 90000, true)], debt_total_vnd: 777000, debt_supplier_count: 4, read_at: "2026-12-28T08:00:00+07:00" };
const khoan = (p: Partial<K["Expense"]>): K["Expense"] => ({ expense_id: 9, expense_category_id: 2, category_name: "Tiền chợ", paid_from_till: false, amount_vnd: 125000, paid_date: "2026-12-20", received_date: null, bill_month: null, spread_days: 1,
  supplier_id: 1, supplier_name: "Cô Ba thịt", document_no: "HD 7", on_credit: true, person_id: 1, person_name: "Hoa", created_at: "2026-12-20T01:00:00Z", ...p });
const soNo: K["SupplierLedger"] = { supplier: dsMoi.suppliers[0], entries: [
  { kind: "payment", entry_id: 5, date: "2026-12-22", amount_vnd: 200000, name: null, document_no: null, paid_from_till: true },
  { kind: "purchase", entry_id: 9, date: "2026-12-20", amount_vnd: 500000, name: "Thịt", document_no: "HD 7", paid_from_till: null }] };
type Goi = { method: string; path: string; body: Record<string, unknown> | undefined };
function mo(tra: (g: Goi) => { status: number; body?: unknown } | undefined = () => undefined) {
  const goi: Goi[] = [];
  render(<ApiProvider fetch={async (req: Request) => {
    const text = await req.text(), u = new URL(req.url), g = { method: req.method, path: u.pathname.replace(/^\/api/, "") + u.search, body: text ? JSON.parse(text) : undefined };
    goi.push(g);
    const r = tra(g) ?? (g.path === "/owner-overview" ? { status: 200, body: { sale_date: "2026-12-28" } }
      : g.path === "/expense-categories" ? { status: 200, body: { expense_categories: [{ expense_category_id: 2, name: "Tiền chợ", paid_from_till: true, tracks_supply: false, billed_monthly: false, owner_wage: false }, { expense_category_id: 3, name: "Điện", paid_from_till: true, tracks_supply: false, billed_monthly: true, owner_wage: false }] } }
      : g.path.startsWith("/expenses?") ? { status: 200, body: { from: "2026-12-28", to: "2026-12-28", expenses: [khoan({})], total_vnd: 125000, credit_total_vnd: 125000, day_totals: [] } }
      : g.path === "/suppliers" && g.method === "GET" ? { status: 200, body: dsMoi } : g.path === "/suppliers/1/ledger" ? { status: 200, body: soNo }
      : g.path === "/supply-items" ? { status: 200, body: { supply_items: [] } } : { status: 500, body: { code: "internal" } });
    return new Response(r.body === undefined ? null : JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}><Page /></ApiProvider>);
  return goi;
}
const ghi = (g: Goi[]) => g.filter((x) => x.method !== "GET");
const go = (f: HTMLElement, nhan: string, v: string) => fireEvent.change(within(f).getByLabelText(nhan), { target: { value: v } });
const phan = async () => { const s = await screen.findByRole("region", { name: "Nợ mối" }); await within(s).findByRole("list", { name: "Các mối" }); return s; };

describe("Nợ mối", () => {
  it("bày tổng của backend, từng mối, mối đã ẩn tách riêng; ba dạng cùng số mối cùng thứ tự", async () => {
    mo(); const s = await phan();
    expect(s.textContent).toContain("Còn nợ 777.000 đ của 4 mối.");
    const ten = () => within(within(s).getByRole("list", { name: "Các mối" })).getAllByRole("listitem").map((x) => ["Cô Ba thịt", "Chú Tư rau", "Bà Sáu"].find((t) => x.textContent!.includes(t)));
    for (const d of ["Thẻ", "Danh sách", "Gọn"]) { fireEvent.click(within(s).getByRole("button", { name: d })); expect(ten()).toEqual(["Cô Ba thịt", "Chú Tư rau"]); expect(s.textContent).toContain("300.000 đ"); }
    expect(within(within(s).getByRole("list", { name: "Mối đã ẩn", hidden: true })).getByText("Bà Sáu")).toBeTruthy();
    fireEvent.click(within(s).getByRole("button", { name: "Thẻ" }));
    expect(within(s).queryByRole("button", { name: "Ẩn Cô Ba thịt" })).toBeNull(); expect(within(s).getByRole("button", { name: "Ẩn Chú Tư rau" })).toBeTruthy();
    expect(within(s).queryByRole("button", { name: "Trả nợ Chú Tư rau" })).toBeNull();
  });
  it("chưa có mối thì chỉ cách làm, không gài sẵn; đọc lỗi thì báo và đọc lại được", async () => {
    let hong = true;
    mo((g) => g.path !== "/suppliers" ? undefined : hong ? { status: 500, body: { code: "internal" } } : { status: 200, body: { ...dsMoi, suppliers: [], debt_total_vnd: 0, debt_supplier_count: 0 } });
    const s = await screen.findByRole("region", { name: "Nợ mối" });
    expect(await within(s).findByText(/Chưa đọc được nợ mối/)).toBeTruthy(); expect(s.textContent).not.toContain("Không còn nợ");
    hong = false; fireEvent.click(within(s).getByRole("button", { name: "Đọc lại nợ mối" }));
    expect(await within(s).findByText("Không còn nợ mối nào.")).toBeTruthy(); expect(s.textContent).toContain("Thêm mối quán hay mua nợ");
  });
  it("trả nợ: phải chọn nguồn tiền; mất phản hồi rồi bấm lại vẫn cùng một dấu", async () => {
    let lan = 0;
    const g = mo((x) => x.path === "/supplier-payments" ? (++lan === 1 ? { status: 502, body: "x" } : { status: 201, body: { supplier_payment_id: 6, supplier: moi(1, "Cô Ba thịt", 500000, 250000) } }) : undefined);
    fireEvent.click(within(await phan()).getByRole("button", { name: "Trả nợ Cô Ba thịt" }));
    const f = screen.getByRole("form", { name: "Trả nợ mối" });
    go(f, "Số tiền trả (đồng)", "50000"); go(f, "Ngày trả", "2026-12-28"); fireEvent.submit(f);
    expect(await within(f).findByText("Chọn tiền lấy từ đâu.")).toBeTruthy(); expect(ghi(g)).toHaveLength(0);
    go(f, "Tiền lấy từ", "ket"); fireEvent.submit(f); fireEvent.submit(f);
    await waitFor(() => expect(ghi(g)).toHaveLength(1)); await within(f).findByText(/Chưa rõ đã lưu chưa/);
    await waitFor(() => { fireEvent.submit(f); expect(ghi(g)).toHaveLength(2); });
    expect(ghi(g)[1].body).toEqual(ghi(g)[0].body); expect(ghi(g)[0].body).toMatchObject({ supplier_id: 1, amount_vnd: 50000, paid_date: "2026-12-28", paid_from_till: true });
    expect(await screen.findByText("Đã ghi trả Cô Ba thịt. Còn nợ 250.000 đ.")).toBeTruthy();
    expect(g.filter((x) => x.method === "GET" && x.path === "/suppliers").length).toBeGreaterThan(1);
  });
  it("trả quá nợ thì báo ngay ở ô số tiền", async () => {
    mo((x) => x.path === "/supplier-payments" ? { status: 409, body: { code: "supplier_debt_overpaid" } } : undefined);
    fireEvent.click(within(await phan()).getByRole("button", { name: "Trả nợ Cô Ba thịt" })); const f = screen.getByRole("form", { name: "Trả nợ mối" });
    go(f, "Số tiền trả (đồng)", "999999"); go(f, "Ngày trả", "2026-12-28"); go(f, "Tiền lấy từ", "rieng"); fireEvent.submit(f);
    await waitFor(() => expect(within(f).getByLabelText("Số tiền trả (đồng)").getAttribute("aria-invalid")).toBe("true")); expect(f.textContent).toContain("nhiều hơn tổng đã mua nợ");
  });
  it("sổ của mối: từng lần mua và trả; xoá lần trả có lý do, lần mua không xoá ở đây", async () => {
    const g = mo((x) => x.method === "DELETE" ? { status: 204 } : undefined);
    fireEvent.click(within(await phan()).getByRole("button", { name: "Xem sổ Cô Ba thịt" }));
    const h = screen.getByRole("dialog"), ds = await within(h).findByRole("list", { name: "Các lần mua nợ và trả nợ" });
    expect(within(ds).getAllByRole("listitem").map((x) => x.textContent)).toEqual([expect.stringContaining("Trả bằng tiền két22/12/2026200.000 đ"), expect.stringContaining("Mua nợ: Thịt20/12/2026 · chứng từ HD 7500.000 đ")]);
    fireEvent.click(within(h).getByRole("button", { name: "Xoá lần trả 200.000 đ ngày 22/12/2026" })); const f = within(h).getByRole("form", { name: "Xoá lần trả" });
    fireEvent.submit(f); expect(await within(f).findByText("Không được để trống.")).toBeTruthy(); expect(ghi(g)).toHaveLength(0);
    go(f, "Lý do", "ghi nhầm"); fireEvent.submit(f); expect(await within(h).findByText("Đã xoá lần trả.")).toBeTruthy();
    expect(ghi(g)).toEqual([{ method: "DELETE", path: "/supplier-payments/5", body: { reason: "ghi nhầm" } }]);
  });
  it("thêm mối trùng tên báo ở ô tên; mở lại mối đã ẩn có lý do", async () => {
    const g = mo((x) => x.method !== "POST" ? undefined : x.path === "/suppliers" ? { status: 409, body: { code: "supplier_name_taken" } } : { status: 200, body: moi(3, "Bà Sáu", 90000, 90000) });
    const s = await phan(); fireEvent.click(within(s).getByRole("button", { name: "Thêm mối" })); let f = screen.getByRole("form", { name: "Thêm mối" });
    go(f, "Tên mối", "cô ba thịt"); fireEvent.submit(f); await waitFor(() => expect(within(f).getByLabelText("Tên mối").getAttribute("aria-invalid")).toBe("true"));
    fireEvent.click(within(f).getByRole("button", { name: "Huỷ" }));
    fireEvent.click(within(s).getByRole("button", { name: "Mở lại Bà Sáu", hidden: true })); f = screen.getByRole("form", { name: "Mở lại mối" }); go(f, "Lý do", "mua lại"); fireEvent.submit(f);
    expect(await within(s).findByText("Đã mở lại Bà Sáu.")).toBeTruthy(); expect(ghi(g).at(-1)).toEqual({ method: "POST", path: "/suppliers/3/reopening", body: { reason: "mua lại" } });
  });
});

describe("Mua nợ ở khoản chi", () => {
  const moGhi = async () => { await phan(); await waitFor(() => expect((screen.getByRole("button", { name: "Ghi khoản chi" }) as HTMLButtonElement).disabled).toBe(false)); fireEvent.click(screen.getByRole("button", { name: "Ghi khoản chi" })); return screen.getByRole("form", { name: "Ghi khoản chi" }); };
  it("mua nợ bắt chọn mối; gửi đủ mối, chứng từ và cờ; mối đã ẩn không nằm trong ô chọn", async () => {
    const g = mo((x) => x.method === "POST" ? { status: 201, body: khoan({}) } : undefined), f = await moGhi();
    go(f, "Loại chi", "2"); go(f, "Số tiền (đồng)", "125000"); go(f, "Ngày chi", "2026-12-20"); expect(f.textContent).toContain("Nguồn tiền: Trả từ két");
    go(f, "Trả tiền", "no"); expect(f.textContent).not.toContain("Nguồn tiền: Trả từ két"); fireEvent.submit(f);
    expect(await within(f).findByText(/Mua nợ thì chọn mối/)).toBeTruthy(); expect(ghi(g)).toHaveLength(0);
    expect(Array.from((within(f).getByLabelText("Mua của mối") as HTMLSelectElement).options).map((x) => x.text)).toEqual(["Không ghi mối", "Cô Ba thịt", "Chú Tư rau"]);
    go(f, "Mua của mối", "1"); go(f, "Số chứng từ (không bắt buộc)", " HD 7 "); fireEvent.submit(f); await waitFor(() => expect(ghi(g)).toHaveLength(1));
    expect(ghi(g)[0].body).toEqual({ expense_category_id: 2, amount_vnd: 125000, paid_date: "2026-12-20", supplier_id: 1, document_no: "HD 7", on_credit: true });
  });
  it("loại trả theo tháng không có ô mua nợ, và cờ chọn trước đó không lọt theo", async () => {
    const g = mo((x) => x.method === "POST" ? { status: 201, body: khoan({}) } : undefined), f = await moGhi();
    go(f, "Loại chi", "2"); go(f, "Trả tiền", "no"); go(f, "Loại chi", "3"); expect(within(f).queryByLabelText("Trả tiền")).toBeNull();
    go(f, "Số tiền (đồng)", "1000"); go(f, "Ngày chi", "2026-12-20"); go(f, "Hoá đơn của tháng", "2026-12"); fireEvent.submit(f); await waitFor(() => expect(ghi(g)).toHaveLength(1));
    expect(ghi(g)[0].body).not.toHaveProperty("on_credit");
  });
  it("dòng mua nợ ghi rõ Mua nợ, tên mối, chứng từ, không gọi là tiền riêng; sửa ba ô đi cửa riêng, có lý do", async () => {
    const g = mo((x) => x.method === "PUT" ? { status: 200, body: khoan({}) } : undefined); await phan();
    const dong = (await screen.findByRole("button", { name: "Mối và chứng từ của Tiền chợ ngày 20/12/2026" })).closest("li")!;
    expect(dong.textContent).toContain("Mua nợ"); expect(dong.textContent).toContain("Cô Ba thịt · chứng từ HD 7"); expect(dong.textContent).not.toContain("Tiền riêng");
    expect(screen.getByRole("region", { name: "Tổng chi trong kỳ" }).textContent).toContain("trong đó mua nợ 125.000 đ");
    fireEvent.click(within(dong).getByRole("button", { name: "Mối và chứng từ của Tiền chợ ngày 20/12/2026" })); const f = screen.getByRole("form", { name: "Sửa mối và chứng từ" });
    go(f, "Số chứng từ (không bắt buộc)", ""); fireEvent.submit(f); expect(await within(f).findByText("Không được để trống.")).toBeTruthy(); go(f, "Lý do", "ghi sai số"); fireEvent.submit(f);
    await waitFor(() => expect(ghi(g)).toEqual([{ method: "PUT", path: "/expenses/9/supplier", body: { supplier_id: 1, document_no: null, on_credit: true, reason: "ghi sai số" } }]));
  });
});
