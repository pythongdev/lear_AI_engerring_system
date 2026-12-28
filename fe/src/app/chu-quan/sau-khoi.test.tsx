// HNG-01 (ADR-184, work/backlog_done/backlog-quan-ly-hom-nay-gon.md): sáu khối có Ẩn/Hiện của Quản lý hôm nay.
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";

import { TrangHomNay } from "./_components/hom-nay";
import { MO_SAN, PHAN_CUA_KHOI, SAU_KHOI } from "./_components/mo-san";
import { bang, cong, DANG_BAN, dem, dongLai, hen, HET_GIO, loiLai, LOI, mo, nghi, nhanSu, phien, soKy, thu, tongKet, tongQuan } from "./tong-quan.test-utils";

type K = components["schemas"];

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), usePathname: () => "/chu-quan/hom-nay", useSearchParams: () => new URLSearchParams("") }));
const cuon = vi.fn();
beforeEach(() => { Element.prototype.scrollIntoView = cuon; });
afterEach(() => { cleanup(); cuon.mockReset(); window.history.replaceState(null, "", "/"); });

/** 05:20 giờ quán, chưa mở bán. */
const TRUOC = "2026-10-18T22:20:00Z";
const LUC = { truoc: TRUOC, dang: DANG_BAN, cuoi: HET_GIO } as const;
const PHIEN = { "/sessions/current": { person_id: 1, display_name: "Chủ", role_code: "owner", is_owner: true, must_change_password: false } };
const SO_GHI = { "/quick-notes": { sale_date: "2026-10-19", notes: [], read_at: DANG_BAN }, "/quick-notes/end-of-day": { sale_date: "2026-10-19", notes: [], read_at: DANG_BAN } };
const luc = (read_at: string, doi: Record<string, unknown> = {}) => mo(<TrangHomNay />, { ...PHIEN, ...SO_GHI, "/owner-overview": tongQuan({ read_at }), ...doi });
const TEN = ["Nguyên liệu", "Người và việc", "Bán hàng", "Lời lãi", "Cuối buổi, ngày mai", "Tuần này, tháng này"];
const nut = (ten: string) => screen.getByLabelText(new RegExp(`^(Ẩn|Hiện) ${ten}$`), { selector: "button[aria-expanded]" });
const dangMo = (ten: string) => nut(ten).getAttribute("aria-expanded") === "true";
const khoi = (ten: string) => screen.getByRole("region", { name: ten });
/** Mã khối và phần đang mở, đọc từ DOM; phần của khối đang ẩn vẫn đọc được. */
const maDangMo = () => [...document.querySelectorAll<HTMLElement>("[data-khoi], [data-phan]")]
  .filter((e) => e.querySelector("button[aria-expanded]")!.getAttribute("aria-expanded") === "true").map((e) => e.id).sort();
const daDoc = () => screen.findByText(/, đọc lúc /);
const chu = (e: Element | null) => e?.textContent?.replace(/\u00a0/g, " ") ?? "";
/** Phần chữ của khối còn thấy khi khối ẩn: tên, nhãn, tóm tắt. */
const matNgoai = (ten: string) => chu(khoi(ten).firstElementChild);

describe("A1, A2 — sáu khối, mỗi khối và mỗi phần một nút", () => {
  it("đúng sáu khối theo thứ tự; mười bốn khối cũ ở đúng khối của nó", async () => {
    luc(DANG_BAN);
    await daDoc();
    const ds = [...document.querySelectorAll<HTMLElement>("[data-khoi]")];
    expect(ds.map((e) => e.querySelector("h2")!.textContent)).toEqual(TEN);
    expect(ds.map((e) => [...e.querySelectorAll("[data-phan]")].map((p) => p.id))).toEqual(SAU_KHOI.map((k) => [...PHAN_CUA_KHOI[k]]));
    expect(document.querySelectorAll("h2")).toHaveLength(6);
  });

  it("nút đổi chữ, tên đọc và aria; chạm chỗ trống ở hàng đầu cũng đổi, chạm liên kết thì không", async () => {
    luc(DANG_BAN);
    await daDoc();
    const n = nut("Bán hàng");
    expect([n.textContent, n.getAttribute("aria-label")]).toEqual(["Ẩn", "Ẩn Bán hàng"]);
    const than = document.getElementById(n.getAttribute("aria-controls")!)!;
    expect(than.hidden).toBe(false);
    fireEvent.click(n);
    expect([n.textContent, n.getAttribute("aria-label"), n.getAttribute("aria-expanded"), than.hidden]).toEqual(["Hiện", "Hiện Bán hàng", "false", true]);
    fireEvent.click(screen.getByRole("heading", { name: "Bán hàng" }));
    expect(than.hidden).toBe(false);
  });

  it("một nút cho cả sáu khối", async () => {
    luc(DANG_BAN);
    await daDoc();
    fireEvent.click(screen.getByRole("button", { name: "Hiện cả 6 khối" }));
    expect(TEN.every(dangMo)).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Ẩn cả 6 khối" }));
    expect(TEN.some(dangMo)).toBe(false);
  });

  it("tóm tắt trùng thân thì chỉ hiện khi khối ẩn", async () => {
    luc(HET_GIO, { "/sale-days/2026-10-19/profit": loiLai({ read_at: HET_GIO }) });
    await screen.findByText("Lãi hôm nay");
    expect(matNgoai("Lời lãi")).not.toContain("bằng 36%");
    fireEvent.click(nut("Lời lãi"));
    expect(matNgoai("Lời lãi")).toContain("Lãi 1.499.998 đ, bằng 36% tiền bán");
  });
});

