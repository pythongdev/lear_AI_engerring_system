// T-595 — lỗi thấy khi đi thử ở màn quét mã (docs/product/test-senerio/): sao không sáng, tiền món chưa ra, món hết bán không gọi tên.
import { readFileSync } from "node:fs";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { ApiProvider } from "@/lib/api/provider";

import { BanDaGoi } from "./_components/ban-da-goi";
import { loiKhach } from "./_components/loi-khach";

afterEach(cleanup);

it("KTQ-7: thuc-don-khach.css còn kiểu cho sao đã chấm, tô kín theo data-sang", () => {
  const css = readFileSync("src/app/ban/_components/thuc-don-khach.css", "utf8");
  expect(css).toContain(".cham-bua-an__sao button[data-sang] svg { fill: currentColor; }");
  expect(css).toMatch(/\.cham-bua-an__sao button \{[^}]*height: 44px/);
});

const mon = { menu_component_id: 1, component_name: "Bánh cuốn", filling_option_ids: [], extra_filling: false, options: [], ordered: 2, served: 1, missing: 1 };
const luot = (status: string) => ({ round_no: 1, created_at: "2026-12-30T00:12:00Z", status, items: [mon], total_vnd: 18000,
  lines: [{ menu_item_id: 1, item_name: "Bánh cuốn", quantity: 2, unit_price_vnd: 9000, line_total_vnd: 18000, components: [], options: [] }] });
async function moBuaNay(status: string, served_amount_vnd: number, lines_total_vnd = 18000) {
  const session = { tables: ["4"], rating_ref: "a".repeat(32), orders_ahead: null, lines: [], pending_lines: [], items: [mon], rounds: [luot(status)], served_amount_vnd, lines_total_vnd };
  render(<ApiProvider fetch={async () => Response.json({ table_label: "4", read_at: "2026-12-30T00:41:00Z", session })}><BanDaGoi ma="ma-4" nhanBan="Bàn 4" /></ApiProvider>);
  return within(await screen.findByRole("region", { name: "Bữa này" }));
}
it("QUAY-4: còn món chưa ra thì nói cả số quầy sẽ thu, bằng served_amount_vnd", async () => {
  const k = await moBuaNay("in_kitchen", 9000);
  expect(within(k.getByText("Tạm tính cả bữa").parentElement!).getByText("18.000đ")).toBeTruthy();
  expect(k.getByText(/Quán chỉ thu tiền món đã ra/).textContent).toBe("Quán chỉ thu tiền món đã ra, hiện là 9.000đ.");
});
it("QUAY-4: ra hết thì hai số bằng nhau, chưa duyệt thì chưa nói tiền; cả hai không có câu ấy", async () => {
  expect((await moBuaNay("kitchen_done", 18000)).queryByText(/Quán chỉ thu tiền món đã ra/)).toBeNull();
  cleanup();
  expect((await moBuaNay("awaiting_counter", 0, 0)).queryByText(/Quán chỉ thu tiền món đã ra/)).toBeNull();
});

const tuChoi = (code: string, field?: string) => ({ kind: "rejected", status: 409, code, field } as unknown as Parameters<typeof loiKhach>[0]);
const GIO = ["Canh bánh cuốn", "Suất giò"];
it.each([
  ["menu_item_discontinued", "lines[1].portions[0].menu_item_id", "Suất giò đã hết bán. Bạn bỏ món này khỏi giỏ rồi gửi lại."],
  ["menu_combo_hidden", "lines[1].menu_combo_id", "Suất giò đã hết bán. Bạn bỏ món này khỏi giỏ rồi gửi lại."],
  ["menu_option_hidden", "lines[0].option_ids", "Lựa chọn của Canh bánh cuốn không còn. Bạn bỏ món này rồi chọn lại."],
  ["menu_item_discontinued", undefined, "Có món đã hết bán. Bạn kiểm tra lại giỏ rồi gửi lại."],
])("CHU-2: %s ở %s gọi đúng tên món trong giỏ", (code, field, cau) => {
  expect(loiKhach(tuChoi(code, field), GIO)).toBe(cau);
});
