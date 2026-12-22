// T-524 (ADR-168 điểm 6 · 7, shop-facts §5.5 điểm 2 · 6) — nhân viên trạm ghi chú phiên bàn và đọc lại dòng mình.
// Claude, 2026-12-23. Viết trước code.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";

import { bangMau, menuMau } from "../quay/san-xuat/mau-san-xuat";
import Page from "./page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/tram",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(cleanup);

type TraLoi = { status: number; body?: unknown };
type Goi = { method: string; path: string; body: unknown };
const ban = { tables: [
  { dining_table_id: 3, label: "3", state: "in_session", table_session_id: 9, table_session_status: "serving" },
  { dining_table_id: 5, label: "5", state: "in_session", table_session_id: 12, table_session_status: "open" },
  { dining_table_id: 6, label: "6", state: "in_session", table_session_id: 12, table_session_status: "open" },
  { dining_table_id: 7, label: "7", state: "empty" },
  { dining_table_id: 8, label: "8", state: "needs_cleaning" },
] };
const cuaToi = (notes: unknown[] = [{ table_session_note_id: 41, table_session_id: 9, tables: ["3"], body: "Khách xin thêm ớt", created_at: "2025-02-03T03:46:00Z" }]) =>
  ({ status: 200, body: { sale_date: "2025-02-03", read_at: "2025-02-03T03:50:00Z", notes } });
function mo({ ghi = (): TraLoi => ({ status: 201, body: {} }), mine = () => cuaToi() }: { ghi?: (g: Goi) => TraLoi; mine?: () => TraLoi } = {}) {
  const goi: Goi[] = [];
  const fetch = async (req: Request) => {
    const path = new URL(req.url).pathname.replace(/^\/api/, "");
    const raw = await req.text();
    const g = { method: req.method, path, body: raw ? JSON.parse(raw) : undefined };
    goi.push(g);
    let r: TraLoi = { status: 599, body: { code: "khong_co_trong_hop_dong" } };
    if (req.method === "POST") r = ghi(g);
    else if (path === "/production-board") r = { status: 200, body: bangMau };
    else if (path === "/dining-tables") r = { status: 200, body: ban };
    else if (path === "/menu") r = { status: 200, body: menuMau };
    else if (path === "/table-session-notes/mine") r = mine();
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  };
  render(<ApiProvider fetch={fetch}><Page /></ApiProvider>);
  return goi;
}
const khoi = async () => within(await screen.findByRole("region", { name: "Ghi chú của tôi hôm nay" }));
const posts = (g: Goi[]) => g.filter((x) => x.method === "POST");
const ngan = () => screen.findByRole("dialog", { name: "Ghi chú bàn" });

describe("màn trạm — ghi chú phiên bàn (T-524)", () => {
  it("A1: chọn bàn đang có phiên, gõ chữ, gửi đúng một POST …/notes; rồi đọc lại danh sách của tôi", async () => {
    const g = mo();
    const k = await khoi();
    const truoc = g.filter((x) => x.path === "/table-session-notes/mine").length;
    fireEvent.click(k.getByRole("button", { name: "Ghi chú bàn" }));
    const h = within(await ngan());
    const chon = h.getByRole("group", { name: "Chọn bàn" });
    await waitFor(() => expect(within(chon).getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["Bàn 03", "Bàn 05 + 06"]));
    const gui = h.getByRole("button", { name: "Gửi ghi chú" });
    fireEvent.change(h.getByLabelText("Ghi chú"), { target: { value: " Bàn này dị ứng tôm " } });
    expect((gui as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(within(chon).getByRole("button", { name: "Bàn 05 + 06" }));
    expect(within(chon).getByRole("button", { name: "Bàn 05 + 06" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(gui); fireEvent.click(gui);
    expect(await k.findByRole("status", { name: "Kết quả ghi chú" })).toHaveProperty("textContent", "Đã ghi chú cho Bàn 05 + 06.");
    expect(posts(g)).toEqual([{ method: "POST", path: "/table-sessions/12/notes", body: { body: "Bàn này dị ứng tôm" } }]);
    await waitFor(() => expect(g.filter((x) => x.path === "/table-session-notes/mine").length).toBeGreaterThan(truoc));
  });

  it("A1: danh sách chỉ đọc GET /table-session-notes/mine — bàn, giờ Việt Nam, chữ của mình", async () => {
    const g = mo();
    const k = await khoi();
    const li = await k.findAllByRole("listitem");
    expect(li.map((x) => x.textContent)).toEqual([expect.stringMatching(/Bàn 03 · 10:46.*Khách xin thêm ớt/)]);
    expect(g.some((x) => x.path === "/table-sessions/feedback")).toBe(false);
  });

  it("A1: rỗng có câu riêng; quá hạn báo tiếng Việt trong ngăn", async () => {
    mo({ mine: () => cuaToi([]), ghi: () => ({ status: 409, body: { code: "table_session_feedback_closed", message: "x" } }) });
    const k = await khoi();
    expect(await k.findByText("Hôm nay bạn chưa ghi chú bàn nào.")).toBeTruthy();
    fireEvent.click(k.getByRole("button", { name: "Ghi chú bàn" }));
    const h = within(await ngan());
    fireEvent.click(await h.findByRole("button", { name: "Bàn 03" }));
    fireEvent.change(h.getByLabelText("Ghi chú"), { target: { value: "x" } });
    fireEvent.click(h.getByRole("button", { name: "Gửi ghi chú" }));
    expect((await h.findByRole("alert")).textContent).toBe("Đã quá hạn ghi: ghi chú chỉ thêm được tới hết ngày bán của bữa ăn.");
  });

  it("A2: không chỗ nào hiện sao của khách hay ghi chú của người khác; không đọc cửa nhận xét của quầy", async () => {
    const g = mo();
    await (await khoi()).findAllByRole("listitem");
    expect(document.body.textContent).not.toMatch(/sao|★/);
    expect(g.filter((x) => x.method === "GET").map((x) => x.path).every((p) => ["/production-board", "/dining-tables", "/menu", "/table-session-notes/mine"].includes(p))).toBe(true);
  });

  it("bảng sản xuất vẫn không một nút; cả màn chỉ có nút Ghi chú bàn", async () => {
    mo();
    const cuon = await screen.findByRole("region", { name: "Trạm cuon" });
    expect(within(cuon).queryAllByRole("button")).toHaveLength(0);
    await khoi();
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["Ghi chú bàn"]);
  });
});
