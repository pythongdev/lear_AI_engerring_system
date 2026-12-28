import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { TheoDoiMon } from "./_components/theo-doi-mon";
import type { TienDoBan } from "@/lib/khach/tien-do-ban";
import TheoDoiPage from "./[ma]/theo-doi/page";
import { useNhapKhach } from "@/lib/nhap-khach";

afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
type Item = components["schemas"]["ServiceBoardItem"];
type Line = components["schemas"]["PriceLine"];
const item = (name: string, ordered: number, served: number, nhan?: string): Item => ({
  menu_component_id: 1, component_name: name, filling_option_ids: [], extra_filling: false,
  options: nhan ? [{ option_group_name: "Nhân", option_name: nhan }] : [], ordered, served, missing: ordered - served,
});
const line = (name: string): Line => ({ menu_item_id: 2, item_name: name, quantity: 2, unit_price_vnd: 1234, line_total_vnd: 2468, components: [], options: [] });
function mau(overrides: Partial<NonNullable<TienDoBan["session"]>> = {}): TienDoBan {
  return { table_label: "Bàn 4", read_at: "2026-11-23T02:42:08Z", session: {
    tables: ["4", "5"], orders_ahead: 3, rating_ref: "0123456789abcdef0123456789abcdef",
    items: [item("Bánh cuốn", 9, 3, "Thịt"), item("Bánh cuốn", 3, 1, "Thịt"), item("Bánh cuốn", 8, 2, "Thịt + mộc nhĩ"),
      item("Trứng chín", 4, 1), item("Trứng tái", 3, 2), item("Trứng vàng", 2, 1), item("Bánh cuốn", 5, 4, "Chay"), item("Giò", 6, 2),
      item("Canh bánh cuốn", 99, 50), item("nước chấm", 88, 44)],
    lines: [line("Đơn đã nhận")], pending_lines: [], served_amount_vnd: 123456, lines_total_vnd: 789012, rounds: [], ...overrides,
  } };
}
function mo(data = mau(), fetch = vi.fn<(req: Request) => Promise<Response>>(async () => Response.json(data))) {
  render(<ApiProvider fetch={fetch}><TheoDoiMon ma="ma-4" initialData={data} /></ApiProvider>);
  return fetch;
}

it("VDB-01 A1: bánh nhân Mộc nhĩ vào cột Mộc nhĩ và tổng; nhân lạ vẫn đếm và hiện tên ở dòng Khác", () => {
  mo(mau({ items: [item("Bánh cuốn", 40, 14, "Thịt"), item("Bánh cuốn", 12, 5, "Mộc nhĩ"), item("Bánh cuốn", 3, 1, "Tôm"), item("Canh bánh cuốn", 9, 0)] }));
  expect(screen.getByText("20 / 55 bánh đã ra")).toBeTruthy();
  const hang = within(screen.getByRole("table")).getAllByRole("row")[1];
  expect(within(hang).getAllByRole("cell")[1].textContent).toBe("12");
  expect(screen.getByText("Khác: Bánh cuốn Tôm đặt 3, đã ra 1")).toBeTruthy();
});

it("T372: server đọc mã với no-store, lần đầu có bàn ghép và giờ Việt Nam đủ giây", async () => {
  const server = vi.fn(async () => Response.json(mau()));
  vi.stubGlobal("fetch", server);
  const page = await TheoDoiPage({ params: Promise.resolve({ ma: "ma 4" }) });
  expect(server).toHaveBeenCalledWith(expect.stringContaining("/qr-codes/ma%204/progress"), { cache: "no-store" });
  render(<ApiProvider fetch={async () => Response.json(mau())}>{page}</ApiProvider>);
  expect(screen.getByRole("heading", { level: 1, name: "Bàn 4 + Bàn 5" })).toBeTruthy();
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(screen.getByText("Theo dõi món · Cập nhật lúc 09:42:08 · tự làm mới")).toBeTruthy();
});

