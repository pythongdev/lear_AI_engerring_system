import { describe, expect, it } from "vitest";
import { chiaNhan } from "./bo-soan-mon";

type Combo = Parameters<typeof chiaNhan>[0];
const combo = (thit: string) => ({
  menu_combo_id: 1, items: [{ menu_item_id: 1, quantity: 2, option_groups: [{ option_group_id: 1, option_group_name: "Nhân", prerequisite_option_ids: [], options: [
    { menu_option_id: 11, option_name: thit, is_default: true, hidden: false, surcharge_vnd: 0 },
    { menu_option_id: 12, option_name: "Mộc nhĩ", is_default: false, hidden: false, surcharge_vnd: 0 },
    { menu_option_id: 13, option_name: "Chay", is_default: false, hidden: false, surcharge_vnd: 0 }] }] }],
}) as unknown as Combo;

describe("chiaNhan", () => {
  it("nửa thịt nửa mộc nhĩ chia đôi số suất", () => {
    expect(chiaNhan(combo("Thịt"), [11], true).map((p) => p.option_ids)).toEqual([[11], [12]]);
  });
  it("SMN-18: nhân Thịt vừa đổi tên thì theo lựa chọn khách đang thấy, không ra toàn mộc nhĩ", () => {
    expect(chiaNhan(combo("Thịt băm"), [11], true).map((p) => p.option_ids)).toEqual([[11], [11]]);
    expect(chiaNhan(combo("Thịt băm"), [13], true).map((p) => p.option_ids)).toEqual([[13], [13]]);
  });
});
