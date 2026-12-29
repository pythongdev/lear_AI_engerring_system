// TKY-16 A1: ngăn *Đã nhập, đã dùng* của khối tuần, tháng cũ đã gỡ. Lượng nhập, lượng dùng của kỳ nay ở khối *Nguyên liệu* của Tổng kết; số còn, dùng được mấy
// ngày và lời nhắc kiểm tra là số của lúc này, ở khối *Nguyên liệu* của Quản lý hôm nay. Ca này giữ để không số nào rơi mất.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { TrangHomNay } from "./_components/hom-nay";
import { dauKy, moKy, MOC, vungKhoi } from "./tong-ket/khoi-ky.test-utils";
import { mo, tongKet } from "./tong-quan.test-utils";

type K = components["schemas"];
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams("ky=tuan&ngay=2026-10-16") }));
afterEach(cleanup);

it("nhập và dùng của kỳ ở Tổng kết", async () => {
  const bot = { supply_item_id: 1, name: "Bột gạo", purchase_unit: "kg", used_quantity: "12.5", cost_vnd: 1, cost_percent: 1, purchased_quantity: "20", purchased_vnd: 1, difference_quantity: "7.5", missing_price_days: 0, missing_usage_days: 0, estimated_days: 0 } as K["OwnerPeriodSupply"];
  moKy({ supplies: { period: dauKy(), used_vnd: 1, revenue_percent: 1, previous_revenue_percent: null, items: [bot], price_base_date: "2026-10-11", price_changes: [], price_compared_items: 0, price_rise_cost_vnd: 0, no_price: [], no_previous_price: [], unassigned_purchases_vnd: 0, read_at: MOC } satisfies K["OwnerPeriodSupplies"] });
  const k = await vungKhoi("Nguyên liệu");
  fireEvent.click(k.getByRole("button", { name: "Hiện Nguyên liệu" }));
  fireEvent.click(await k.findByRole("button", { name: "Hiện Mua so với dùng" }));
  expect(within(k.getByRole("list", { name: "Mua so với dùng" })).getByRole("listitem").textContent).toBe("Bột gạoMua 20 kg, dùng 12,5 kgdư 7,5 kg");
});

it("số còn, dùng được mấy ngày và lời nhắc kiểm tra ở Quản lý hôm nay", async () => {
  mo(<TrangHomNay />, { "/owner-period-summary": tongKet({ supply: [{ supply_item_id: 1, name: "Bột gạo", purchase_unit: "kg", purchased_in_period: "20", used_in_period: "12.5", balance: "7.5", check_reminder: true,
    usage_estimate: { status: "ready", usage_days: 7, used_in_window: "21", days_left: "2.5" }, target_days: 3, target_days_is_default: true, suggested_quantity: "1.5", unit_price_vnd: 30_000, estimated_cost_vnd: 45_001 }] }) });
  await waitFor(() => expect(document.getElementById("nl")!.textContent).toContain("Nên kiểm tra Bột gạo"));
  fireEvent.click(screen.getByRole("button", { name: "Hiện Mua thêm · 1 thứ" }));
  await waitFor(() => { const c = document.getElementById("nl-them")!.textContent!; expect(c).toContain("7,5 kg"); expect(c).toContain("2,5 ngày"); });
});