it.each([
  [3, "Còn 3 lượt gọi trước bạn đang chờ món"],
  [0, "Không còn lượt nào gọi trước bạn"],
])("T372: orders_ahead %s hiện đúng câu và hai ghi chú", (orders_ahead, text) => {
  mo(mau({ orders_ahead: orders_ahead as number }));
  expect(screen.getByRole("heading", { name: text as string })).toBeTruthy();
  expect(screen.getByText("Chỉ để tham khảo — quán phục vụ theo ai tới trước ăn trước, đôi khi ưu tiên khách vội.")).toBeTruthy();
  expect(screen.getByText("Tính chung lượt tại bàn, mang đi, giao hàng và đặt qua điện thoại.")).toBeTruthy();
});

it("T372/T497: chỉ chờ duyệt không có thẻ lượt, có tên/lựa chọn/số lượng combo, không giá và không tự đặt số lượt", () => {
  mo(mau({ orders_ahead: null, items: [], lines: [], lines_total_vnd: 0,
    pending_lines: [{ ...line("Combo chờ"), menu_combo_id: 3, portions: [{ ...line("Trứng chờ"), options: [{ menu_option_id: 1, option_group_name: "Nhân", option_name: "Nhiều nhân", surcharge_vnd: 10 }] }] }],
  }));
  expect(screen.queryByRole("region", { name: "Lượt gọi trước" })).toBeNull();
  expect(screen.queryByText("Quán chưa xác nhận món của bạn")).toBeNull();
  expect(screen.queryByRole("table")).toBeNull();
  const pending = screen.getByRole("region", { name: "Chờ quán xác nhận" });
  expect(pending.textContent).toContain("Combo chờ");
  expect(pending.textContent).toContain("Mỗi suất gồmTrứng chờ · Nhiều nhân×1");
  expect(within(pending).getByText("1 món")).toBeTruthy();
  expect(pending.textContent).not.toMatch(/\d[\d.]*đ/);
  expect(screen.queryByText(/Tính chung lượt/)).toBeNull();
});

it("T372: mọi missing bằng 0 báo nhận đủ, pending rỗng ẩn", () => {
  mo(mau({ orders_ahead: null, items: [item("Giò", 6, 6)] }));
  expect(screen.getByRole("heading", { name: "Bàn bạn đã nhận đủ món" })).toBeTruthy();
  expect(screen.queryByRole("region", { name: "Chờ quán xác nhận" })).toBeNull();
});

it("T372: null khi chưa có mốc không bị diễn giải thành 0 lượt hoặc đã đủ món", () => {
  mo(mau({ orders_ahead: null }));
  expect(screen.queryByRole("region", { name: "Lượt gọi trước" })).toBeNull();
});

it("T372: bảng dùng cột Vận hành, gom đúng ba loại trứng và giò, không đếm canh/nước chấm", () => {
  mo();
  const table = screen.getByRole("table", { name: "Số bánh quán đã nhận" });
  expect(within(table).getAllByRole("columnheader").map((e) => e.textContent)).toEqual(["Tiến độ", "Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò", "Tiền bánh đã ra"]);
  const rows = within(table).getAllByRole("row");
  const cells = (i: number) => within(rows[i]).getAllByRole("cell").slice(0, 5).map((e) => e.textContent);
  expect(cells(1)).toEqual(["12", "8", "4 chín3 tái2 vàng", "5", "6"]);
  expect(cells(2)).toEqual(["4", "2", "1 chín2 tái1 vàng", "4", "2"]);
  expect(cells(3)).toEqual(["8", "6", "3 chín1 tái1 vàng", "1", "4"]);
  expect(screen.getByText("16 / 40 bánh đã ra")).toBeTruthy();
  expect(screen.getByRole("progressbar").getAttribute("value")).toBe("16");
  expect(screen.getByRole("progressbar").getAttribute("max")).toBe("40");
  expect(screen.getAllByText("123.456đ")).toHaveLength(2);
});

const chon = (option_name: string) => ({ menu_option_id: 1, option_group_name: "Rau", option_name, surcharge_vnd: 0 });

