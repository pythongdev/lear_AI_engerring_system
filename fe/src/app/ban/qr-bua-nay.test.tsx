// VDB-09 (work/backlog-vong-doi-ban.md): khối "Bữa này" ở /ban/[ma] — thanh bốn bước, số lượt trước, mỗi lượt một dòng,
// tiền do backend trả và đủ trạng thái. Dữ liệu là GET /qr-codes/{ma}/progress; đọc lại bằng sự kiện quay lại cửa sổ.
import { focusManager, onlineManager } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import { BanDaGoi } from "./_components/ban-da-goi";

type Luot = components["schemas"]["TableProgressRound"];
type Phien = components["schemas"]["TableProgressSession"];

afterEach(() => { cleanup(); focusManager.setFocused(undefined); onlineManager.setOnline(true); });

const thu = (component_name: string, ordered: number, served: number) => ({ menu_component_id: 1, component_name, filling_option_ids: [], extra_filling: false,
  options: [], ordered, served, missing: ordered - served });
const dong = (item_name: string, quantity: number) => ({ menu_item_id: 1, item_name, quantity, unit_price_vnd: 0, line_total_vnd: 0, components: [], options: [] });
const luot = (round_no: number, gio: string, status: Luot["status"], items: ReturnType<typeof thu>[], lines = [dong("Bánh cuốn", 1)]): Luot =>
  ({ round_no, created_at: `2026-12-29T${gio}:00Z`, status, lines, items, total_vnd: 0 });
const phien = (rounds: Luot[], x: Partial<Phien> = {}): Phien => ({ tables: ["4"], rating_ref: "a".repeat(32), orders_ahead: null, lines: [], pending_lines: [],
  served_amount_vnd: 0, lines_total_vnd: 72000, rounds,
  items: rounds.filter((r) => r.status !== "awaiting_counter").flatMap((r) => r.items), ...x });

// Mỗi phần tử là một lần đọc; phần tử cuối lặp lại. "loi" ⇒ 500, "ma-cu" ⇒ 404 mã đã thay.
function mo(...lan: (Phien | null | "loi" | "ma-cu")[]) {
  let n = 0;
  const fetch = async () => {
    const p = lan[Math.min(n++, lan.length - 1)];
    if (p === "loi") return Response.json({ code: "internal_error", message: "x" }, { status: 500 });
    if (p === "ma-cu") return Response.json({ code: "qr_code_not_current", message: "x" }, { status: 404 });
    return Response.json({ table_label: "4", read_at: "2026-12-29T00:41:00Z", session: p });
  };
  render(<ApiProvider fetch={fetch}><BanDaGoi ma="ma-4" nhanBan="Bàn 4" /></ApiProvider>);
  return () => n;
}
const docLai = () => act(async () => { focusManager.setFocused(false); focusManager.setFocused(true); });
const khoi = () => screen.findByRole("region", { name: "Bữa này" });
const buoc = () => within(screen.getByRole("list", { name: "Món của bạn đang ở đâu" })).getAllByRole("listitem");
const dangO = () => buoc().findIndex((b) => b.getAttribute("aria-current") === "step");
const cacLuot = () => within(screen.getByRole("list", { name: "Các lượt đã gọi" })).getAllByRole("listitem");

const L1_DANG = luot(1, "00:12", "in_kitchen", [thu("Bánh cuốn", 8, 4), thu("Trứng chín", 2, 1), thu("Canh bánh cuốn", 2, 0)], [dong("Bánh cuốn", 8), dong("Trứng chín", 2)]);
const L1_XONG = luot(1, "00:12", "kitchen_done", [thu("Bánh cuốn", 8, 8), thu("Canh bánh cuốn", 2, 2)]);
const L2_CHO = luot(2, "00:31", "awaiting_counter", [thu("Giò", 1, 0)], [dong("Giò bán rời", 1)]);

it("chưa gọi: không có khối, không có thanh bước", async () => {
  const soLan = mo(null);
  await waitFor(() => expect(soLan()).toBe(1));
  await new Promise((r) => setTimeout(r, 20));
  expect(screen.queryByRole("region", { name: "Bữa này" })).toBeNull();
  expect(screen.queryByRole("list", { name: "Món của bạn đang ở đâu" })).toBeNull();
});

