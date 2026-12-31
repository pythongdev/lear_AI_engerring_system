import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";
import { PhieuKhach } from "./_components/phieu-khach";
import { clientBackend, serverBackend, sx, tinhTheoGio, type Ghi, type TraLoi } from "./mau-khach";
import type { components } from "@/lib/api/schema";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); });

// T-604: trang web và trang bàn chung một giao diện; mặc định dựng trang web, ca cần mã bàn truyền `qr`.
async function mo(tinhThu?: (...a: Parameters<Ghi>) => Promise<TraLoi>, suaMenu?: (menu: components["schemas"]["Menu"]) => void, qr = false) {
  serverBackend();
  const menu: components["schemas"]["Menu"] = await (await fetch("http://localhost/menu")).json();
  menu.items[0].option_groups[0].options.push({ menu_option_id: 13, option_name: "Thịt + mộc nhĩ", is_default: false });
  menu.items[0].option_groups[1].prerequisite_option_ids.push(13);
  menu.items[0].prices.push({ option_ids: [13, 21], unit_price_vnd: 35000 }, { option_ids: [13, 22], unit_price_vnd: 40000 });
  menu.combos = [{
    image_url: null, menu_combo_id: 99, name: "Đầy đặn", price_vnd: 72000,
    items: [{ ...menu.items[0], quantity: 2, surcharges: [] }],
  }];
  suaMenu?.(menu);
  const b = clientBackend(tinhThu);
  // Giữ menu thử có combo khi hook đọc lại.
  const fetchMenu: typeof fetch = async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    if (new URL(url).pathname.replace(/^\/api/, "") === "/menu") return Response.json(menu);
    return b.fetch(input instanceof Request ? input : new Request(input));
  };
  render(<ApiProvider fetch={fetchMenu}>{qr ? <PhieuKhach ma="test-menu" nhan="3" initialMenu={menu} /> : <PhieuKhach initialMenu={menu} />}</ApiProvider>);
  return b;
}
// Ở màn QR, Thêm mở ngăn đáy (QR-06): xác nhận luôn bằng Thêm vào giỏ với lựa chọn mặc định.
const click = (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  const ngan = screen.queryByRole("dialog");
  if (ngan?.getAttribute("data-component") === "NganChonMon") fireEvent.click(within(ngan).getByRole("button", { name: "Thêm vào giỏ" }));
};
// Mở ngăn Chi tiết của một món/combo, chọn các ô theo tên rồi thêm vào giỏ.
const chonTrongNgan = (mon: string, ...chon: string[]) => {
  fireEvent.click(screen.getByRole("button", { name: `Chọn lựa chọn ${mon}` }));
  const ngan = within(screen.getByRole("dialog"));
  for (const ten of chon) fireEvent.click(ngan.getByRole("radio", { name: ten }));
  fireEvent.click(ngan.getByRole("button", { name: "Thêm vào giỏ" }));
};
const gioWeb = () => useNhapKhach.getState().gio.web ?? [];
// Giá dòng món lẻ do "backend" trả theo tổ hợp:số lượng; số cố định, FE chỉ bày.
const GIA_DONG: Record<string, number> = { "11,21:1": 35000, "11,21:2": 70000, "11,21:3": 105000, "13,22:1": 40000, "12:1": 30000 };
const giaTheoDong = async (...[g, lan]: Parameters<Ghi>): Promise<TraLoi> => {
  const tra = await tinhTheoGio(g, lan);
  const lines = (g.body?.lines ?? []) as { menu_item_id?: number; quantity: number; option_ids?: number[] }[];
  const gia = lines.length === 1 && lines[0].option_ids ? GIA_DONG[`${sx(lines[0].option_ids).join(",")}:${lines[0].quantity}`] : undefined;
  return gia === undefined || tra === "mat-mang" ? tra : { ...tra, body: { ...(tra.body as object), lines: [{ line_total_vnd: gia }] } };
};
const card = (name: string) => screen.getByRole("button", { name }).closest("article")!;
// QR-14: màn QR không còn khối tóm tắt; dòng giỏ đọc ở ngăn Xem lại (QR-07). Đóng ngăn bằng Chọn thêm trước khi bấm thẻ.
const xemLai = async () => {
  const nut = screen.getByRole("button", { name: "Xem lại" }) as HTMLButtonElement;
  await waitFor(() => expect(nut.disabled).toBe(false));
  fireEvent.click(nut);
  return within(screen.getByRole("dialog", { name: /^Xem lại/ }));
};
const dongNgan = () => fireEvent.click(within(screen.getByRole("dialog", { name: /^Xem lại/ })).getByRole("button", { name: "Chọn thêm" }));
const tenTrongNgan = (hop: ReturnType<typeof within>) => [...hop.getByRole("list", { name: "Món trong giỏ" }).querySelectorAll("li")].map((li) => li.querySelector(".xem-lai__ten")?.textContent);

