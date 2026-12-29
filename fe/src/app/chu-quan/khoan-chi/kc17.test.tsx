import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useSyncExternalStore } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import Page from "./page";

const nav = vi.hoisted(() => ({ search: "", listeners: new Set<() => void>(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(useSyncExternalStore(
    (fn) => { nav.listeners.add(fn); return () => { nav.listeners.delete(fn); }; }, () => nav.search,
  )),
  useRouter: () => ({ replace: (url: string) => { nav.replace(url); nav.search = url.split("?")[1] ?? ""; nav.listeners.forEach((fn) => fn()); } }),
}));
afterEach(() => { cleanup(); nav.search = ""; nav.replace.mockReset(); });

type K = components["schemas"];
const category: K["ExpenseCategory"] = {
  expense_category_id: 3, name: "Nguyên liệu chính", paid_from_till: false, tracks_supply: true, billed_monthly: false, owner_wage: false, last_paid_date: null,
  items: [{ expense_item_id: 31, expense_category_id: 3, name: "Bột gạo", supply_item_id: 7, last_paid_date: null }],
};
const supply = (id: number, name: string, extra: Partial<K["SupplyItem"]> = {}): K["SupplyItem"] => ({
  supply_item_id: id, name, purchase_unit: "kg", purchased_total: "20", used_total: "7", balance: "13",
  usage_estimate: { status: "ready", usage_days: 2, used_in_window: "7", days_left: "3.7" },
  reminder_ratio: "0.2", latest_purchase_date: "2026-10-17", latest_purchase_measure: "20",
  reminder_status: "ready", check_reminder: false, target_days: 3, target_days_is_default: true, expense_item_id: 31, expense_category_id: 3, stopped_at: null, ...extra,
});
const supplies = [
  supply(7, "Bột gạo"),
  supply(70, "Đường", { expense_item_id: null, expense_category_id: null }),
  supply(71, "Ớt", { stopped_at: "2026-10-18T03:00:00Z" }),
];
const expenses: K["Expenses"] = { from: "2026-10-19", to: "2026-10-19", expenses: [], credit_total_vnd: 0, total_vnd: 0, day_totals: [], category_totals: [], item_totals: [] };

function mo(failFirst = false) {
  let reads = 0;
  let writes = 0;
  render(<ApiProvider fetch={async (req: Request) => {
    const path = new URL(req.url).pathname.replace(/^\/api/, "");
    let status = 200;
    let body: unknown;
    if (req.method !== "GET") { writes++; body = { supply_day_entry_id: 11 }; }
    else if (path === "/owner-overview") body = { sale_date: "2026-10-19" };
    else if (path === "/expense-categories") body = { expense_categories: [category] };
    else if (path === "/supply-items") {
      reads++;
      if (failFirst || reads > 1) { status = 500; body = { code: "internal" }; }
      else body = { supply_items: supplies };
    } else if (path === "/expenses") body = expenses;
    else { status = 404; body = { code: "invalid_request" }; }
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  }}><Page /></ApiProvider>);
  return { reads: () => reads, writes: () => writes };
}
const section = async () => (await screen.findByRole("heading", { level: 3, name: "Nguyên liệu chính" })).closest("article") as HTMLElement;
const table = async () => within(await section()).findByRole("table", { name: "Nguyên liệu trong Nguyên liệu chính" });
const cells = (t: HTMLElement) => within(within(t).getAllByRole("row")[1]).getAllByRole("cell").map((cell) => cell.textContent?.trim());

describe("KC-17 — bản đọc trước của sổ nguyên liệu", () => {
  it("giữ số, chi tiết và hai nhóm cấp trang khi lần đọc lại lỗi", async () => {
    const calls = mo();
    const t = await table();
    await waitFor(() => expect(cells(t)).toEqual(["Bột gạo", "Khoảng 3,7 ngày", "13 kg"]));
    expect(screen.getByRole("heading", { name: "Nguyên liệu chưa xếp mục" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Nguyên liệu đã ngừng dùng" })).toBeTruthy();

    fireEvent.click(within(t).getByRole("button", { name: "Bột gạo" }));
    const detail = document.getElementById(within(t).getByRole("button", { name: "Bột gạo" }).getAttribute("aria-controls")!)!;
    fireEvent.click(within(detail).getByRole("button", { name: "Ghi lượng" }));
    const form = await screen.findByRole("form", { name: "Ghi lượng Bột gạo" });
    fireEvent.change(within(form).getByLabelText("Ngày"), { target: { value: "2026-10-19" } });
    fireEvent.change(within(form).getByLabelText("Loại"), { target: { value: "used" } });
    fireEvent.change(within(form).getByLabelText("Con số"), { target: { value: "2.5" } });
    fireEvent.submit(form);

    await waitFor(() => expect(calls.writes()).toBe(1));
    await waitFor(() => expect(calls.reads()).toBeGreaterThan(1));
    const alert = await within(await section()).findByText(/^Chưa đọc được sổ nguyên liệu/);
    expect(alert.textContent).toMatch(/^Chưa đọc được sổ nguyên liệu\. Đang hiện bản đọc trước, lúc .+\.$/);
    expect(cells(t)).toEqual(["Bột gạo", "Khoảng 3,7 ngày", "13 kg"]);
    expect(within(detail).getAllByText("20 kg").length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: "Nguyên liệu chưa xếp mục" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Nguyên liệu đã ngừng dùng" })).toBeTruthy();
  });

  it("lỗi ngay lần đọc đầu giữ gạch và câu KC-11", async () => {
    mo(true);
    const t = await table();
    expect((await within(await section()).findByText(/^Chưa đọc được sổ nguyên liệu/)).textContent).toBe("Chưa đọc được sổ nguyên liệu. Hãy thử đọc lại.");
    expect(cells(t)).toEqual(["Bột gạo", "—", "—"]);
  });
});