describe("A3 — ẩn không gỡ", () => {
  it("chữ đang gõ ở Ghi nhanh còn nguyên khi ẩn phần, ẩn khối rồi hiện lại", async () => {
    luc(HET_GIO);
    await daDoc();
    fireEvent.click(nut("Ghi nhanh"));
    const o = await screen.findByLabelText<HTMLTextAreaElement>("Ghi chú nhanh");
    fireEvent.change(o, { target: { value: "Gọi thợ" } });
    for (const ten of ["Ghi nhanh", "Cuối buổi, ngày mai"]) { fireEvent.click(nut(ten)); fireEvent.click(nut(ten)); }
    expect(screen.getByLabelText("Ghi chú nhanh")).toBe(o);
    expect(o.value).toBe("Gọi thợ");
  });

  it("số tiền công đang gõ còn nguyên", async () => {
    // Khối này ẩn sẵn sau giờ bán; mở phần Tiền công thì ô điền mở sẵn.
    luc(HET_GIO, { "/wage-book": { from: "2026-10-19", to: "2026-10-19", people: [{ person_id: 3, display_name: "Anh Hùng", pay_rhythm: "theo_ngay" }], entries: [], read_at: HET_GIO } });
    await daDoc();
    fireEvent.click(nut("Người và việc"));
    const o = await screen.findByRole<HTMLInputElement>("textbox", { name: /Anh Hùng/ });
    fireEvent.change(o, { target: { value: "250000" } });
    fireEvent.click(screen.getByRole("button", { name: "Ẩn Người và việc" }));
    fireEvent.click(screen.getByRole("button", { name: "Hiện Người và việc" }));
    expect(screen.getByRole("textbox", { name: /Anh Hùng/ })).toBe(o);
    expect(o.value).toBe("250000");
  });

  it("đang ghi âm mà ẩn khối thì máy vẫn ghi", async () => {
    const dung = vi.fn(), tatMay = vi.fn();
    class MayGhi { state = "inactive"; mimeType = "audio/webm"; constructor(public stream: unknown) {} start() { this.state = "recording"; } stop() { dung(); } }
    vi.stubGlobal("MediaRecorder", MayGhi);
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => ({ getTracks: () => [{ stop: tatMay }] }) } });
    try {
      luc(HET_GIO);
      await daDoc();
      fireEvent.click(nut("Ghi nhanh"));
      fireEvent.click(await screen.findByRole("button", { name: "Ghi âm" }));
      await screen.findByText(/^Đang ghi âm…/);
      fireEvent.click(nut("Cuối buổi, ngày mai"));
      fireEvent.click(nut("Cuối buổi, ngày mai"));
      expect(screen.getByText(/^Đang ghi âm…/)).toBeTruthy();
      expect([dung.mock.calls.length, tatMay.mock.calls.length]).toEqual([0, 0]);
    } finally { cleanup(); vi.unstubAllGlobals(); Reflect.deleteProperty(navigator, "mediaDevices"); }
  });
});