it("T-402: hộp xác nhận hiện mỗi dòng như tóm tắt — combo nhiều suất một dòng lựa chọn gộp và giá dòng, không lặp từng suất", async () => {
  await mo(giaTheoDong, undefined, true);
  // QR-14: ba lần thêm cùng combo cùng lựa chọn gom một dòng ×3 (thay nút + của khối tóm tắt đã bỏ).
  click("Thêm combo Đầy đặn"); click("Thêm combo Đầy đặn"); click("Thêm combo Đầy đặn");
  click("Thêm Bánh cuốn");
  const hop = (await xemLai()).getByRole("list", { name: "Món trong giỏ" }).closest<HTMLElement>("[role=dialog]")!;
  await waitFor(() => expect(within(hop).getByLabelText("Giá dòng 2").textContent).toBe("35.000đ"));
  // Giá dòng combo là chữ của báo giá dòng ấy (backend giả không định giá combo nên là lời lỗi), không phải số FE tự nhân.
  await waitFor(() => expect(within(hop).getByLabelText("Giá dòng 1").textContent).not.toMatch(/Đang tính|Chưa tính…/));
  const giaCombo = within(hop).getByLabelText("Giá dòng 1").textContent;
  expect(within(hop).getByText("Đầy đặn")).toBeTruthy();
  expect(within(hop).getByLabelText("Số lượng dòng 1").textContent).toBe("3");
  expect(within(hop).getAllByText("Nhân: Thịt · Lượng nhân: Vừa")).toHaveLength(2);
  expect(within(hop).queryByText(/Bánh cuốn · Nhân/)).toBeNull();
  expect(within(hop).getByLabelText("Giá dòng 1").textContent).toBe(giaCombo);
  expect(within(hop).getByLabelText("Giá dòng 2").textContent).toBe("35.000đ");
});

