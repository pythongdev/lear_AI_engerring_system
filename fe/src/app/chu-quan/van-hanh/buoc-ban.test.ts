import { describe, expect, it } from "vitest";
import { banGanXong, chiaBoQuen, demBan, doiQuan, lucMoi, moTuTruoc, mucBan, mucBao } from "../_components/buoc-ban";
import { cauChuaCong } from "../_components/dem-ban";
import type { BangVanHanh, BanQuan, HangChoChuQuan } from "../_components/du-lieu-van-hanh";

type Phien = BangVanHanh["sessions"][number];
const NGAY = "2026-12-28", LUC = "2026-12-28T04:01:00Z", truoc = (giay: number) => new Date(Date.parse(LUC) - giay * 1000).toISOString();
const phien = (id: number, group: Phien["service_group"], thieu: number, extra: Partial<Phien> = {}): Phien => ({
  table_session_id: id, session_status: group === "serving" ? "serving" : "open", service_group: group, tables: [{ dining_table_id: id, label: String(id) }],
  order_total_vnd: 0, served_amount_vnd: 0, lines: [], lines_total_vnd: 0, first_ordered_at: group === "no_order" ? null : truoc(600), rounds: [], opened_at: "2025-02-03T00:00:00Z", arrived_at: null, unserved_since: null, awaiting_payment_since: null,
  items: group === "no_order" ? [] : [{ menu_component_id: 1, component_name: "Giò", filling_option_ids: [], options: [], extra_filling: false, ordered: 5, served: 5 - thieu, missing: thieu }], ...extra });
const don = (id: number, ban: number | null, giay: number): HangChoChuQuan["orders"][number] => ({ sales_order_id: id, channel_code: "qr_table", dining_table_id: ban,
  created_at: truoc(giay), customer_phone: null, customer_needed_at: null, total_vnd: 0, lines: [], items: [] });
const ban = (id: number) => ({ dining_table_id: id, label: String(id), state: "needs_cleaning" }) as BanQuan;
const buoc = (p: Phien, ds: HangChoChuQuan["orders"] = []) => mucBan([p], [], ds, NGAY)[0].buoc;

