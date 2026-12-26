// TKY-07: khối *Nguyên liệu* của kỳ.
import { cleanup, fireEvent, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { dauKy, dongCuaDs, MOC, moKy, vungKhoi } from "./khoi-ky.test-utils";

type K = components["schemas"];
type NL = K["OwnerPeriodSupplies"];
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams("ky=tuan") }));
afterEach(cleanup);

const thu = (supply_item_id: number, name: string, p: Partial<K["OwnerPeriodSupply"]>): K["OwnerPeriodSupply"] => ({ supply_item_id, name, purchase_unit: "kg", used_quantity: "10.5", cost_vnd: 222_500, cost_percent: 60, estimated_days: 0,
  missing_price_days: 0, missing_usage_days: 0, purchased_quantity: "12", purchased_vnd: 240_000, difference_quantity: "1.5", ...p });
const mau = (p: Partial<NL> = {}): NL => ({ period: dauKy(), read_at: MOC, used_vnd: 370_000, revenue_percent: 36, previous_revenue_percent: 34, price_base_date: "2026-10-11", price_compared_items: 2, price_rise_cost_vnd: 22_500, unassigned_purchases_vnd: 7000,
  items: [thu(1, "Gạo", {}), thu(2, "Dầu", { cost_vnd: 147_500, cost_percent: 40, estimated_days: 2, purchased_quantity: "0", purchased_vnd: 0, used_quantity: "4", difference_quantity: "-4" }),
    thu(3, "Hành", { cost_vnd: null, cost_percent: null, missing_price_days: 4, difference_quantity: "0" }), thu(4, "Thịt", { used_quantity: null, cost_vnd: null, cost_percent: null, purchased_quantity: "0", purchased_vnd: 90_000, difference_quantity: null })],
  price_changes: [{ supply_item_id: 1, name: "Gạo", purchase_unit: "kg", previous_unit_price_vnd: 20_000, unit_price_vnd: 23_000, change_percent: 15, extra_cost_vnd: 22_500 },
    { supply_item_id: 2, name: "Dầu", purchase_unit: "lít", previous_unit_price_vnd: 50_000, unit_price_vnd: 45_000, change_percent: -10, extra_cost_vnd: -8000 }],
  no_price: ["Hành"], no_previous_price: ["Trứng"], ...p });
const mo = (p?: Partial<NL>) => moKy({ supplies: mau(p) });
const khoi = () => vungKhoi("Nguyên liệu");
const chu = (ds: (string | null)[]) => ds.map((s) => s!.replace(/\u00a0/g, " "));
async function moPhan(ten: string) {
  const k = await khoi(); fireEvent.click(k.getByRole("button", { name: "Hiện Nguyên liệu" }));
  fireEvent.click(await k.findByRole("button", { name: `Hiện ${ten}` }));
  return within(await k.findByRole("region", { name: ten }));
}

describe("Nguyên liệu của kỳ", () => {
  it("đọc đúng cửa; khối ẩn nói tiền dùng và phần tiền bán; chưa tính được thì không ra 0", async () => {
    const goi = mo();
    expect(await (await khoi()).findByText(/^Hết .*, bằng 36% tiền bán, kỳ trước 34%$/)).toBeTruthy();
    expect(goi).toContain("/owner-periods/supplies?period=week&date=2026-10-16");
    cleanup(); mo({ used_vnd: null, revenue_percent: null });
    expect(await (await khoi()).findByText("Chưa tính được tiền nguyên liệu")).toBeTruthy();
  });
  it("A1: từng thứ có lượng và tiền, thiếu gì nói nấy; ba dạng cùng dòng", async () => {
    mo(); const p = await moPhan("Dùng nhiều tiền nhất"), ds = () => chu(dongCuaDs(p.getByRole("list")));
    expect(ds()).toEqual(["GạoDùng 10,5 kg222.500 đ", "DầuDùng 4 kg, 2 ngày lấy theo trung bình147.500 đ", "HànhDùng 10,5 kg, chưa có giá muaChưa có"]);
    fireEvent.click(p.getByRole("button", { name: "Danh sách" })); expect(ds()[0]).toBe("GạoDùng 10,5 kg222.500 đ60% nguyên liệu");
    fireEvent.click(p.getByRole("button", { name: "Gọn" })); expect(ds()).toEqual(["Gạo10,5 kg", "Dầu4 kg", "Hành10,5 kg"]);
    expect(p.getByText(/mua hàng chưa ghi là thứ nào/)).toBeTruthy();
  });
  it("A2: giá cũ, giá mới, tiền tốn thêm; thứ chưa có giá được nêu tên", async () => {
    mo(); const p = await moPhan("Giá mua thay đổi");
    expect(chu(dongCuaDs(p.getByRole("list")))).toEqual(["GạoTừ 20.000 đ lên 23.000 đ một kg+15%thêm 22.500 đ", "DầuTừ 50.000 đ xuống 45.000 đ một lít−10%bớt 8.000 đ"]);
    expect(p.getByText(/So với giá ngày 11\/10\. Lên giá làm kỳ này tốn thêm khoảng/).textContent).toContain("Chưa có giá mua: Hành. Chưa có giá ngày 11/10 để so: Trứng.");
    cleanup(); mo({ price_changes: [], price_compared_items: 0 });
    expect((await moPhan("Giá mua thay đổi")).getByText("Chưa thứ nào có đủ giá cũ và giá mới để so.")).toBeTruthy();
    cleanup(); mo({ price_changes: [] });
    expect((await moPhan("Giá mua thay đổi")).getByText("Những thứ có đủ hai giá đều mua bằng giá cũ.")).toBeTruthy();
  });
  it("A3: phần dư là còn trong kho hoặc đã hỏng, không gọi là hao hụt", async () => {
    mo(); const p = await moPhan("Mua so với dùng");
    expect(dongCuaDs(p.getByRole("list"))).toEqual(["GạoMua 12 kg, dùng 10,5 kgdư 1,5 kg", "DầuMua 0 kg, dùng 4 kglấy kho cũ 4 kg", "HànhMua 12 kg, dùng 10,5 kgmua bằng dùng", "ThịtMua chưa ghi lượng, dùng chưa ghichưa đủ số"]);
    expect(p.getByText(/^Phần dư còn trong kho, hoặc đã hỏng/)).toBeTruthy();
    expect((await khoi()).queryByText(/hao hụt/i)).toBeNull();
  });
});
