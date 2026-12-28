// TQ-09: đọc kỳ qua URL, giữ bản đọc cũ khi lỗi, độc lập với phần Bàn đang ăn.
import { focusManager, onlineManager } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import Page from "./hom-nay/page";
import { bang, hang } from "./tong-quan.test-utils";

type TongKet = components["schemas"]["OwnerPeriodSummary"];
type TraLoi = { status: number; body?: unknown };
type GoiDen = { method: string; path: string; period: string | null };
const replace = vi.fn();
const push = vi.fn();
let thamSo = "";
const nguoiNghe = new Set<() => void>();

vi.mock("next/navigation", async () => {
  const { useSyncExternalStore } = await import("react");
  return {
    useRouter: () => ({ replace, push }),
    usePathname: () => "/chu-quan/hom-nay",
    useSearchParams: () => new URLSearchParams(useSyncExternalStore(
      (capNhat) => { nguoiNghe.add(capNhat); return () => { nguoiNghe.delete(capNhat); }; },
      () => thamSo,
    )),
  };
});

beforeEach(() => {
  thamSo = "";
  push.mockReset();
  replace.mockReset().mockImplementation((url: string) => {
    thamSo = new URL(url, "http://fe.test").search;
    nguoiNghe.forEach((capNhat) => capNhat());
  });
  focusManager.setFocused(undefined);
  onlineManager.setOnline(true);
});
afterEach(() => {
  cleanup();
  nguoiNghe.clear();
  focusManager.setFocused(undefined);
  onlineManager.setOnline(true);
  vi.useRealTimers();
});

const tongQuan: components["schemas"]["OwnerOverview"] = {
  sale_date: "2024-02-07", read_at: "2024-02-07T06:21:37Z",
  serving_guests: { status: "available", name: "Bàn đang phục vụ", quantity: 4 },
  served_portions: { status: "available", read_at: "2024-02-07T06:21:37Z", rows: [] },
  missing_portions: { status: "available", read_at: "2024-02-07T06:21:37Z", rows: [] },
  sales_progress: { status: "unavailable", name: "Tiến độ bán", reason: "daily_minimum_missing" },
  provisional_sales: { status: "available", name: "Tiền bán tạm tính", amount_vnd: 1234000 },
  workers_present: { status: "unavailable", name: "Người đang làm", reason: "workers_present_missing" },
  shortages: {
    supplies: { status: "available", items: [] },
    workers: { status: "unavailable", name: "Thiếu người", reason: "workers_present_missing" },
    menu_items: { status: "available", items: [] },
  },
};

function tongKet(p: Partial<TongKet> = {}): TongKet {
  const so: TongKet["current"] = {
    revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 0 },
    order_count: 0,
    by_channel: [
      { group_code: "table_session", total_vnd: 0 , order_count: 0}, { group_code: "delivery", total_vnd: 0 , order_count: 0},
      { group_code: "pickup", total_vnd: 0 , order_count: 0}, { group_code: "phone_preorder", total_vnd: 0 , order_count: 0},
    ],
    sold_components: [], best_sellers: { items: [], combos: [] }, staff: [], people: 0, work_days: 0,
    revenue_per_work_day_vnd: null, orders_per_person: null,
  };
  return {
    period: { code: "day", from: "2024-02-07", to: "2024-02-07", days: 1,
      previous_from: "2024-02-06", previous_to: "2024-02-06" },
    current: { ...so, order_count: 3 }, previous: so,
    unreconciled_dates: [], uncounted_dates: [], supply: [], proposals: [], purchase_total: { item_count: 0, total_vnd: 0, unpriced_count: 0, uncomputed_count: 0 }, staffing_days: [], ...p,
  };
}