// HNG-10 A5: ẩn chỗ đang giữ con trỏ thì focus về nút vừa thành Hiện, không rơi ra ngoài trang. Safari trên iPhone không đưa focus vào nút khi chạm,
// nên lúc bấm Ẩn ô chữ vẫn đang giữ focus; `fireEvent.click` cũng không đổi focus nên ca này đúng tình huống ấy.
describe("HNG-10 A5 — ẩn khi con trỏ đang ở trong", () => {
  const vaoO = async () => { luc(HET_GIO); await daDoc(); if (!dangMo("Ghi nhanh")) fireEvent.click(nut("Ghi nhanh")); const o = await screen.findByLabelText("Ghi chú nhanh"); o.focus(); expect(document.activeElement).toBe(o); return o; };
  it.each(["Ghi nhanh", "Cuối buổi, ngày mai"])("bấm nút Ẩn của %s", async (ten) => {
    await vaoO(); fireEvent.click(nut(ten)); expect(document.activeElement).toBe(nut(ten));
  });
  it("chạm chỗ trống ở hàng đầu", async () => {
    const o = await vaoO(); o.blur(); fireEvent.click(document.getElementById("cuoi")!.firstElementChild!);
    expect(dangMo("Cuối buổi, ngày mai")).toBe(false); expect(document.activeElement).toBe(nut("Cuối buổi, ngày mai"));
  });
  it("Ẩn cả 6 khối: focus về nút của cả sáu khối", async () => {
    const o = await vaoO(); fireEvent.click(screen.getByText("Hiện cả 6 khối")); expect(document.activeElement).toBe(o);
    fireEvent.click(screen.getByText("Ẩn cả 6 khối")); expect(document.activeElement).toBe(screen.getByText("Hiện cả 6 khối"));
  });
  it("con trỏ ở khối khác thì ẩn khối này không giành focus", async () => {
    const o = await vaoO(); fireEvent.click(nut("Lời lãi")); expect(document.activeElement).toBe(o);
  });
});

describe("A4 — mở sẵn theo lúc của ngày, đặt một lần", () => {
  it.each(["truoc", "dang", "cuoi"] as const)("%s: đúng MO_SAN", async (pha) => {
    luc(LUC[pha]);
    await daDoc();
    expect(maDangMo()).toEqual([...MO_SAN[pha]].sort());
  });

  it("đọc lại qua mốc 11:00 chỉ đổi chữ; khối người dùng đã bấm giữ nguyên", async () => {
    let read_at: string = DANG_BAN;
    luc(DANG_BAN, { "/owner-overview": () => ({ status: 200, body: tongQuan({ read_at }) }) });
    await daDoc();
    fireEvent.click(nut("Nguyên liệu"));
    const truoc = maDangMo();
    read_at = HET_GIO;
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại số liệu" }));
    await waitFor(() => expect(matNgoai("Bán hàng")).toContain("Hết giờ bán"));
    expect(maDangMo()).toEqual(truoc);
  });

  it("bấm trước khi đọc được ngày bán thì theo người bấm, khối khác vẫn mở sẵn", async () => {
    luc(DANG_BAN);
    // Lượt vẽ đầu chưa có phản hồi nào.
    expect(maDangMo()).toEqual([]);
    fireEvent.click(nut("Lời lãi"));
    await daDoc();
    expect(maDangMo()).toEqual(["lai", ...MO_SAN.dang].sort());
  });

  it("chưa đọc được ngày bán: khối nào cũng ẩn, vẫn mở tay được, không ra số 0", async () => {
    luc(DANG_BAN, { "/owner-overview": LOI });
    await screen.findByText(/^Chưa đọc được ngày bán\. /);
    expect(maDangMo()).toEqual([]);
    await waitFor(() => expect(matNgoai("Người và việc")).toContain("Chưa đọc được ai có mặt"));
    expect(matNgoai("Lời lãi")).toContain("Chưa đọc được lời lãi");
    expect(matNgoai("Người và việc")).not.toMatch(/0\/|Đủ/);
    fireEvent.click(nut("Nguyên liệu"));
    expect(dangMo("Nguyên liệu")).toBe(true);
  });
});

