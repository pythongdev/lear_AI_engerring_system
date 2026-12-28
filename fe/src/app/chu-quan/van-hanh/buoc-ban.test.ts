import { describe, expect, it } from "vitest";
import { banGanXong, demBan, doiQuan, lucMoi, mucBan, mucBao } from "../_components/buoc-ban";
import type { BangVanHanh, BanQuan, HangChoChuQuan } from "../_components/du-lieu-van-hanh";

type Phien = BangVanHanh["sessions"][number];
const LUC = "2026-12-28T04:01:00Z", truoc = (giay: number) => new Date(Date.parse(LUC) - giay * 1000).toISOString();
const phien = (id: number, group: Phien["service_group"], thieu: number, extra: Partial<Phien> = {}): Phien => ({
  table_session_id: id, session_status: group === "serving" ? "serving" : "open", service_group: group, tables: [{ dining_table_id: id, label: String(id) }],
  order_total_vnd: 0, served_amount_vnd: 0, lines: [], lines_total_vnd: 0, first_ordered_at: group === "no_order" ? null : truoc(600),
  items: group === "no_order" ? [] : [{ menu_component_id: 1, component_name: "Giò", filling_option_ids: [], options: [], extra_filling: false, ordered: 5, served: 5 - thieu, missing: thieu }], ...extra });
const don = (id: number, ban: number | null, giay: number): HangChoChuQuan["orders"][number] => ({ sales_order_id: id, channel_code: "qr_table", dining_table_id: ban,
  created_at: truoc(giay), customer_phone: null, customer_needed_at: null, total_vnd: 0, lines: [], items: [] });
const ban = (id: number) => ({ dining_table_id: id, label: String(id), state: "needs_cleaning" }) as BanQuan;
const buoc = (p: Phien, ds: HangChoChuQuan["orders"] = []) => mucBan([p], [], ds)[0].buoc;

describe("VDB-02 A2: từng cạnh của năm bước", () => {
  it("gọi món → duyệt đơn → ra món → thu tiền → dọn bàn", () => {
    expect(buoc(phien(1, "no_order", 0))).toBe(0);
    expect(buoc(phien(1, "no_order", 0), [don(9, 1, 60)])).toBe(1);
    expect(buoc(phien(1, "waiting", 5))).toBe(2);
    expect(buoc(phien(1, "serving", 2))).toBe(2);
    expect(buoc(phien(1, "serving", 0))).toBe(3);
    expect(buoc(phien(1, "serving", 0, { session_status: "awaiting_payment" }))).toBe(3);
    expect(mucBan([], [ban(4)], [])[0].buoc).toBe(4);
  });
  it("đang ăn, đang ra món hay chờ trả tiền mà gọi thêm thì về Duyệt đơn; đơn của bàn khác và đơn web không kéo theo", () => {
    for (const p of [phien(1, "waiting", 5), phien(1, "serving", 2), phien(1, "serving", 0), phien(1, "serving", 0, { session_status: "awaiting_payment" })]) {
      expect(buoc(p, [don(9, 1, 60)])).toBe(1);
      expect(buoc(p, [don(9, 2, 60), don(10, null, 60)])).toBeGreaterThan(1);
    }
  });
  it("A1: bàn ghép là một thẻ hai bàn; năm nhóm cộng lại bằng số bàn", () => {
    const ghep = phien(7, "serving", 0, { tables: [{ dining_table_id: 7, label: "7" }, { dining_table_id: 8, label: "8" }] });
    const ds = mucBan([ghep, phien(1, "no_order", 0), phien(2, "waiting", 5)], [ban(4)], [don(9, 8, 60)]);
    expect(ds.map((m) => [m.nhan, m.buoc])).toEqual([["Bàn 01", 0], ["Bàn 07 + 08", 1], ["Bàn 02", 2], ["Bàn 04", 4]]);
    expect([0, 1, 2, 3, 4].map((b) => demBan(ds.filter((m) => m.buoc === b)))).toEqual([1, 2, 1, 0, 1]);
    expect(demBan(ds)).toBe(5);
  });
});
describe("VDB-02 A5: báo vàng quá 7 phút, đỏ quá 15 phút", () => {
  const bao = (giay: number) => mucBao(mucBan([phien(1, "waiting", 5, { first_ordered_at: truoc(giay) })], [], [])[0], LUC);
  it("đúng 7 phút chưa báo, đúng 15 phút còn vàng", () => {
    expect([420, 421, 900, 901].map(bao)).toEqual([null, "vang", "vang", "do"]);
  });
  it("khách đang ăn không báo; mốc không có trong dữ liệu thì không đoán; lượt chờ duyệt lâu nhất quyết mức", () => {
    const m = (p: Phien, ds: HangChoChuQuan["orders"] = []) => mucBan([p], [], ds)[0];
    const lau = { first_ordered_at: truoc(6000) };
    expect(m(phien(1, "serving", 0, lau)).doiTu).toBeNull();
    expect(m(phien(1, "serving", 2, lau)).doiTu).toBeNull();
    expect(m(phien(1, "serving", 0, { ...lau, session_status: "awaiting_payment" })).doiTu).toBeNull();
    expect(mucBao(m(phien(1, "serving", 0, lau), [don(9, 1, 60), don(8, 1, 500)]), LUC)).toBe("vang");
  });
  it("read_at của hàng chờ mới hơn thì số phút chạy theo nó", () => {
    expect(lucMoi(truoc(600), LUC)).toBe(LUC); expect(lucMoi(LUC, truoc(600))).toBe(LUC); expect(lucMoi(LUC)).toBe(LUC);
  });
});
describe("VDB-02 A6, A7", () => {
  it("Đợi quán là đơn chờ duyệt, chờ trả tiền, chờ dọn; bàn gần xong nhất đứng trước", () => {
    const ds = mucBan([phien(1, "serving", 0), phien(2, "serving", 0, { session_status: "awaiting_payment" }), phien(3, "serving", 3), phien(5, "no_order", 0)], [ban(4)], [don(9, 5, 60)]);
    expect(ds.filter(doiQuan).map((m) => m.nhan)).toEqual(["Bàn 05", "Bàn 02", "Bàn 04"]);
    expect(banGanXong(ds).map((m) => m.nhan)).toEqual(["Bàn 04", "Bàn 02", "Bàn 01"]);
  });
  it("trong nhóm bàn chờ lâu hơn đứng trên, bằng nhau thì theo mã bàn", () => {
    const p = (id: number, giay: number) => phien(id, "waiting", 5, { first_ordered_at: truoc(giay) });
    expect(mucBan([p(1, 60), p(2, 900), p(4, 300), p(3, 300)], [], []).map((m) => m.nhan)).toEqual(["Bàn 02", "Bàn 03", "Bàn 04", "Bàn 01"]);
  });
});