// Tiêm fetch vào ApiProvider.
// Bản cục bộ giữ query và chờ lời hứa để kiểm tham số period/trạng thái tải;
// helper chung chỉ giữ pathname và chỉ nhận phản hồi đồng bộ.
function voiBackend(traLoiKy: (g: GoiDen) => TraLoi | Promise<TraLoi> = () => ({ status: 200, body: tongKet() }),
  traLoiLucNay: TraLoi = { status: 200, body: tongQuan }) {
  const goi: GoiDen[] = [];
  const fetch = async (req: Request) => {
    const url = new URL(req.url);
    const g = { method: req.method, path: url.pathname.replace(/^\/api/, ""), period: url.searchParams.get("period") };
    goi.push(g);
    const r = g.path === "/owner-overview" ? traLoiLucNay
      : g.path === "/owner-day-proposals" ? { status: 200, body: { sale_date: "2024-02-07", read_at: "2024-02-07T01:40:00Z", proposals: [] } }
      : g.path === "/owner-period-summary" ? await traLoiKy(g)
        : g.path === "/service-board" ? { status: 200, body: bang() }
          : g.path === "/counter/queue" ? { status: 200, body: hang() }
            : { status: 500, body: { code: "internal_error" } };
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  };
  render(<ApiProvider fetch={fetch}><Page /></ApiProvider>);
  // HNG-01: chưa đọc được ngày bán thì khối nào cũng ẩn; các ca ở đây xem phần kỳ và *Bàn đang ăn* nên mở tay ngay từ đầu.
  fireEvent.click(screen.getByRole("button", { name: "Hiện cả 6 khối" }));
  for (const ten of ["Bàn đang ăn", "Đã bán hôm nay"]) fireEvent.click(screen.getByRole("button", { name: `Hiện ${ten}` }));
  return goi;
}
// Lượt đọc của phần kỳ; các khối của ngày đọc cùng cửa với period=day.
const docKy = (goi: GoiDen[]) => goi.filter((g) => g.path === "/owner-period-summary" && g.period !== "day");
const vungKy = () => screen.getByRole("region", { name: "Tuần này, tháng này" });
function doiPhanHoi() {
  let tra!: (r: TraLoi) => void;
  const cho = new Promise<TraLoi>((resolve) => { tra = resolve; });
  return { cho, tra };
}