it("T486: đơn đã đặt hiện thẳng theo dòng giỏ Xem lại — ảnh, tên, lựa chọn, ×số lượng; tổng backend", () => {
  mo(mau({ lines: [{ ...line("Bánh cuốn"), options: [chon("Thịt")] }] }));
  const region = screen.getByRole("region", { name: "Đơn đã đặt" });
  // T-504: nút duy nhất của khối là + của từng hàng — không có nút gập khối.
  expect(within(region).getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["Thêm 1 Bánh cuốn · Thịt vào giỏ"]);
  const dong = within(within(region).getByRole("list", { name: "Món quán đã nhận" })).getAllByRole("listitem");
  expect(dong).toHaveLength(1);
  expect(within(dong[0]).getByRole("img", { name: "Bánh cuốn" })).toBeTruthy();
  expect(dong[0].textContent).toBe("Bánh cuốnThịt×2");
  expect(within(region).getByText("1 món · quán đã nhận")).toBeTruthy();
  expect(within(region).getByText("Tổng tiền đơn")).toBeTruthy();
  expect(within(region).getByText("789.012đ")).toBeTruthy();
  expect(within(region).getByText("Món chưa ra thì quầy chưa tính tiền.")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Gọi thêm món" }).getAttribute("href")).toBe("/ban/ma-4");
});

it("T501: chỉ gộp dòng hoàn toàn giống nhau — khác lựa chọn hay chỉ khác lượng nhân là hàng riêng; hàng không có giá, tổng vẫn backend", () => {
  const canh = (rau: string, quantity: number) => ({ ...line("Canh bánh cuốn"), quantity, options: [chon(rau)] });
  const nhan = (option_name: string) => ({ menu_option_id: 1, option_group_name: "Lượng nhân", option_name, surcharge_vnd: 0 });
  const suat = (quantity: number, luong: string) => ({ ...line("Đầy đủ"), menu_combo_id: 3, quantity, portions: [
    { ...line("Bánh cuốn"), quantity: quantity * 3, options: [chon("Thịt"), nhan(luong)] }, { ...line("Giò bán rời"), quantity }] });
  mo(mau({ lines: [canh("Không rau", 1), suat(1, "Thường"), canh("Ít rau", 1), canh("Không rau", 2), suat(2, "Thường"), suat(1, "Nhiều nhân")] }));
  const region = screen.getByRole("region", { name: "Đơn đã đặt" });
  const dong = within(within(region).getByRole("list", { name: "Món quán đã nhận" })).getAllByRole("listitem");
  const hang = (d: HTMLElement) => `${d.querySelector("strong")!.textContent}|${d.querySelector(".td-dong__chu > p")?.textContent ?? ""}|${d.querySelector(".td-dong__so")!.textContent}`;
  expect(dong.map(hang)).toEqual([
    "Canh bánh cuốn|Không rau|×3",
    "Canh bánh cuốn|Ít rau|×1",
    "Đầy đủ|Thịt · Thường|×3",
    "Đầy đủ|Thịt · Nhiều nhân|×1",
  ]);
  expect([...dong[2].querySelectorAll(".td-bien-the p")].map((p) => p.textContent)).toEqual(["Bánh cuốn · Thịt · Thường×3", "Giò bán rời×1"]);
  expect(within(dong[2]).getByRole("img", { name: "Ảnh combo Đầy đủ" })).toBeTruthy();
  expect(within(region).getByText("4 món · quán đã nhận")).toBeTruthy();
  expect(region.textContent).not.toContain("2.468đ");
  expect(within(region).getByText("789.012đ")).toBeTruthy();
});

it("T503: hàng cùng tên đứng liền nhau, cụm giá đơn vị cao trước; trong cụm nhiều tiền trước; chỉ so sánh số backend", () => {
  const gia = (ten: string, unit: number, total: number, quantity: number, opt?: string, combo = false): Line => ({ ...line(ten), quantity,
    unit_price_vnd: unit, line_total_vnd: total, options: opt && !combo ? [chon(opt)] : [],
    ...(combo ? { menu_combo_id: 3, portions: [{ ...line("Bánh cuốn"), quantity: quantity * 3, unit_price_vnd: 0, line_total_vnd: 0, options: [chon(opt ?? "Thịt")] }] } : {}) });
  mo(mau({ orders_ahead: null, items: [], lines: [], lines_total_vnd: 0, pending_lines: [
    gia("Giò bán rời", 15000, 15000, 1), gia("Canh bánh cuốn", 5000, 45000, 9, "Không rau"),
    gia("Đầy đủ trứng chín", 55000, 110000, 2, "Thịt", true), gia("Đầy đủ trứng tái", 55000, 55000, 1, "Thịt", true),
    gia("Đầy đủ trứng chín", 55000, 195000, 3, "Chay", true), gia("Canh bánh cuốn", 5000, 25000, 5, "Ít rau"),
    gia("Bánh cuốn", 8000, 16000, 2, "Thịt"), gia("Canh bánh cuốn", 6000, 6000, 1, "Nhiều rau"),
  ] }));
  const dong = within(screen.getByRole("list", { name: "Món chờ quán xác nhận" })).getAllByRole("listitem");
  expect(dong.map((d) => `${d.querySelector("strong")!.textContent}|${d.querySelector(".td-dong__chu > p")?.textContent ?? ""}`)).toEqual([
    "Đầy đủ trứng chín|Chay", "Đầy đủ trứng chín|Thịt", "Đầy đủ trứng tái|Thịt",
    "Giò bán rời|", "Bánh cuốn|Thịt", "Canh bánh cuốn|Nhiều rau", "Canh bánh cuốn|Không rau", "Canh bánh cuốn|Ít rau",
  ]);
});

it("T504: nút + bỏ thêm một phần y hệt vào giỏ của bàn (món lẻ có lựa chọn, combo đủ suất một combo), không gửi gì; hàng không chia được không có nút", () => {
  useNhapKhach.getState().xoaHet();
  const opt = (id: number, option_name: string) => ({ menu_option_id: id, option_group_name: "Nhân", option_name, surcharge_vnd: 0 });
  const combo = { ...line("Đầy đủ"), menu_combo_id: 3, menu_item_id: undefined, quantity: 2, portions: [
    { ...line("Bánh cuốn"), menu_item_id: 7, quantity: 6, options: [opt(11, "Thịt")] }, { ...line("Giò bán rời"), menu_item_id: 8, quantity: 2 }] };
  const le = { ...line("Canh bánh cuốn"), menu_item_id: 9, quantity: 1, options: [opt(21, "Không rau")] };
  const le2 = { ...line("Đầy đủ lẻ"), menu_combo_id: 4, menu_item_id: undefined, quantity: 2, portions: [{ ...line("Bánh cuốn"), menu_item_id: 7, quantity: 3 }] };
  const fetch = mo(mau({ orders_ahead: null, items: [], lines: [le], pending_lines: [combo, le2] }));
  fireEvent.click(screen.getByRole("button", { name: "Thêm 1 Đầy đủ · Thịt vào giỏ" }));
  fireEvent.click(screen.getByRole("button", { name: "Thêm 1 Canh bánh cuốn · Không rau vào giỏ" }));
  fireEvent.click(screen.getByRole("button", { name: "Thêm 1 Canh bánh cuốn · Không rau vào giỏ" }));
  expect(useNhapKhach.getState().gio["qr:ma-4"]).toEqual([
    { menu_combo_id: 3, quantity: 1, portions: [{ menu_item_id: 7, option_ids: [11] }, { menu_item_id: 7, option_ids: [11] }, { menu_item_id: 7, option_ids: [11] }, { menu_item_id: 8, option_ids: [] }] },
    { menu_item_id: 9, quantity: 2, option_ids: [21] },
  ]);
  const daDat = screen.getByRole("region", { name: "Đơn đã đặt" });
  expect(within(daDat).getByRole("status").textContent).toBe("Đã thêm 2 vào giỏ · Xem giỏ để gửi");
  expect(within(daDat).getByRole("link", { name: "Xem giỏ để gửi" }).getAttribute("href")).toBe("/ban/ma-4");
  expect(screen.queryByRole("button", { name: /Thêm 1 Đầy đủ lẻ/ })).toBeNull();
  expect(fetch).not.toHaveBeenCalledWith(expect.objectContaining({ method: "POST" }));
  useNhapKhach.getState().xoaHet();
});

it("T486: đầu trang có ảnh quán, nút về trang gọi món; dòng chờ duyệt có ảnh, không giá; chỉ chờ duyệt thì ẩn Đơn đã đặt", () => {
  mo(mau({ orders_ahead: null, items: [], lines: [], lines_total_vnd: 0, pending_lines: [line("Bánh cuốn")] }));
  expect(screen.getByRole("link", { name: "Về trang gọi món" }).getAttribute("href")).toBe("/ban/ma-4");
  expect(document.querySelector(".qr-dau__anh img")).toBeTruthy();
  const cho = within(screen.getByRole("list", { name: "Món chờ quán xác nhận" })).getAllByRole("listitem");
  expect(within(cho[0]).getByRole("img", { name: "Bánh cuốn" })).toBeTruthy();
  expect(cho[0].textContent).toBe("Bánh cuốn×2");
  expect(screen.queryByRole("region", { name: "Đơn đã đặt" })).toBeNull();
});

it.each([null, { ...mau().session!, lines: [], pending_lines: [] }])("T372: chưa gọi khi session null hoặc cả hai mảng dòng rỗng", (session) => {
  mo({ ...mau(), session });
  expect(screen.getByText("Bàn bạn chưa gọi món.")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Xem thực đơn" }).getAttribute("href")).toBe("/ban/ma-4");
  expect(screen.queryByRole("table")).toBeNull();
});

it("T372: 404 ở server mời quét lại mã", async () => {
  const response = () => Response.json({ code: "qr_code_not_current" }, { status: 404 });
  vi.stubGlobal("fetch", vi.fn(async () => response()));
  const page = await TheoDoiPage({ params: Promise.resolve({ ma: "cu" }) });
  render(<ApiProvider fetch={async () => response()}>{page}</ApiProvider>);
  expect(screen.getByText("Bạn vui lòng quét lại mã trên bàn.")).toBeTruthy();
  expect(screen.queryByRole("table")).toBeNull();
});

it("T372: đọc lại nhận mã cũ thì bỏ số cũ và mời quét lại", async () => {
  mo(mau(), vi.fn(async () => Response.json({ code: "qr_code_not_current" }, { status: 404 })));
  expect(await screen.findByText("Bạn vui lòng quét lại mã trên bàn.")).toBeTruthy();
  expect(screen.queryByRole("table")).toBeNull();
});

it("T372: lỗi mạng giữ số cũ và mốc đọc, đọc lại thành công thay số", async () => {
  let loi = true;
  const fetch = vi.fn<(req: Request) => Promise<Response>>(async () => {
    if (loi) throw new TypeError("network");
    return Response.json(mau({ orders_ahead: 1 }));
  });
  mo(mau(), fetch);
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Còn 3 lượt gọi trước bạn đang chờ món" })).toBeTruthy();
  expect(screen.getByRole("table")).toBeTruthy();
  loi = false;
  fireEvent.click(screen.getByRole("button", { name: "Đọc lại" }));
  await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  expect(screen.getByRole("heading", { name: "Còn 1 lượt gọi trước bạn đang chờ món" })).toBeTruthy();
});

it("T372: refetchInterval 15 000 thực sự gọi lại bằng API", async () => {
  vi.useFakeTimers();
  const fetch = mo();
  await act(async () => { await vi.advanceTimersByTimeAsync(1); });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0].url).toBe("http://fe.test/api/qr-codes/ma-4/progress");
  await act(async () => { await vi.advanceTimersByTimeAsync(14_998); });
  expect(fetch).toHaveBeenCalledTimes(1);
  await act(async () => { await vi.advanceTimersByTimeAsync(1); });
  expect(fetch).toHaveBeenCalledTimes(2);
});

