import { describe, expect, it } from "vitest";

import { batThang, KHONG_DOI, thuDoi, type HeSo } from "../_components/thu-doi-mot-thu";

// 10 ngày bán, 30 triệu tiền bán, 9 triệu nguyên liệu, 15 triệu khoản khác, 1.000 suất: một ngày bán 3 triệu, còn 2,1 triệu sau nguyên liệu, trừ 1,5 triệu.
const h: HeSo = { sale_days: 10, revenue_vnd: 30_000_000, supplies_vnd: 9_000_000, fixed_vnd: 15_000_000, portions: 1000, worker_day_vnd: 200_000, monthly_bills_vnd: 6_500_000, status: "final" };
const thu = (d: Partial<typeof KHONG_DOI>) => thuDoi(h, { ...KHONG_DOI, ...d }, 30);

describe("thử đổi một thứ, số tính tay", () => {
  it("không đổi gì thì là lãi và hoà vốn hiện nay", () => {
    expect(thu({})).toEqual({ lai: 18_000_000, hoaVon: 2_142_857 });
  });
  it.each([
    ["thêm 1.000 đ mỗi suất", { gia: 1 }, 21_000_000], ["bớt một phần mười số đơn, nguyên liệu bớt theo", { don: -10 }, 11_700_000], ["nguyên liệu đắt thêm một phần mười", { hang: 10 }, 15_300_000],
    ["thêm một người", { nguoi: 1 }, 12_000_000], ["thêm 3 triệu khoản trả theo tháng", { thang: 3 }, 15_000_000], ["đổi giá và số đơn cùng lúc", { gia: 1, don: -10 }, 14_400_000],
  ])("%s", (_, d, lai) => { expect(thu(d).lai).toBe(lai); });
  it("bán đúng mức hoà vốn thì lãi bằng 0", () => {
    const { hoaVon } = thu({}), n = h.sale_days;
    const vua = thuDoi({ ...h, revenue_vnd: hoaVon! * n, supplies_vnd: hoaVon! * n * 0.3 }, KHONG_DOI, 30);
    expect(Math.abs(vua.lai)).toBeLessThan(1000);
  });
  it("tiền bán không đủ tiền nguyên liệu thì không có mức hoà vốn", () => {
    expect(thuDoi({ ...h, supplies_vnd: 30_000_000 }, KHONG_DOI, 30).hoaVon).toBeNull();
  });
  it("chưa có tiền công thì không tính thêm; khoản tháng không bớt xuống dưới 0", () => {
    expect(thuDoi({ ...h, worker_day_vnd: null }, { ...KHONG_DOI, nguoi: 1 }, 30).lai).toBe(18_000_000);
    expect(batThang(h)).toBe(-6);
    expect(batThang({ ...h, monthly_bills_vnd: null })).toBe(-0);
  });
});