describe("HNG-06 — khối Lời lãi", () => {
  it.each([["Nguyên liệu dùng cả ngày", "nl-tien"], ["Tiền công", "ng-cong"]])("A2: Xem ở dòng %s mở khối, mở phần %s và đưa focus vào tiêu đề", async (dong, id) => {
    luc(HET_GIO, { "/sale-days/2026-10-19/profit": loiLai({ read_at: HET_GIO }) });
    await screen.findByText("Lãi hôm nay");
    fireEvent.click(screen.getByText("Hiện cả 6 khối")); fireEvent.click(screen.getByText("Ẩn cả 6 khối"));
    fireEvent.click(nut("Lời lãi"));
    fireEvent.click(await screen.findByRole("link", { name: new RegExp(`^${dong}`) }));
    await waitFor(() => expect(document.getElementById(id)!.contains(document.activeElement)).toBe(true));
    expect(document.getElementById(id)!.closest("[hidden]")).toBeNull();
    expect(document.activeElement!.matches("h3")).toBe(true);
  });

  it("A1: chưa bán đồng nào thì tóm tắt là Dự tính chi; lỗ thì nói Lỗ, không có phần trăm", async () => {
    luc(TRUOC, { "/sale-days/2026-10-19/profit": loiLai({ revenue_vnd: 0, profit_vnd: -100, profit_percent: null, expense_total_vnd: 2_500_001 }) });
    await daDoc();
    await waitFor(() => expect(matNgoai("Lời lãi")).toContain("Dự tính chi 2.500.001 đ cả ngày"));
    cleanup();
    luc(TRUOC, { "/sale-days/2026-10-19/profit": loiLai({ profit_vnd: -321_000, profit_percent: -8 }) });
    await daDoc();
    await waitFor(() => expect(matNgoai("Lời lãi")).toContain("Lỗ 321.000 đ"));
    expect(matNgoai("Lời lãi")).not.toContain("%");
  });
});

describe("HNG-05 — khối Bán hàng", () => {
  const thuTu = () => [...khoi("Bán hàng").querySelectorAll("[data-phan]")].map((p) => p.id);
  it.each([["đang bán, chưa có bàn", DANG_BAN, bang({ sessions: [] }), ["ban-ban", "ban-thu", "ban-gio"]], ["hết giờ, còn bàn", HET_GIO, bang(), ["ban-ban", "ban-thu", "ban-gio"]],
    ["hết giờ, hết bàn", HET_GIO, bang({ sessions: [] }), ["ban-thu", "ban-gio", "ban-ban"]], ["trước giờ mở", TRUOC, bang({ sessions: [] }), ["ban-thu", "ban-gio", "ban-ban"]]] as const)(
    "A1, %s: thứ tự ba phần", async (_ten, read_at, banDo, mong) => {
      luc(read_at, { "/service-board": banDo });
      await daDoc();
      await waitFor(() => expect(thuTu()).toEqual(mong));
    });

  it("A5: không có bàn đợi lâu thì nhãn là lúc của ngày, có thì là số bàn; lúc của ngày vẫn ở cạnh nút Hiện cả 6 khối", async () => {
    const N7 = { rule_code: "N7", params: { people: [], tables: [{ table_session_id: 1, table_labels: ["5"], waiting_minutes: 14 }], dates: [], order_count: null, usual_orders: null, worker_count: null, minimum_workers: null, quiet_from: null } };
    luc(DANG_BAN);
    await daDoc();
    expect(matNgoai("Bán hàng")).toContain("Đang bán");
    cleanup();
    luc(DANG_BAN, { "/owner-day-proposals": { sale_date: "2026-10-19", read_at: DANG_BAN, proposals: [N7] } });
    await daDoc();
    await waitFor(() => expect(matNgoai("Bán hàng")).toContain("1 bàn đợi lâu"));
    expect(matNgoai("Bán hàng")).not.toContain("Đang bán");
    expect(screen.getByText("Đang bán").parentElement!.parentElement!.textContent).toBe("Đang bánHiện cả 6 khối");
  });

  it("A4: ẩn phần giờ đông rồi hiện lại thì cột đang chọn còn nguyên", async () => {
    const slots = ["06:00", "06:30", "07:00"].map((start) => ({ start, order_count: 3, average_orders: "3.0", day_orders: 2 }));
    luc(TRUOC, { "/day-rhythm": { sale_date: "2026-10-19", sample_dates: ["2026-10-12"], days_counted: 1, slots, peak_from: "06:00", peak_to: "06:30", quiet_from: null, day_peak_from: null, day_peak_to: null, day_quiet_from: null, read_at: TRUOC } });
    await daDoc();
    fireEvent.click(nut("Bán hàng"));
    const cot = await screen.findByRole("button", { name: /^07:00–07:30/ });
    fireEvent.click(cot);
    fireEvent.click(nut("Đông nhất 06:00–06:30")); fireEvent.click(nut("Đông nhất 06:00–06:30"));
    fireEvent.click(nut("Bán hàng")); fireEvent.click(nut("Bán hàng"));
    expect(screen.getByRole("button", { name: /^07:00–07:30/ }).getAttribute("aria-pressed")).toBe("true");
  });
});

