import { describe, expect, it } from "vitest";
import { cotVanHanh, demBanh, laBanh, tenThu, type ThuVanHanh } from "../_components/cot-van-hanh";
import { cauMoBan, choBaoLau } from "../_components/gio-cho";

const thu = (component_name: string, ordered: number, served: number, nhan?: string): ThuVanHanh => ({
  menu_component_id: 1, component_name, filling_option_ids: [], options: nhan ? [{ option_group_name: "Nhân", option_name: nhan }] : [],
  extra_filling: false, ordered, served, missing: ordered - served });

describe("VDB-01 A1: nhân Mộc nhĩ", () => {
  it("vào ô Mộc nhĩ như Thịt + mộc nhĩ; nhân lạ hiện tên ở Khác", () => {
    expect(cotVanHanh(thu("Bánh cuốn", 1, 0, "Mộc nhĩ")).cot).toBe("Mộc nhĩ");
    expect(cotVanHanh(thu("Bánh cuốn", 1, 0, "Thịt + mộc nhĩ")).cot).toBe("Mộc nhĩ");
    expect(cotVanHanh(thu("Bánh cuốn", 1, 0, "Tôm"))).toEqual({ cot: "Khác", dong: "Bánh cuốn Tôm" });
    expect(tenThu(thu("Bánh cuốn", 1, 0, "Tôm"))).toBe("Bánh cuốn Tôm");
    expect(cotVanHanh(thu("Bánh cuốn", 1, 0)).dong).toBe("Bánh cuốn");
  });
});
describe("SMN-19: món mới có nhận nhân", () => {
  it("hai nhân của cùng một món ra hai tên khác nhau; món không nhận nhân giữ tên", () => {
    const nhieu = { ...thu("Bánh chưng rán", 1, 0, "Thịt"), extra_filling: true };
    expect([thu("Bánh chưng rán", 1, 0, "Chay"), thu("Bánh chưng rán", 1, 0, "Mộc nhĩ"), nhieu, thu("Giò", 1, 0)].map(tenThu))
      .toEqual(["Bánh chưng rán Chay", "Bánh chưng rán Mộc nhĩ", "Bánh chưng rán Thịt nhiều", "Giò"]);
  });
});
describe("VDB-01 A2: đếm riêng bánh, trứng, giò", () => {
  it("Bàn 03 trong ảnh ra 22/76, không lẫn canh và nước chấm; bánh nhân lạ vẫn được đếm", () => {
    const ban03 = [thu("Bánh cuốn", 40, 14, "Thịt"), thu("Bánh cuốn", 12, 0, "Mộc nhĩ"), thu("Trứng chín", 14, 4), thu("Giò", 10, 4),
      thu("Canh bánh cuốn", 11, 0), thu("nước chấm", 11, 0)];
    expect([demBanh(ban03, "served"), demBanh(ban03, "ordered"), demBanh(ban03, "missing")]).toEqual([22, 76, 54]);
    expect(laBanh(thu("Bánh cuốn", 1, 0, "Tôm"))).toBe(true);
  });
});
describe("VDB-01 A3: giờ đọc được", () => {
  const doc = "2026-12-28T04:01:00Z"; // 11:01 giờ Việt Nam
  it("dưới 60 phút ghi phút, trong ngày ghi giờ, khác ngày ghi ngày mở", () => {
    expect(cauMoBan("2026-12-28T03:49:00Z", doc)).toBe("Gọi lúc 10:49 · 12 phút trước");
    expect(choBaoLau("2026-12-28T03:02:00Z", doc)).toBe("59 phút");
    expect(choBaoLau("2026-12-28T03:01:00Z", doc)).toBe("1 giờ");
    expect(cauMoBan("2026-12-28T00:41:00Z", doc)).toBe("Gọi lúc 07:41 · 3 giờ 20 phút trước");
    expect(cauMoBan("2026-12-14T23:11:00Z", doc)).toBe("Mở 15/12 lúc 06:11, 13 ngày trước");
  });
  it("ranh giới là 00:00 giờ Việt Nam, không phải 00:00 UTC", () => {
    expect(cauMoBan("2026-12-27T17:00:00Z", doc)).toBe("Gọi lúc 00:00 · 11 giờ 1 phút trước");
    expect(cauMoBan("2026-12-27T16:59:00Z", doc)).toBe("Mở 27/12 lúc 23:59, 1 ngày trước");
    expect(choBaoLau("2026-12-27T16:50:00Z", "2026-12-27T17:10:00Z")).toBe("20 phút");
  });
});