it("tìm tên không phân biệt hoa thường, dấu và đ; không khớp có câu báo", async () => {
  const b = await mo();
  const tim = screen.getByRole("searchbox", { name: "Tìm món nhanh" });
  const truoc = b.goi.length;
  fireEvent.change(tim, { target: { value: "BANH cuon" } });
  expect(screen.getByRole("button", { name: "Thêm Bánh cuốn" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Thêm Canh" })).toBeNull();
  fireEvent.change(tim, { target: { value: "day DAN" } });
  expect(screen.getByRole("button", { name: "Thêm combo Đầy đặn" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Thêm Bánh cuốn" })).toBeNull();
  fireEvent.change(tim, { target: { value: "xyz" } });
  expect(screen.getByText("Không có món nào khớp.")).toBeTruthy();
  expect(b.goi.length).toBe(truoc);
});

it("chọn nhân và lượng trong ngăn; mỗi tổ hợp một dòng, Chay bỏ lượng nhân, báo giá gửi đúng thân", async () => {
  const b = await mo(giaTheoDong);
  click("Thêm Bánh cuốn");
  chonTrongNgan("Bánh cuốn", "Thịt + mộc nhĩ", "Nhiều");
  chonTrongNgan("Bánh cuốn", "Chay");
  await waitFor(() => expect(b.goi.some((g) => JSON.stringify(g.body?.lines) === JSON.stringify([
    { menu_item_id: 1, quantity: 1, option_ids: [11, 21] },
    { menu_item_id: 1, quantity: 1, option_ids: [13, 22] },
    { menu_item_id: 1, quantity: 1, option_ids: [12] },
  ]))).toBe(true));
});

it("combo chọn chung mọi suất; cùng lựa chọn gom một dòng, khác lựa chọn thì dòng riêng", async () => {
  const b = await mo();
  chonTrongNgan("combo Đầy đặn", "Thịt + mộc nhĩ", "Nhiều");
  click("Thêm combo Đầy đặn");
  chonTrongNgan("combo Đầy đặn", "Chay");
  expect(gioWeb()).toHaveLength(2);
  await waitFor(() => expect(b.goi.some((g) => JSON.stringify(g.body?.lines) === JSON.stringify([
    { menu_combo_id: 99, quantity: 2, portions: [{ menu_item_id: 1, quantity: 4, option_ids: [13, 22] }] },
    { menu_combo_id: 99, quantity: 1, portions: [{ menu_item_id: 1, quantity: 2, option_ids: [12] }] },
  ]))).toBe(true));
});

it("ảnh thẻ dẫn đúng chi tiết combo/món và giữ mã bàn", async () => {
  await mo(undefined, undefined, true);
  expect(within(card("Thêm combo Đầy đặn")).getByRole("link", { name: "Xem chi tiết combo Đầy đặn" }).getAttribute("href")).toBe("/thuc-don/combo/99?ban=test-menu");
  expect(within(card("Thêm Bánh cuốn")).getByRole("link", { name: "Xem chi tiết món Bánh cuốn" }).getAttribute("href")).toBe("/thuc-don/mon/1?ban=test-menu");
});

it("canh bánh cuốn có ba bộ đếm theo Rau, chỉ đổi đúng mức đã bấm", async () => {
  const b = await mo(undefined, (menu) => menu.items.unshift({ menu_item_id: 3, item_name: "Canh bánh cuốn", option_groups: [
    { option_group_id: 7, option_group_name: "Rau", prerequisite_option_ids: [], options: [
      { menu_option_id: 31, option_name: "Không rau", is_default: false }, { menu_option_id: 32, option_name: "Ít rau", is_default: true },
      { menu_option_id: 33, option_name: "Nhiều rau", is_default: false }] },
  ], prices: [{ option_ids: [31], unit_price_vnd: 0 }, { option_ids: [32], unit_price_vnd: 0 }, { option_ids: [33], unit_price_vnd: 0 }], menu_category_id: null }), true);
  const list = screen.getByRole("heading", { name: "MÓN LẺ" }).closest("section")!;
  expect([...list.querySelectorAll("h3")].map((h) => h.textContent)).toEqual(["Canh bánh cuốn", "Bánh cuốn"]); // SMN-12: đúng thứ tự backend, màn không tự đẩy canh xuống cuối
  expect(screen.queryByRole("button", { name: "Thêm Canh" })).toBeNull();
  const theCanh = screen.getByRole("heading", { name: "Canh bánh cuốn" }).closest("article")!;
  const canh = within(theCanh);
  const dem = (muc: string) => canh.getByLabelText(`Số bát canh ${muc}`).textContent;
  const them = (muc: string) => fireEvent.click(canh.getByRole("button", { name: `Thêm canh ${muc}` }));
  const bot = (muc: string) => fireEvent.click(canh.getByRole("button", { name: `Bớt canh ${muc}` }));
  expect(canh.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Không rau−0＋", "Ít rau−0＋", "Nhiều rau−0＋"]);
  expect([dem("Không rau"), dem("Ít rau"), dem("Nhiều rau")]).toEqual(["0", "0", "0"]);
  expect((canh.getByRole("button", { name: "Bớt canh Ít rau" }) as HTMLButtonElement).disabled).toBe(true);
  expect(theCanh.querySelector(".menu-quantity")).toBeNull();
  them("Ít rau");
  await waitFor(() => expect(b.goi.some((g) => g.path === "/price-quotes" && JSON.stringify(g.body).includes('"option_ids":[32]'))).toBe(true));
  expect([dem("Không rau"), dem("Ít rau"), dem("Nhiều rau")]).toEqual(["0", "1", "0"]);
  them("Không rau");
  await waitFor(() => expect(b.goi.some((g) => g.path === "/price-quotes" && JSON.stringify(g.body).includes('"option_ids":[31]'))).toBe(true));
  them("Nhiều rau");
  await waitFor(() => expect(b.goi.some((g) => g.path === "/price-quotes" && JSON.stringify(g.body).includes('"option_ids":[33]'))).toBe(true));
  expect([dem("Không rau"), dem("Ít rau"), dem("Nhiều rau")]).toEqual(["1", "1", "1"]);
  let hop = await xemLai();
  expect(tenTrongNgan(hop)).toEqual(["Canh bánh cuốnRau: Ít rau", "Canh bánh cuốnRau: Không rau", "Canh bánh cuốnRau: Nhiều rau"]);
  expect([1, 2, 3].map((n) => hop.getByLabelText(`Số lượng dòng ${n}`).textContent)).toEqual(["1", "1", "1"]);
  fireEvent.click(hop.getByRole("button", { name: "Thêm một, dòng 2" }));
  expect(hop.getByLabelText("Số lượng dòng 2").textContent).toBe("2");
  expect(hop.getByLabelText("Số lượng dòng 1").textContent).toBe("1");
  dongNgan();
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect([dem("Không rau"), dem("Ít rau"), dem("Nhiều rau")]).toEqual(["2", "1", "1"]);
  bot("Nhiều rau");
  expect([dem("Không rau"), dem("Ít rau"), dem("Nhiều rau")]).toEqual(["2", "1", "0"]);
  hop = await xemLai();
  expect(hop.queryByLabelText("Số lượng dòng 3")).toBeNull();
  dongNgan();
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  bot("Không rau");
  expect([dem("Không rau"), dem("Ít rau"), dem("Nhiều rau")]).toEqual(["1", "1", "0"]);
  const gui = screen.getByRole("button", { name: "Xem lại" }) as HTMLButtonElement;
  await waitFor(() => expect(gui.disabled).toBe(false));
  fireEvent.click(gui);
  fireEvent.click(screen.getByRole("button", { name: "Gửi bếp" }));
  await waitFor(() => expect(b.goi.find((g) => g.path === "/qr-codes/test-menu/orders")?.body?.lines).toEqual([
    { menu_item_id: 3, quantity: 1, option_ids: [32] },
    { menu_item_id: 3, quantity: 1, option_ids: [31] },
  ]));
});


it("món không lựa chọn gộp số lượng; xoá dòng gộp bỏ toàn bộ số lượng", async () => {
  const b = await mo(undefined, undefined, true);
  click("Thêm Canh"); click("Thêm Canh");
  await waitFor(() => expect(b.goi.some((g) => JSON.stringify(g.body?.lines) === JSON.stringify([
    { menu_item_id: 2, quantity: 2, option_ids: [] },
  ]))).toBe(true));
  const hop = await xemLai();
  expect(hop.queryByLabelText("Số lượng dòng 2")).toBeNull();
  expect(hop.getByLabelText("Số lượng dòng 1").textContent).toBe("2");
  fireEvent.click(hop.getByRole("button", { name: "Xoá Canh, dòng 1" }));
  expect(hop.queryByLabelText("Số lượng dòng 1")).toBeNull();
  dongNgan();
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(card("Thêm Canh").querySelector(".menu-so-trong-gio")).toBeNull(); // QR-17: dạng Danh sách không còn ô số; giỏ trống thì không có huy hiệu
  click("Thêm Canh"); click("Thêm Canh");
  const gui = screen.getByRole("button", { name: "Xem lại" }) as HTMLButtonElement;
  await waitFor(() => expect(gui.disabled).toBe(false));
  fireEvent.click(gui);
  fireEvent.click(screen.getByRole("button", { name: "Gửi bếp" }));
  await waitFor(() => expect(b.goi.find((g) => g.path === "/qr-codes/test-menu/orders")?.body?.lines).toEqual([
    { menu_item_id: 2, quantity: 2, option_ids: [] },
  ]));
});

it("nháp cũ gộp cùng tập lựa chọn dù đảo thứ tự; khác món hoặc lựa chọn rau vẫn tách", async () => {
  useNhapKhach.setState({ gio: { "qr:test-menu": [
    { menu_item_id: 1, quantity: 1, option_ids: [21, 11] },
    { menu_item_id: 2, quantity: 1, option_ids: [] },
    { menu_item_id: 1, quantity: 2, option_ids: [11, 21] },
    { menu_item_id: 2, quantity: 1, option_ids: [] },
    { menu_item_id: 3, quantity: 1, option_ids: [31] },
    { menu_item_id: 3, quantity: 1, option_ids: [32] },
  ] } });
  await mo(giaTheoDong, (menu) => menu.items.push({ menu_item_id: 3, item_name: "Canh bánh cuốn", option_groups: [
    { option_group_id: 7, option_group_name: "Rau", prerequisite_option_ids: [], options: [
      { menu_option_id: 31, option_name: "Ít rau", is_default: true },
      { menu_option_id: 32, option_name: "Nhiều rau", is_default: false },
    ] },
  ], prices: [{ option_ids: [31], unit_price_vnd: 0 }, { option_ids: [32], unit_price_vnd: 0 }], menu_category_id: null }), true);
  let hop = await xemLai();
  expect([1, 2].map((n) => hop.getByLabelText(`Số lượng dòng ${n}`).textContent)).toEqual(["3", "2"]);
  expect(tenTrongNgan(hop).slice(2).map((t) => t?.startsWith("Canh bánh cuốn"))).toEqual([true, true]);
  expect(hop.queryByLabelText("Số lượng dòng 5")).toBeNull();
  await waitFor(() => expect(hop.getByLabelText("Giá dòng 1").textContent).toBe("105.000đ"));
  dongNgan();
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  // QR-06: ngăn đáy gộp cùng món, cùng lựa chọn vào dòng sẵn có, không thêm dòng 5.
  click("Thêm Bánh cuốn");
  hop = await xemLai();
  expect(hop.getByLabelText("Số lượng dòng 1").textContent).toBe("4");
  expect(hop.queryByLabelText("Số lượng dòng 5")).toBeNull();
});

it.each([2, 3])("hỗn hợp chia cả bánh trứng, giữ tỷ lệ mỗi combo khi tăng/bớt (%i bánh cuốn)", async (banh) => {
  await mo(giaTheoDong, (menu) => {
    const mon = menu.items[0];
    mon.option_groups[0].options.push({ menu_option_id: 14, option_name: "Mộc nhĩ", is_default: false });
    mon.option_groups[1].prerequisite_option_ids.push(14);
    menu.combos[0].items = [
      { ...mon, quantity: banh, surcharges: [] },
      { ...mon, menu_item_id: 81, item_name: "Bánh trứng", quantity: 1, surcharges: [] },
      { menu_item_id: 82, item_name: "Giò", quantity: 1, option_groups: [], surcharges: [] },
    ];
  });
  const ngan = () => within(screen.getByRole("dialog"));
  const moNgan = () => fireEvent.click(screen.getByRole("button", { name: "Chọn lựa chọn combo Đầy đặn" }));
  const chon = (ten: string) => ngan().getByRole("radio", { name: ten }) as HTMLInputElement;
  moNgan();
  fireEvent.click(chon("Mộc nhĩ và thịt"));
  expect(chon("Thịt").checked).toBe(false);
  fireEvent.click(chon("Nhiều"));
  expect(chon("Mộc nhĩ và thịt").checked).toBe(true);
  const dem = (soCombo: number) => {
    const d = Object.values(useNhapKhach.getState().gio)[0][0];
    if (d.menu_combo_id === undefined) throw new Error("Cần dòng combo");
    expect(d.quantity).toBe(soCombo);
    expect(d.portions.filter((p) => p.option_ids.includes(11))).toHaveLength(Math.ceil((banh + 1) / 2) * soCombo);
    expect(d.portions.filter((p) => p.option_ids.includes(14))).toHaveLength(Math.floor((banh + 1) / 2) * soCombo);
    expect(d.portions.filter((p) => p.menu_item_id === 81).every((p) => p.option_ids.includes(14))).toBe(true);
    expect(d.portions.filter((p) => p.menu_item_id !== 82).every((p) => p.option_ids.includes(22))).toBe(true);
    expect(d.portions.filter((p) => p.menu_item_id === 82).every((p) => p.option_ids.length === 0)).toBe(true);
  };
  fireEvent.click(ngan().getByRole("button", { name: "Thêm vào giỏ" })); dem(1);
  click("Thêm combo Đầy đặn"); dem(2);
  click("Thêm combo Đầy đặn"); dem(3);
  click("Bớt Đầy đặn"); dem(2);
  click("Bớt Đầy đặn"); dem(1);
  moNgan();
  fireEvent.click(chon("Thịt"));
  expect(chon("Mộc nhĩ và thịt").checked).toBe(false);
  fireEvent.click(ngan().getByRole("button", { name: "Thêm vào giỏ" }));
  expect(gioWeb()).toHaveLength(2);
});

it.each([
  ["/menu-combos/99/image", "/api/menu-combos/99/image"],
  [null, "/images/san-pham/combo-menu.png"],
])("thẻ combo: ảnh chủ quán tải lên (%s) thắng ảnh trình bày chung, chưa có thì về ảnh chung (T-315 · T-294)", async (image_url, duong) => {
  await mo(undefined, (menu) => { menu.combos[0].image_url = image_url; });
  const anh = within(card("Thêm combo Đầy đặn")).getByRole("img");
  expect(decodeURIComponent(anh.getAttribute("src") ?? "")).toContain(duong);
});

it("thẻ combo: ảnh lỗi lần lượt về ảnh chung, ảnh mặc định rồi báo chưa có ảnh, không tải lại ảnh đã hỏng (T-294)", async () => {
  await mo(undefined, (menu) => { menu.combos[0].image_url = "/menu-combos/99/image"; });
  const combo = within(card("Thêm combo Đầy đặn"));
  for (const duong of ["/api/menu-combos/99/image", "/images/san-pham/combo-menu.png", "/images/san-pham/banh-cuon-minh-hoa.jpg"]) {
    const anh = combo.getByRole("img");
    expect(decodeURIComponent(anh.getAttribute("src") ?? "")).toContain(duong);
    fireEvent.error(anh);
  }
  expect(combo.getByRole("img", { name: "Chưa có ảnh Đầy đặn" })).toBeTruthy();
  expect(combo.queryByAltText("Đầy đặn")).toBeNull();
});