describe("A5 — phần chưa mở thì chưa gọi cửa riêng của nó", () => {
  it("lúc đang bán không đọc đánh giá; mở phần Kết quả từng người mới đọc; nhãn và tóm tắt vẫn đủ số", async () => {
    const goi = luc(DANG_BAN, { "/owner-period-summary": tongKet({ current: soKy({ staff: [nhanSu(2, { display_name: "Chị Lan" })] }) }), "/staff-reviews": { staff_reviews: [] } });
    await daDoc();
    await waitFor(() => expect(matNgoai("Người và việc")).toMatch(/Thiếu 2 người.*2\/3 có mặt · việc giao xong 1\/2/));
    expect(dem(goi, "/staff-reviews")).toHaveLength(0);
    fireEvent.click(nut("Người và việc"));
    expect(dem(goi, "/staff-reviews")).toHaveLength(0);
    fireEvent.click(nut("Kết quả từng người"));
    await waitFor(() => expect(dem(goi, "/staff-reviews")).toHaveLength(1));
  });
});

describe("A6 — lối nhảy dẫn tới chỗ đang hiện", () => {
  it.each(["dang", "cuoi"] as const)("%s: mọi liên kết trong trang mở khối, mở phần, cuộn tới và đưa focus vào tiêu đề", async (pha) => {
    const thit = { supply_item_id: 1, name: "Thịt", purchase_unit: "kg", purchased_in_period: "0", used_in_period: "3", balance: "0.1", check_reminder: true,
      usage_estimate: { status: "ready", usage_days: 1, used_in_window: "3", days_left: "0.1" }, target_days: 2, target_days_is_default: true,
      suggested_quantity: "6", unit_price_vnd: null, estimated_cost_vnd: null } as K["OwnerPeriodSummary"]["supply"][number];
    luc(LUC[pha], { "/owner-period-summary": tongKet({ supply: [thit], unreconciled_dates: ["2026-10-18"] }) });
    await waitFor(() => expect(matNgoai("Nguyên liệu")).toContain("Nên kiểm tra Thịt"));
    await waitFor(() => expect(matNgoai("Người và việc")).toContain("có mặt"));
    const neo = [...new Set([...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute("href")!))];
    expect(neo.length).toBeGreaterThan(1);
    for (const h of neo) {
      // Tìm theo chữ, không theo vai: tính tên của mọi nút trên trang đầy đủ rất chậm, lặp theo từng neo thì hết giờ.
      if (!screen.queryByText("Ẩn cả 6 khối")) fireEvent.click(screen.getByText("Hiện cả 6 khối"));
      fireEvent.click(screen.getByText("Ẩn cả 6 khối"));
      cuon.mockClear();
      fireEvent.click(document.querySelector(`a[href="${h}"]`)!);
      const cho = document.getElementById(h.slice(1))!;
      expect(cho, h).toBeTruthy();
      expect(cho.closest("[hidden]"), h).toBeNull();
      await waitFor(() => expect(cho.contains(document.activeElement), h).toBe(true));
      expect(document.activeElement!.matches("h2, h3"), h).toBe(true);
      expect(cuon).toHaveBeenCalled();
    }
  });

  it("mở trang kèm #nl-them lúc khối ấy đang ẩn sẵn thì khối hiện ra và nhận focus", async () => {
    window.history.replaceState(null, "", "/chu-quan/hom-nay#nl-them");
    luc(HET_GIO);
    await waitFor(() => expect(document.activeElement?.textContent).toMatch(/^Mua thêm/));
    expect(dangMo("Nguyên liệu")).toBe(true);
  });

  it("mở trang kèm #ky-ds: phần ấy chỉ dựng khi tổng kết kỳ đọc được, trang dài ra lúc đó thì nó nhận focus; đã chạm vào trang thì thôi", async () => {
    let doiCao = () => {};
    vi.stubGlobal("ResizeObserver", class { constructor(private f: () => void) {} observe(e: Element) { if (!e.classList.contains("sticky")) doiCao = this.f; } unobserve() {} disconnect() {} });
    try {
      window.history.replaceState(null, "", "/chu-quan/hom-nay#ky-ds");
      let hong = true;
      luc(HET_GIO, { "/owner-period-summary": () => hong ? LOI : { status: 200, body: tongKet() } });
      await screen.findByText(/Không đọc được tổng kết kỳ/);
      expect(document.getElementById("ky-ds")).toBeNull();
      hong = false;
      fireEvent.click(screen.getByRole("button", { name: "Đọc lại số liệu" }));
      await waitFor(() => expect(document.getElementById("ky-ds")).toBeTruthy());
      doiCao();
      expect(document.activeElement?.closest("[data-phan]")?.id).toBe("ky-ds");
      cuon.mockClear(); fireEvent.pointerDown(document.body); doiCao();
      expect(cuon).not.toHaveBeenCalled();
    } finally { vi.unstubAllGlobals(); }
  });
});