it("A1/A4 chờ duyệt: đứng ở Quầy duyệt, không hứa giờ, không hiện 0đ khi chưa lượt nào được duyệt", async () => {
  mo(phien([luot(1, "00:12", "awaiting_counter", [thu("Bánh cuốn", 5, 0)])], { lines_total_vnd: 0 }));
  const k = await khoi();
  expect(buoc().map((b) => within(b).getByRole("strong").textContent)).toEqual(["Đã gửi", "Quầy duyệt", "Đang ra món", "Đủ món"]);
  expect(dangO()).toBe(1);
  expect(within(k).getByText("Đang chờ quầy duyệt lượt vừa gửi")).toBeTruthy();
  expect(cacLuot()[0].textContent).toContain("Chờ quầy duyệt");
  expect(k.textContent).toContain("Tiền hiện sau khi quầy duyệt.");
  expect(k.textContent).not.toContain("0đ");
});

it("A1/A2 đang ra: số lượt trước kèm Chỉ để tham khảo, tiền của backend, mỗi lượt một dòng mới ở trên với Đã ra x/y cái", async () => {
  mo(phien([L1_DANG, L2_CHO], { orders_ahead: 3 }));
  const k = await khoi();
  expect(dangO()).toBe(2);
  expect(buoc().map((b) => b.textContent)).toEqual(expect.arrayContaining([expect.stringContaining("2 lượt"), expect.stringContaining("1 chờ"), expect.stringContaining("5/10")]));
  expect(within(k).getByText("Còn 3 lượt gọi trước bạn đang chờ món")).toBeTruthy();
  expect(k.textContent).toContain("Chỉ để tham khảo — quán phục vụ theo ai tới trước ăn trước, đôi khi ưu tiên khách vội.");
  const [moi, cu] = cacLuot();
  expect(moi.textContent).toContain("Lượt 2, 07:31");
  expect(moi.textContent).toContain("Chờ quầy duyệt");
  expect(moi.textContent).toContain("Giò bán rời ×1");
  expect(cu.textContent).toContain("Lượt 1, 07:12");
  expect(cu.textContent).toContain("Đã ra 5/10 cái");
  expect(cu.textContent).toContain("Bánh cuốn ×8, Trứng chín ×2");
  expect(within(within(k).getByText("Tạm tính cả bữa").parentElement!).getByText("72.000đ")).toBeTruthy();
  expect(k.textContent).toContain("Chưa gồm lượt đang chờ quầy duyệt.");
  expect(within(k).getByRole("link", { name: "Gọi thêm" }).getAttribute("href")).toBe("#thuc-don");
});

it("A2: bánh ra hết mà còn canh thì nói còn mấy bát canh; orders_ahead 0 và null", async () => {
  mo(phien([luot(1, "00:12", "kitchen_done", [thu("Bánh cuốn", 4, 4), thu("Canh bánh cuốn", 2, 0)])], { orders_ahead: 0 }),
    phien([luot(1, "00:12", "in_kitchen", [thu("Bánh cuốn", 4, 0)])]));
  await khoi();
  expect(cacLuot()[0].textContent).toContain("Còn 2 bát canh");
  expect(screen.getByText("Không còn lượt nào gọi trước bạn")).toBeTruthy();
  await docLai();
  await waitFor(() => expect(cacLuot()[0].textContent).toContain("Bếp đang làm"));
  expect(screen.queryByText(/gọi trước bạn/)).toBeNull();
  expect(screen.queryByText(/Chỉ để tham khảo/)).toBeNull();
});

it("A2/A4 đủ món rồi gọi thêm: thanh quay về Quầy duyệt, duyệt xong sang Đang ra món", async () => {
  mo(phien([L1_XONG]), phien([L1_XONG, L2_CHO]), phien([L1_XONG, { ...L2_CHO, status: "in_kitchen" }]));
  const k = await khoi();
  expect(within(k).getByText("Bàn bạn đã nhận đủ món")).toBeTruthy();
  expect(buoc().every((b) => b.getAttribute("data-trang-thai") === "xong")).toBe(true);
  expect(cacLuot()[0].textContent).toContain("Đủ món");
  await docLai();
  await waitFor(() => expect(dangO()).toBe(1));
  await docLai();
  await waitFor(() => expect(dangO()).toBe(2));
});