describe("VDB-02 A2: từng cạnh của năm bước", () => {
  it("gọi món → duyệt đơn → ra món → thu tiền → dọn bàn", () => {
    expect(buoc(phien(1, "no_order", 0))).toBe(0);
    expect(buoc(phien(1, "no_order", 0), [don(9, 1, 60)])).toBe(1);
    expect(buoc(phien(1, "waiting", 5))).toBe(2);
    expect(buoc(phien(1, "serving", 2))).toBe(2);
    expect(buoc(phien(1, "serving", 0))).toBe(3);
    expect(buoc(phien(1, "serving", 0, { session_status: "awaiting_payment" }))).toBe(3);
    expect(mucBan([], [ban(4)], [], NGAY)[0].buoc).toBe(4);
  });
  it("đang ăn, đang ra món hay chờ trả tiền mà gọi thêm thì về Duyệt đơn; đơn của bàn khác và đơn web không kéo theo", () => {
    for (const p of [phien(1, "waiting", 5), phien(1, "serving", 2), phien(1, "serving", 0), phien(1, "serving", 0, { session_status: "awaiting_payment" })]) {
      expect(buoc(p, [don(9, 1, 60)])).toBe(1);
      expect(buoc(p, [don(9, 2, 60), don(10, null, 60)])).toBeGreaterThan(1);
    }
  });
  it("A1: bàn ghép là một thẻ hai bàn; năm nhóm cộng lại bằng số bàn", () => {
    const ghep = phien(7, "serving", 0, { tables: [{ dining_table_id: 7, label: "7" }, { dining_table_id: 8, label: "8" }] });
    const ds = mucBan([ghep, phien(1, "no_order", 0), phien(2, "waiting", 5)], [ban(4)], [don(9, 8, 60)], NGAY);
    expect(ds.map((m) => [m.nhan, m.buoc])).toEqual([["Bàn 01", 0], ["Bàn 07 + 08", 1], ["Bàn 02", 2], ["Bàn 04", 4]]);
    expect([0, 1, 2, 3, 4].map((b) => demBan(ds.filter((m) => m.buoc === b)))).toEqual([1, 2, 1, 0, 1]);
    expect(demBan(ds)).toBe(5);
  });
});
describe("VDB-02 A5: báo vàng quá 7 phút, đỏ quá 15 phút", () => {
  const bao = (giay: number) => mucBao(mucBan([phien(1, "waiting", 5, { first_ordered_at: truoc(giay) })], [], [], NGAY)[0], LUC);
  it("đúng 7 phút chưa báo, đúng 15 phút còn vàng", () => {
    expect([420, 421, 900, 901].map(bao)).toEqual([null, "vang", "vang", "do"]);
  });
  it("khách đang ăn không báo; mốc không có trong dữ liệu thì không đoán; lượt chờ duyệt lâu nhất quyết mức", () => {
    const m = (p: Phien, ds: HangChoChuQuan["orders"] = []) => mucBan([p], [], ds, NGAY)[0];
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
    const ds = mucBan([phien(1, "serving", 0), phien(2, "serving", 0, { session_status: "awaiting_payment" }), phien(3, "serving", 3), phien(5, "no_order", 0)], [ban(4)], [don(9, 5, 60)], NGAY);
    expect(ds.filter(doiQuan).map((m) => m.nhan)).toEqual(["Bàn 05", "Bàn 02", "Bàn 04"]);
    expect(banGanXong(ds).map((m) => m.nhan)).toEqual(["Bàn 04", "Bàn 02", "Bàn 01"]);
  });
  it("trong nhóm bàn chờ lâu hơn đứng trên, bằng nhau thì theo mã bàn", () => {
    const p = (id: number, giay: number) => phien(id, "waiting", 5, { first_ordered_at: truoc(giay) });
    expect(mucBan([p(1, 60), p(2, 900), p(4, 300), p(3, 300)], [], [], NGAY).map((m) => m.nhan)).toEqual(["Bàn 02", "Bàn 03", "Bàn 04", "Bàn 01"]);
  });
});
describe("VDB-04 A1, A3: bàn mở từ trước ngày bán", () => {
  const cu = "2026-12-15T06:11:00Z", hom = (moc: string | null) => phien(1, "serving", 2, { first_ordered_at: moc });
  it("so ngày lịch Việt Nam, không so 24 giờ: 23:59 hôm trước là cũ, 00:00 hôm nay là mới", () => {
    expect(moTuTruoc(hom("2026-12-27T16:59:00Z"), NGAY)).toBe("2026-12-27T16:59:00Z");
    expect(moTuTruoc(hom("2026-12-27T17:00:00Z"), NGAY)).toBeNull();
  });
  it("chưa có đơn duyệt thì xét đơn chờ sớm nhất của chính bàn; có đơn duyệt hôm nay thì đơn chờ cũ không kéo bàn thành cũ; không mốc nào thì không đoán", () => {
    const p = phien(1, "no_order", 0), d = (id: number, ban: number, created_at: string) => ({ ...don(id, ban, 0), created_at });
    expect(moTuTruoc(p, NGAY, [d(9, 1, LUC), d(8, 1, cu)])).toBe(cu);
    expect(moTuTruoc(p, NGAY, [d(8, 2, cu)])).toBeNull();
    expect(moTuTruoc(hom(LUC), NGAY, [d(8, 1, cu)])).toBeNull();
    expect(moTuTruoc(p, NGAY)).toBeNull();
  });
  it("đứng cuối nhóm dù chờ lâu nhất, luôn báo đỏ, không vào phần của hôm nay", () => {
    const ds = [phien(3, "serving", 2, { first_ordered_at: cu }), phien(5, "serving", 1), phien(6, "waiting", 5)];
    const muc = mucBan(ds, [], [], NGAY);
    expect(muc.at(-1)!.nhan).toBe("Bàn 03"); expect(muc.at(-1)!.cu).toBe(cu); expect(mucBao(muc.at(-1)!, LUC)).toBe("do");
    const { nay, cu: boQuen } = chiaBoQuen({ sale_date: NGAY, sessions: ds });
    expect(nay.map((p) => p.table_session_id)).toEqual([5, 6]); expect(boQuen.map((x) => x.phien.table_session_id)).toEqual([3]);
  });
  it("câu Chưa cộng: đủ món thì không có câu; chỉ còn món phụ thì nêu món ấy", () => {
    expect(cauChuaCong({ phien: phien(3, "serving", 0), moc: cu })).toBeNull();
    expect(cauChuaCong({ phien: phien(3, "serving", 2), moc: cu })).toBe("Chưa cộng 2 cái của Bàn 03, mở từ 15/12");
    const canh = phien(3, "serving", 2); canh.items[0].component_name = "Canh";
    expect(cauChuaCong({ phien: canh, moc: cu })).toBe("Chưa cộng 2 canh của Bàn 03, mở từ 15/12");
  });
});