const tp = (component_name: string, quantity = 1) => ({ menu_component_id: 1, component_name, quantity, takes_filling: false, base_price_vnd: 0 });

it("T494: khối chờ duyệt có ô gập đếm bánh, trứng, giò, canh từ components backend, quy đổi theo món đã gom", () => {
  const canh = { ...line("Canh bánh cuốn"), quantity: 3, components: [tp("Canh bánh cuốn")] };
  const combo = { ...line("Đầy đủ trứng chín"), quantity: 2, menu_combo_id: 3, portions: [
    { ...line("Bánh cuốn"), quantity: 6, components: [tp("Bánh cuốn")] },
    { ...line("Bánh trứng chín"), quantity: 2, components: [tp("Trứng chín")] },
    { ...line("Giò bán rời"), quantity: 2, components: [tp("Giò")] }] };
  const tai = { ...line("Bánh trứng tái"), quantity: 1, components: [tp("Bánh cuốn"), tp("Trứng tái")] };
  mo(mau({ orders_ahead: null, items: [], lines: [], lines_total_vnd: 0, pending_lines: [canh, combo, tai, { ...canh, quantity: 1 }] }));
  const region = screen.getByRole("region", { name: "Chờ quán xác nhận" });
  const dem = region.querySelector('[data-component="DemThanhPhan"]')!;
  expect(dem.querySelector("summary")!.textContent).toBe("Xem tổng số bánh, giò, trứng7 bánh cuốn · 3 trứng · 2 giò");
  expect(within(region).getByLabelText("Bánh cuốn: 7")).toBeTruthy();
  expect(within(region).getByLabelText("Trứng: 3")).toBeTruthy();
  expect(within(region).getByLabelText("Giò: 2")).toBeTruthy();
  expect(within(region).getByLabelText("Trứng theo loại").textContent).toBe("Trứng: 2 chín · 1 tái");
  expect(within(region).getByText("Canh: 4 bát")).toBeTruthy();
  expect(within(region).getByLabelText("Quy đổi Canh bánh cuốn").textContent).toBe("Canh bánh cuốn ×4Không có bánh, trứng, giò");
  expect(within(region).getByLabelText("Quy đổi Đầy đủ trứng chín").textContent).toBe("Đầy đủ trứng chín ×26 bánh cuốn · 2 trứng · 2 giò");
  expect(region.textContent).not.toMatch(/\d[\d.]*đ/);
});