describe("TQ-09 — tổng kết theo kỳ trên Quản lý hôm nay", () => {
  it("T-416: hai nút chọn kỳ có vùng chạm ít nhất 44 px", () => {
    voiBackend();
    const boChon = screen.getByRole("group", { name: "Chọn kỳ tổng kết" });
    for (const nhan of ["Tuần này", "Tháng này"]) {
      expect(within(boChon).getByRole("button", { name: nhan }).classList.contains("min-h-11")).toBe(true);
    }
  });

  it.each([
    ["", "week", "Tuần này"], ["ky=tuan", "week", "Tuần này"], ["ky=thang", "month", "Tháng này"], ["ky=ngay", "week", "Tuần này"], ["ky=xyz", "week", "Tuần này"],
  ])("URL '%s' gọi period=%s và chọn nút %s", async (url, period, nhan) => {
    thamSo = url;
    const goi = voiBackend();
    await screen.findByText("Thứ Tư 07/02/2024 · so với 06/02/2024");
    expect(docKy(goi).map((g) => g.period)).toEqual([period]);
    expect(screen.getByRole("button", { name: nhan, pressed: true })).toBeTruthy();
    expect(within(vungKy()).queryByRole("alert")).toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });

  it("bấm Tháng này: replace /chu-quan/hom-nay?ky=thang không cuộn lên đầu, gọi period=month, aria-pressed theo URL", async () => {
    const goi = voiBackend();
    await screen.findByText(/07\/02\/2024 · so với/);
    fireEvent.click(screen.getByRole("button", { name: "Tháng này" }));
    expect(replace).toHaveBeenCalledExactlyOnceWith("/chu-quan/hom-nay?ky=thang", { scroll: false });
    expect(push).not.toHaveBeenCalled();
    await waitFor(() => expect(docKy(goi).map((g) => g.period)).toEqual(["week", "month"]));
    expect(screen.getByRole("button", { name: "Tháng này", pressed: true })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Tuần này", pressed: false })).toBeTruthy();
  });

  it("tiêu đề trong aria-live lấy from, to, days và kỳ trước nguyên từ backend, không từ đồng hồ máy", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2031-01-01T00:00:00Z"));
    thamSo = "ky=thang";
    voiBackend(() => ({ status: 200, body: tongKet({ period: {
      code: "month", from: "2024-03-01", to: "2024-03-31", days: 31,
      previous_from: "2024-02-01", previous_to: "2024-02-29",
    } }) }));
    const tieuDe = await screen.findByText("01/03/2024 – 31/03/2024 (31 ngày) · so với 01/02/2024 – 29/02/2024");
    expect(tieuDe.closest('[aria-live="polite"]')).toBeTruthy();
    expect(within(vungKy()).getByText(/so với 01\/02\/2024 – 29\/02\/2024/)).toBeTruthy();
    expect(vungKy().textContent).not.toMatch(/2031/);
  });

  it("lời hứa chưa giải: hiện status Đang đọc tổng kết kỳ, vẫn có Bàn đang ăn ở trước", async () => {
    const { cho, tra } = doiPhanHoi();
    voiBackend(() => cho);
    expect(within(vungKy()).getByRole("status").textContent).toBe("Đang đọc tổng kết kỳ…");
    const lucNay = screen.getByRole("region", { name: /bàn đang ăn/i });
    expect(await within(lucNay).findByText("Trong 7 bàn của quán")).toBeTruthy();
    expect(lucNay.compareDocumentPosition(vungKy()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("heading", { name: /bàn đang ăn/i, level: 3 })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Tuần này, tháng này", level: 2 })).toBeTruthy();
    await act(async () => tra({ status: 200, body: tongKet() }));
    await waitFor(() => expect(within(vungKy()).queryByRole("status")).toBeNull());
  });

  it("lỗi chưa có bản cũ: Alert, mã lỗi, Đọc lại gọi lại đúng kỳ rồi hết lỗi", async () => {
    let loi = true;
    const goi = voiBackend(() => loi ? { status: 500, body: { code: "internal_error" } } : { status: 200, body: tongKet() });
    const bao = await within(vungKy()).findByRole("alert");
    expect(bao.textContent).toContain("Không đọc được tổng kết kỳ.");
    expect(bao.textContent).toContain("Mã: internal_error");
    expect(within(vungKy()).queryByText(/ · so với /)).toBeNull();
    expect(docKy(goi)).toHaveLength(1);
    loi = false;
    fireEvent.click(within(bao).getByRole("button", { name: "Đọc lại" }));
    await screen.findByText(/07\/02\/2024 · so với/);
    expect(docKy(goi).map((g) => g.period)).toEqual(["week", "week"]);
    expect(within(vungKy()).queryByRole("alert")).toBeNull();
  });

  it("đọc lại lỗi có bản cũ: giữ tiêu đề kỳ, báo khoảng đang hiện, nút Đọc lại phục hồi", async () => {
    let loi = false;
    const goi = voiBackend(() => {
      if (loi) throw new TypeError("offline");
      return { status: 200, body: tongKet() };
    });
    await screen.findByText(/07\/02\/2024 · so với/);
    loi = true;
    act(() => { focusManager.setFocused(false); focusManager.setFocused(true); });
    const bao = await within(vungKy()).findByRole("alert");
    expect(bao.textContent).toContain("Đang hiện kỳ 07/02/2024 – 07/02/2024.");
    expect(within(vungKy()).getByText(/07\/02\/2024 · so với/)).toBeTruthy();
    expect(within(vungKy()).getByText(/so với 06\/02\/2024$/)).toBeTruthy();
    expect(docKy(goi)).toHaveLength(2);
    loi = false;
    fireEvent.click(within(bao).getByRole("button", { name: "Đọc lại" }));
    await waitFor(() => expect(within(vungKy()).queryByRole("alert")).toBeNull());
    expect(docKy(goi)).toHaveLength(3);
  });

  it("đang cập nhật có bản cũ: dòng status riêng và mạng về đọc lại kỳ", async () => {
    const { cho, tra } = doiPhanHoi();
    let docLai = false;
    const goi = voiBackend(() => docLai ? cho : { status: 200, body: tongKet() });
    await screen.findByText(/07\/02\/2024 · so với/);
    docLai = true;
    act(() => { onlineManager.setOnline(false); onlineManager.setOnline(true); });
    expect((await within(vungKy()).findByRole("status")).textContent).toBe("Đang cập nhật…");
    expect(within(vungKy()).getByText(/07\/02\/2024 · so với/)).toBeTruthy();
    expect(docKy(goi)).toHaveLength(2);
    await act(async () => tra({ status: 200, body: tongKet() }));
    await waitFor(() => expect(within(vungKy()).queryByRole("status")).toBeNull());
  });

  it.each([
    [401, "unauthenticated", "Phiên đăng nhập đã hết. Hãy đăng nhập lại."],
    [403, "owner_only", "Chỉ chủ quán được đọc tổng kết kỳ."],
  ])("lời từ chối %s %s được dịch theo code", async (status, code, chu) => {
    voiBackend(() => ({ status, body: { code } }));
    expect((await within(vungKy()).findByRole("alert")).textContent).toContain(chu);
  });

  it("kỳ không đơn: có chữ rỗng và vẫn hiện tiêu đề kỳ", async () => {
    voiBackend(() => ({ status: 200, body: tongKet({ current: { ...tongKet().current, order_count: 0 } }) }));
    expect(await within(vungKy()).findByText("Kỳ này chưa có đơn nào.")).toBeTruthy();
    expect(within(vungKy()).getByText(/07\/02\/2024 · so với/)).toBeTruthy();
    expect(within(vungKy()).queryByRole("alert")).toBeNull();
  });

  // read_at của tongQuan là 13:21 giờ Việt Nam (đã hết giờ bán); 01:40Z là 08:40.
  it.each([
    ["đang bán", "2024-02-07T01:40:00Z", "2024-02-07", true],
    ["hết giờ bán", "2024-02-07T06:21:37Z", "2024-02-07", false],
    ["ngày bán ngoài kỳ", "2024-02-08T01:40:00Z", "2024-02-08", false],
  ])("A2: kỳ gồm hôm nay và đang bán thì ghi giờ tính tới — %s", async (_ten, read_at, sale_date, co) => {
    voiBackend(undefined, { status: 200, body: { ...tongQuan, read_at, sale_date } });
    await screen.findByText(/07\/02\/2024 · so với/);
    await within(screen.getByRole("region", { name: /bàn đang ăn/i })).findByText("Trong 7 bàn của quán");
    expect(within(vungKy()).queryAllByText(/Hôm nay mới tính tới 08:40\./)).toHaveLength(co ? 1 : 0);
  });

  const R4 = { staffing_days: [{ sale_date: "2024-02-07", minimum_workers: 3, declared_workers: 2 }], unreconciled_dates: ["2024-02-06"],
    supply: [{ supply_item_id: 1, name: "Bột gạo", purchase_unit: "kg", purchased_in_period: "20", used_in_period: "0", balance: "7.5", check_reminder: false,
      usage_estimate: { status: "ready", usage_days: 7, used_in_window: "21", days_left: "2.5" }, target_days: 3, target_days_is_default: true, suggested_quantity: "1.5", unit_price_vnd: null, estimated_cost_vnd: null }],
    proposals: [{ rule_code: "R4", params: { group_codes: [], supply_item_ids: [], dates: ["2024-02-07"] } }] } as Partial<TongKet>;
  const nutPhan = (id: string) => document.getElementById(id)!.querySelector<HTMLButtonElement>("button[aria-expanded]")!;

  it("HNG-09 A1, A2: số chính luôn hiện; sáu phần gập đúng thứ tự, mỗi phần một dòng tóm tắt không có phần trăm hay tiền nguyên liệu", async () => {
    voiBackend(() => ({ status: 200, body: tongKet({ ...R4, current: { ...tongKet().current, order_count: 3, people: 2, work_days: 5,
      staff: [{ person_id: 4, display_name: "Chị Hoa", worked: true, work_days: 5, counter_orders: 9, deliveries: 1, cancellations: 0, refunds: 0 }],
      best_sellers: { items: [{ menu_item_id: 1, name: "Suất trứng", quantity: 1240, is_portion: true }], combos: [] } } }) }));
    await screen.findByText(/07\/02\/2024 · so với/);
    const ky = within(vungKy());
    expect(ky.getByRole("region", { name: "Tiền bán trong kỳ" })).toBeTruthy();
    expect(ky.getByRole("list", { name: "Đơn và ngày công trong kỳ" }).textContent).toMatch(/^Đơn3.*Ngày công5.*Tiền mỗi công/);
    const phan = [...vungKy().querySelectorAll<HTMLElement>("[data-phan]")];
    expect(phan.map((p) => [p.id, nutPhan(p.id).getAttribute("aria-expanded"), p.querySelector("h3")!.textContent, p.querySelector("[data-tom]")!.textContent!.replace(/\u00a0/g, " ")])).toEqual([
      ["ky-kenh", "false", "Theo kênh bán", "Tại bàn 0 đ"], ["ky-mon", "false", "Món bán chạy", "Suất trứng, 1.240 suất"], ["ky-nguoi", "false", "Người làm", "5 ngày công của 2 người"],
      ["ky-nl", "false", "Nguyên liệu nhập và dùng", "1 thứ đã nhập, 0 thứ đã dùng"], ["ky-ds", "false", "Chưa đối soát 1 ngày", "06/02"],
      ["ky-dx", "false", "Đề xuất · 1", "1 ngày số người POS khai ít hơn số tối thiểu"],
    ]);
  });

  it("HNG-09 A2, A3: đề xuất R4 mở phần Người làm và đưa focus tới đó; ngăn Số người từng ngày mở từ phần ấy, đóng thì focus về nút", async () => {
    voiBackend(() => ({ status: 200, body: tongKet(R4) }));
    await screen.findByText(/07\/02\/2024 · so với/);
    fireEvent.click(nutPhan("ky-dx"));
    fireEvent.click(within(vungKy()).getByRole("link", { name: "Xem người làm" }));
    const nguoi = document.getElementById("ky-nguoi")!;
    await waitFor(() => expect(document.activeElement).toBe(nguoi.querySelector("h3")));
    expect(nutPhan("ky-nguoi").getAttribute("aria-expanded")).toBe("true");
    const nut = within(nguoi).getByRole("button", { name: "Số người từng ngày" });
    nut.focus();
    fireEvent.click(nut);
    const ngan = screen.getByRole("dialog", { name: "Số người từng ngày" });
    expect(within(ngan).getByText("Khai ít hơn số tối thiểu")).toBeTruthy();
    fireEvent.click(within(ngan).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(nut);
  });

  it("HNG-09 A4: đổi kỳ không đóng phần đang mở; kỳ mới lỗi thì giữ kỳ cũ và nói đúng khoảng ngày đang hiện", async () => {
    let loi = false;
    voiBackend(() => loi ? { status: 500, body: { code: "internal_error" } } : { status: 200, body: tongKet(R4) });
    await screen.findByText(/07\/02\/2024 · so với/);
    fireEvent.click(nutPhan("ky-ds"));
    fireEvent.click(screen.getByRole("button", { name: "Tháng này" }));
    await waitFor(() => expect(within(vungKy()).queryByText("Đang cập nhật…")).toBeNull());
    expect(nutPhan("ky-ds").getAttribute("aria-expanded")).toBe("true");
    loi = true;
    act(() => { focusManager.setFocused(false); focusManager.setFocused(true); });
    expect((await within(vungKy()).findByRole("alert")).textContent).toContain("Đang hiện kỳ 07/02/2024 – 07/02/2024.");
    expect(nutPhan("ky-ds").getAttribute("aria-expanded")).toBe("true");
    expect(within(vungKy()).getByRole("link", { name: "06/02/2024" })).toBeTruthy();
  });

  it("lỗi /owner-period-summary không che phần Bàn đang ăn", async () => {
    voiBackend(() => ({ status: 500, body: { code: "internal_error" } }));
    await within(vungKy()).findByRole("alert");
    const lucNay = screen.getByRole("region", { name: /bàn đang ăn/i });
    expect(await within(lucNay).findByText("Trong 7 bàn của quán")).toBeTruthy();
    expect((await within(screen.getByRole("region", { name: /^Đã bán/ })).findByRole("alert")).textContent).toContain("Chưa đọc được tiền bán của ngày.");
    expect(within(lucNay).queryByRole("alert")).toBeNull();
  });

  it("lỗi /owner-overview không che tổng kết kỳ", async () => {
    voiBackend(undefined, { status: 500, body: { code: "internal_error" } });
    await screen.findByText(/07\/02\/2024 · so với/);
    expect(within(screen.getByRole("region", { name: /bàn đang ăn/i })).getByRole("alert").textContent).toContain("Chưa đọc được phần của đơn giao hàng");
    expect(within(vungKy()).queryByRole("alert")).toBeNull();
  });
});