it("A2: ngăn chi tiết gắn cùng một nhãn cho lượt như khối Bữa này", async () => {
  mo(phien([L1_DANG]));
  const k = await khoi();
  fireEvent.click(within(k).getByRole("button", { name: /Bàn 4 đã gọi/ }));
  expect(within(screen.getByRole("dialog", { name: "Bàn 4 đã gọi" })).getByText("Đã ra 5/10 cái")).toBeTruthy();
});

it("A3: không có nút bỏ món, đổi bàn, tính tiền; có dòng nhắc gọi nhân viên", async () => {
  mo(phien([L1_DANG]));
  const k = await khoi();
  expect(k.textContent).toContain("Muốn bỏ món, đổi bàn hay tính tiền, bạn gọi nhân viên.");
  for (const nut of within(k).getAllByRole("button")) expect(nut.textContent).not.toMatch(/bỏ|huỷ|đổi bàn|tính tiền/i);
});

it("A4 bị từ chối một lượt: nêu đúng lượt đã thấy đang chờ rồi biến mất, không tính tiền", async () => {
  mo(phien([L1_DANG, L2_CHO]), phien([L1_DANG]));
  await khoi();
  await docLai();
  expect(await screen.findByText("Quầy không nhận lượt gửi lúc 07:31: Giò bán rời ×1. Lượt ấy không tính tiền.")).toBeTruthy();
  expect(cacLuot()).toHaveLength(1);
});

it("A4: lượt được duyệt không bị coi là từ chối; phiên mới của bàn không mang theo lời báo cũ", async () => {
  mo(phien([L2_CHO]), phien([{ ...L2_CHO, status: "in_kitchen" }]), phien([L1_DANG], { rating_ref: "b".repeat(32) }));
  await khoi();
  await docLai();
  await waitFor(() => expect(dangO()).toBe(2));
  await docLai();
  await waitFor(() => expect(cacLuot()[0].textContent).toContain("07:12"));
  expect(screen.queryByText(/không nhận lượt/)).toBeNull();
});

it("A4 bị từ chối cả bàn: còn phiên mà không còn lượt — kể cả khi vừa mở trang", async () => {
  mo(phien([], { lines_total_vnd: 0 }));
  const k = await khoi();
  expect(k.textContent).toContain("Quầy không nhận lượt gọi của bàn.");
  expect(k.textContent).toContain("Bạn hỏi nhân viên, hoặc chọn món khác ở dưới. Chưa tính tiền gì.");
  expect(screen.queryByRole("list", { name: "Món của bạn đang ở đâu" })).toBeNull();
});

it("A4 đã thanh toán: phiên đóng sau khi đã thấy bữa — báo đã đóng, không bịa số tiền đã trả", async () => {
  mo(phien([L1_XONG]), null);
  await khoi();
  await docLai();
  const k = await khoi();
  await waitFor(() => expect(k.textContent).toContain("Quầy đã đóng bữa này. Cảm ơn bạn đã ăn ở quán."));
  expect(k.textContent).not.toMatch(/\d[\d.]*đ/);
  expect(screen.queryByRole("list", { name: "Món của bạn đang ở đâu" })).toBeNull();
});

it("A4 mất mạng: giữ bản cũ kèm mốc đọc và nút Đọc lại", async () => {
  mo(phien([L1_DANG]), "loi");
  await khoi();
  await docLai();
  const bao = await screen.findByText("Chưa đọc lại được — đang hiện bản đọc lúc 07:41, có thể đã cũ.");
  expect(within(bao.parentElement!).getByRole("button", { name: "Đọc lại" })).toBeTruthy();
  expect(cacLuot()).toHaveLength(1);
});

it("A4 máy mất mạng (đọc lại bị hoãn) cũng báo", async () => {
  mo(phien([L1_DANG]));
  await khoi();
  await act(async () => { onlineManager.setOnline(false); });
  await docLai();
  expect(await screen.findByText(/đang hiện bản đọc lúc 07:41/)).toBeTruthy();
});

it("lần đọc đầu lỗi thì nói chưa đọc được; mã đã thay thì mời quét lại", async () => {
  mo("loi");
  expect(await screen.findByText("Chưa đọc được món bàn đã gọi.")).toBeTruthy();
  cleanup();
  mo("ma-cu");
  expect(await screen.findByText("Bạn vui lòng quét lại mã trên bàn.")).toBeTruthy();
});