it("T501: combo có nút Chi tiết gập sẵn, nhãn đọc tên và lựa chọn; mở ra là suất của một combo; món lẻ không có nút", () => {
  const combo = { ...line("Đầy đủ"), quantity: 2, menu_combo_id: 3, portions: [
    { ...line("Bánh cuốn"), quantity: 6, options: [chon("Thịt")] }, { ...line("Bánh trứng chín"), quantity: 2 }, { ...line("Giò bán rời"), quantity: 2 }] };
  const le = { ...line("Bánh cuốn"), quantity: 1, options: [chon("Chay")] };
  mo(mau({ orders_ahead: null, items: [], lines: [], lines_total_vnd: 0, pending_lines: [combo, le] }));
  const [hangCombo, hangLe] = within(screen.getByRole("list", { name: "Món chờ quán xác nhận" })).getAllByRole("listitem");
  const chiTiet = hangCombo.querySelector("details.td-chi-tiet")!;
  expect(chiTiet.hasAttribute("open")).toBe(false);
  expect(chiTiet.querySelector("summary")!.getAttribute("aria-label")).toBe("Chi tiết Đầy đủ · Thịt");
  expect(chiTiet.querySelector(".td-chi-tiet__dau")!.textContent).toBe("Mỗi suất gồm");
  expect([...chiTiet.querySelectorAll(".td-bien-the p")].map((p) => p.textContent)).toEqual(["Bánh cuốn · Thịt×3", "Bánh trứng chín×1", "Giò bán rời×1"]);
  expect(hangCombo.querySelector(".td-dong__so")!.textContent).toBe("×2");
  expect(hangLe.querySelector("details")).toBeNull();
  expect(hangLe.textContent).toBe("Bánh cuốnChay×1");
});