describe("A8 — ẩn cả sáu khối vẫn thấy cờ", () => {
  const anHet = async () => { await daDoc(); fireEvent.click(screen.getByRole("button", { name: "Hiện cả 6 khối" })); fireEvent.click(screen.getByRole("button", { name: "Ẩn cả 6 khối" })); };
  const phan = (group: "in_store" | "online", component_name: string, quantity: number) => ({ group, station_code: "banh", menu_component_id: 2, component_name, filling_option_ids: [], quantity });
  const thu = (id: number, name: string, days_left: string, check_reminder: boolean) => ({ supply_item_id: id, name, purchase_unit: "kg", purchased_in_period: "0", used_in_period: "3", balance: "1", check_reminder,
    usage_estimate: { status: "ready", usage_days: 1, used_in_window: "3", days_left }, target_days: 3, target_days_is_default: true, suggested_quantity: "5", unit_price_vnd: null, estimated_cost_vnd: null }) as K["OwnerPeriodSummary"]["supply"][number];

  it("nguyên liệu: phải mua ngay ở nhãn, tên và thứ nên kiểm tra ở tóm tắt", async () => {
    luc(DANG_BAN, { "/owner-period-summary": tongKet({ supply: [thu(1, "Thịt", "0.3", false), thu(2, "Mộc nhĩ", "2.5", true)] }) });
    await anHet();
    await waitFor(() => expect(matNgoai("Nguyên liệu")).toContain("Phải mua 1 thứThịtNên kiểm tra Mộc nhĩ"));
  });

  it("người: thiếu người, POS chưa khai", async () => {
    luc(DANG_BAN);
    await anHet();
    expect(matNgoai("Người và việc")).toContain("Thiếu 2 người");
    cleanup();
    luc(DANG_BAN, { "/owner-overview": tongQuan({ shortages: { ...tongQuan().shortages, workers: { status: "unavailable", name: "Thiếu người", reason: "workers_present_missing" } } }) });
    await anHet();
    expect(matNgoai("Người và việc")).toContain("POS chưa khai số người đang làm");
  });

  describe("người: nhãn lấy cờ đầu tiên đúng, cờ bị che thì ở tóm tắt (HNG-04 A5)", () => {
    const DU = { shortages: { ...tongQuan().shortages, workers: { status: "available" as const, name: "Thiếu người" as const, worker_count: 3, minimum_workers: 3, short: false, missing_workers: 0 } } };
    const nguoi = { "/staff-profiles": { staff_profiles: [{ person_id: 2, display_name: "Chị Lan" }, { person_id: 3, display_name: "Anh Hùng" }] } };
    const tin = { "/arrival-notices": { arrival_notices: [hen(3, "2026-10-18T22:30:00Z", { confirmed_at: null })] } };
    const so = (entries: unknown[]) => ({ "/wage-book": { from: "2026-10-19", to: "2026-10-19", people: [{ person_id: 2, display_name: "Chị Lan", pay_rhythm: "theo_ngay" }], entries, read_at: HET_GIO } });
    const dong = { wage_entry_id: 1, worker_person_id: 2, worker_name: "Chị Lan", period_kind: "ngay", period_date: "2026-10-19", amount_vnd: 1, voided_at: null };
    const lan = { "/attendance-days": { attendance_days: [cong(2, "2026-10-18T22:24:00Z")] } }, caHai = { "/attendance-days": { attendance_days: [cong(2, "2026-10-18T22:24:00Z"), cong(3, "2026-10-18T22:24:00Z")] } };
    const ca: [string, string, string, Record<string, unknown>, object, string][] = [
      ["thiếu người đứng trước chưa tick", DANG_BAN, "Thiếu 2 người", lan, {}, "1/2 có mặt"],
      ["trước giờ mở, chưa xác nhận", TRUOC, "1 chưa xác nhận", { ...tin, ...lan }, DU, "Anh Hùng chưa xác nhận giờ đến"],
      ["đang bán, chưa tick", DANG_BAN, "Chưa tick 1", { ...tin, ...lan }, DU, "1/2 có mặt"],
      ["hết giờ, chưa tick che tiền công", HET_GIO, "Chưa tick 1", { ...so([]), ...lan }, DU, "Còn 1 người chưa điền tiền công"],
      ["hết giờ, chưa điền tiền công", HET_GIO, "Điền tiền công", { ...so([]), ...caHai }, DU, "2/2 có mặt"],
      ["đang bán thì chưa nhắc tiền công", DANG_BAN, "Đủ 3 người", { ...so([]), ...caHai }, DU, "2/2 có mặt"],
      ["hết giờ, điền đủ", HET_GIO, "Đủ 3 người", { ...so([dong]), ...caHai }, DU, "2/2 có mặt"],
    ];
    it.each(ca)("%s", async (_ten, read_at, nhan, doi, tq, tom) => {
      luc(read_at, { ...nguoi, ...doi, "/owner-overview": tongQuan({ read_at, ...tq }) });
      await anHet();
      await waitFor(() => { const m = matNgoai("Người và việc"); expect(m).toContain(nhan); expect(m).toContain(tom); });
      expect(khoi("Người và việc").querySelectorAll("h2 ~ span").length).toBeLessThanOrEqual(1);
    });
  });

  it("bán hàng: món tại quán, đơn giao còn thiếu, chưa nhập số tối thiểu", async () => {
    luc(DANG_BAN, { "/owner-overview": tongQuan({ missing_portions: { status: "available", read_at: DANG_BAN, rows: [phan("in_store", "Trứng", 5), phan("online", "Giò", 3)] },
      sales_progress: { status: "unavailable", name: "Tiến độ bán", reason: "daily_minimum_missing" } }) });
    await anHet();
    await waitFor(() => expect(matNgoai("Bán hàng")).toContain("Khách tại quán chờ 7 bánh, 2 trứng, 1 giò, 1 thứ khác"));
    expect(matNgoai("Bán hàng")).toContain("Đơn giao, đến lấy, đặt trước chờ 3 phần");
    expect(matNgoai("Bán hàng")).toContain("Chưa nhập số tối thiểu của ngày");
  });

  it("bán hàng: bảng bàn lỗi thì lấy phần thiếu của tổng quan và nói chưa đọc được bàn", async () => {
    luc(DANG_BAN, { "/service-board": LOI });
    await anHet();
    await waitFor(() => expect(matNgoai("Bán hàng")).toContain("Khách tại quán chờ 5 phần"));
    expect(matNgoai("Bán hàng")).toContain("chưa đọc được tình hình bàn");
  });

  it("kênh giảm của ngày chỉ nói từ 11:00", async () => {
    const ky = { "/owner-period-summary": tongKet({ proposals: [{ rule_code: "R2", params: { group_codes: ["delivery"], supply_item_ids: [], dates: [] } } as unknown as K["OwnerPeriodSummary"]["proposals"][number]] }) };
    luc(HET_GIO, ky);
    await anHet();
    await waitFor(() => expect(matNgoai("Bán hàng")).toContain("So với hôm qua, doanh thu giảm từ 20% trở lên ở: Web giao hàng."));
    cleanup();
    luc(DANG_BAN, ky);
    await anHet();
    await waitFor(() => expect(matNgoai("Tuần này, tháng này")).toContain("1 đề xuất"));
    expect(matNgoai("Bán hàng")).not.toContain("giảm từ 20%");
  });

  it("lời lãi: còn thiếu số kèm tên, khoản mua chưa ghi là thứ gì; lỗ nói bằng chữ", async () => {
    luc(DANG_BAN, { "/sale-days/2026-10-19/profit": loiLai({ status: "missing", profit_vnd: -200_000, profit_percent: null, lines: [dongLai("supplies", 1_000, 1, "missing", ["Mộc nhĩ"])],
      supplies: { ...loiLai().supplies, unassigned_purchases: [{ expense_id: 9, category_name: "Rau", amount_vnd: 40_000 }] } as K["DayProfit"]["supplies"] }) });
    await anHet();
    await waitFor(() => expect(matNgoai("Lời lãi")).toContain("Còn thiếu sốLỗ 200.000 đChưa trừ được Mộc nhĩCó khoản mua chưa ghi là thứ gì"));
  });

  it("kỳ: ngày chưa đối soát và số đề xuất", async () => {
    luc(DANG_BAN, { "/owner-period-summary": tongKet({ period: { ...tongKet().period, code: "week" }, unreconciled_dates: ["2026-10-17", "2026-10-18"], proposals: [{ rule_code: "R6", params: { group_codes: [], supply_item_ids: [], dates: ["2026-10-17"] } } as unknown as K["OwnerPeriodSummary"]["proposals"][number]] }) });
    await anHet();
    await waitFor(() => expect(matNgoai("Tuần này, tháng này")).toContain("Tuần này 0 đ2 ngày chưa đối soát1 đề xuất"));
  });

  it.each([["đang bán", DANG_BAN, false], ["hết giờ", HET_GIO, true]] as const)("HNG-07: %s — báo nghỉ chưa xem, N1 mọi lúc; mua cho ngày mai chỉ từ 11:00", async (_ten, read_at, coMua) => {
    luc(read_at, { "/leave-notices": { leave_notices: [nghi(4, "2026-10-20"), nghi(3, "2026-10-22", { cancelled_at: DANG_BAN })] },
      "/daily-minimums/2026-10-20": { sale_date: "2026-10-20", daily_minimum: null, read_at },
      "/owner-period-summary": tongKet({ purchase_total: { item_count: 5, total_vnd: 1, unpriced_count: 0, uncomputed_count: 0 } }),
      "/owner-day-proposals": { sale_date: "2026-10-19", read_at, proposals: [{ rule_code: "N1", params: { people: [{ person_id: 4, display_name: "Chị Mai" }], tables: [], dates: [], order_count: null, usual_orders: null,
        worker_count: null, minimum_workers: null, quiet_from: null } }] } });
    await anHet();
    await waitFor(() => { const m = matNgoai("Cuối buổi, ngày mai"); for (const c of ["1 báo nghỉ chưa xem", "Xếp người thay Chị Mai ngày mai", "ngày mai còn 3 việc"]) expect(m).toContain(c); });
    if (coMua) await waitFor(() => expect(matNgoai("Cuối buổi, ngày mai")).toContain("Mua 5 thứ cho ngày mai"));
    else expect(matNgoai("Cuối buổi, ngày mai")).not.toMatch(/Mua \d/);
  });

  it("không cờ nào bật thì tóm tắt không có câu cờ nào", async () => {
    luc(DANG_BAN, { "/owner-overview": tongQuan({ missing_portions: { status: "available", read_at: DANG_BAN, rows: [] } }), "/service-board": bang({ sessions: [] }), "/arrival-notices": { arrival_notices: [] },
      "/leave-notices": { leave_notices: [nghi(4, "2026-10-19", { acknowledged_at: DANG_BAN })] } });
    await anHet();
    await waitFor(() => expect(matNgoai("Lời lãi")).toContain("Lãi 1.499.998 đ"));
    await waitFor(() => expect(matNgoai("Người và việc")).toContain("có mặt"));
    expect(document.querySelectorAll("[data-tom] [data-co]")).toHaveLength(0);
  });
});

describe("VDB-04 A2 — bàn bỏ quên thấy cả khi khối Bán hàng gập", () => {
  it.each([["trước giờ mở", "truoc"], ["hết giờ", "cuoi"]] as const)("%s: khối gập mà dòng đỏ vẫn hiện, dẫn tới đúng thẻ, số thiếu không cộng bàn ấy", async (_, l) => {
    const quen = phien(20, [3], [thu("Bánh cuốn", 5, { nhan: "Thịt" })], "2026-10-15T06:11:00Z");
    luc(LUC[l], { "/service-board": bang({ sessions: [quen] }) });
    const a = await screen.findByRole("link", { name: /^Bàn 03 còn mở từ 15\/10/ });
    if (dangMo("Bán hàng")) fireEvent.click(nut("Bán hàng"));
    expect(dangMo("Bán hàng")).toBe(false);
    expect(a.closest("[hidden]")).toBeNull();
    expect(a.getAttribute("href")).toBe("/chu-quan/van-hanh#vh-ban-20");
    expect(a.textContent).toContain("Chưa cộng 5 cái của Bàn 03");
    expect(matNgoai("Bán hàng")).not.toContain("Khách tại quán chờ");
  });
  it("phiên chưa duyệt đơn nào thì xét đơn chờ sớm nhất", async () => {
    const coDon = bang(), don = { sales_order_id: 91, channel_code: "qr_table", dining_table_id: 7, created_at: "2026-10-18T03:00:00Z", customer_phone: null, customer_needed_at: null, total_vnd: 0, lines: [], items: [] };
    luc(DANG_BAN, { "/service-board": coDon, "/counter/queue": { read_at: DANG_BAN, poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [don], active_orders: [] } });
    expect(await screen.findByRole("link", { name: /^Bàn 07 còn mở từ 18\/10/ })).toBeTruthy();
  });
});
