import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { focusManager, onlineManager } from "@tanstack/react-query";
import { afterEach, describe, expect, it } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import Page from "./page";

// QLN-10 (work/backlog-quan-ly-ngay.md): trang Quản lý hôm nay, chỉ khối dùng cửa đã có.
type Reply = { status: number; body: unknown };
type Goi = { method: string; path: string; url: URL; body: unknown };
afterEach(() => { cleanup(); window.localStorage.clear(); focusManager.setFocused(undefined); onlineManager.setOnline(true); });

const NGAY = "2026-12-12";
// Giờ Việt Nam = UTC + 7.
const LUC = { truoc: "2026-12-11T22:30:00Z", dang: "2026-12-12T01:00:00Z", cuoi: "2026-12-12T04:15:00Z" } as const;
const tongQuan = (read_at: string) => ({ sale_date: NGAY, read_at });
const nguoi = [{ person_id: 3, display_name: "Hoa", start_date: null }, { person_id: 4, display_name: "Mai", start_date: null }];
const congMai = { attendance_day_id: 9, worker_person_id: 4, worker_name: "Mai", work_date: NGAY, arrived_at: "2026-12-11T22:50:00Z",
  person_id: 1, person_name: "Chủ", created_at: "2026-12-11T23:00:00Z", cancelled_at: null, cancelled_by_person_id: null,
  cancelled_by_name: null, cancel_note: null };
const baoNghi = { leave_notice_id: 5, person_id: 3, person_name: "Hoa", leave_date: "2026-12-15", notice_kind: "bao_truoc",
  created_at: "2026-12-10T01:00:00Z", acknowledged_at: null, acknowledged_by_person_id: null, cancelled_at: null,
  cancelled_by_person_id: null, can_cancel: false };
const viec = { assigned_task_id: 7, content: "Lau bàn", assignee_person_id: 3, assignee_name: "Hoa", person_id: 1, person_name: "Chủ",
  created_at: "2026-12-11T01:00:00Z", due_at: "2026-12-12T02:45:00Z", done: false, marks: [], hidden_at: null,
  hidden_by_person_id: null, hidden_by_name: null };
const so = { revenue: {}, order_count: 12, by_channel: [], best_sellers: {}, people: 1, work_days: 1, revenue_per_work_day_vnd: null,
  orders_per_person: null, staff: [{ person_id: 4, display_name: "Mai", work_days: 1, counter_orders: 5, deliveries: 2, cancellations: 0, refunds: 0 }] };
const tongKet = { period: {}, current: so, previous: so, proposals: [], staffing_days: [], unreconciled_dates: [], supply: [
  { supply_item_id: 1, name: "Thịt", purchase_unit: "kg", purchased_in_period: "0", used_in_period: "3.1", balance: "0.1",
    check_reminder: true, usage_estimate: { status: "ready", days_left: "0.1" }, target_days: 2, target_days_is_default: true,
    suggested_quantity: "6.2", unit_price_vnd: null, estimated_cost_vnd: null },
] };

// QLN-11: Hoa có tin chưa xác nhận đã 2 giờ; Mai đã xác nhận.
const tinGio = (p: Record<string, unknown>) => ({ arrival_notice_id: 21, worker_person_id: 3, worker_name: "Hoa", work_date: NGAY,
  arrive_at: "2026-12-11T22:30:00Z", sent_by_person_id: 1, sent_at: "2026-12-11T13:00:00Z", confirmed_at: null, replaced_at: null,
  reminder_count: 2, ...p });
const gioDen = { arrival_notices: [tinGio({}), tinGio({ arrival_notice_id: 22, worker_person_id: 4, worker_name: "Mai",
  confirmed_at: "2026-12-11T14:00:00Z", reminder_count: null })], read_at: LUC.truoc };

function mo(opts: { lucDoc?: string; doc?: (g: Goi, lan: number) => Reply | undefined; ghi?: (g: Goi) => Reply | "mat" | undefined } = {}) {
  const calls: Goi[] = []; const lan: Record<string, number> = {};
  render(<ApiProvider fetch={async (req: Request) => {
    const url = new URL(req.url); const raw = await req.text();
    const path = url.pathname.replace(/^\/api/, "");
    const g = { method: req.method, path, url, body: raw ? JSON.parse(raw) : undefined }; calls.push(g);
    lan[path] = (lan[path] ?? 0) + 1;
    const r0 = req.method === "GET" ? opts.doc?.(g, lan[path]) : opts.ghi?.(g);
    if (r0 === "mat") throw new TypeError("mất mạng");
    let r: Reply | undefined = r0;
    if (!r) {
      const bodies: Record<string, unknown> = {
        "/owner-overview": tongQuan(opts.lucDoc ?? LUC.truoc),
        "/staff-profiles": { staff_profiles: nguoi },
        "/attendance-days": { attendance_days: [congMai] },
        "/leave-notices": { leave_notices: [baoNghi], read_at: LUC.truoc },
        "/assigned-tasks": { assigned_tasks: [viec] },
        "/owner-period-summary": tongKet,
        "/arrival-notices": gioDen,
        "/arrival-notices#post": tinGio({ arrival_notice_id: 30 }),
        "/attendance-days#post": congMai,
        "/leave-notices/5/acknowledge#post": { ...baoNghi, acknowledged_at: LUC.truoc },
      };
      r = { status: req.method === "GET" ? 200 : 201, body: bodies[req.method === "GET" ? path : `${path}#post`] };
      // QLN-12: thời tiết — mặc định chưa ghi ngày nào; PUT trả đúng điều đã gửi.
      if (path.startsWith("/weather-days/")) {
        const d = path.split("/")[2];
        r = req.method === "GET" ? { status: 200, body: { sale_date: d, weather_day: null, read_at: LUC.truoc } }
          : { status: 200, body: { sale_date: d, ...(g.body as object), person_id: 1, person_name: "Chủ", recorded_at: "2026-12-12T13:15:00Z" } };
      }
    }
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}><Page /></ApiProvider>);
  return calls;
}
const ghi = (calls: Goi[]) => calls.filter((g) => g.method !== "GET");
const doc = (calls: Goi[], path: string) => calls.filter((g) => g.method === "GET" && g.path === path);
const thuTuTieuDe = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);

describe("QLN-10 — Quản lý hôm nay", () => {
  it.each([
    ["truoc", "Trước giờ mở", ["Cần làm bây giờ", "Người làm hôm nay", "Việc giao hôm nay", "Nguyên liệu", "Hiệu quả hôm nay", "Thời tiết ngày mai"]],
    ["dang", "Đang bán", ["Cần làm bây giờ", "Việc giao hôm nay", "Nguyên liệu", "Người làm hôm nay", "Hiệu quả hôm nay", "Thời tiết ngày mai"]],
    ["cuoi", "Cuối buổi", ["Cần làm bây giờ", "Thời tiết ngày mai", "Hiệu quả hôm nay", "Nguyên liệu", "Việc giao hôm nay", "Người làm hôm nay"]],
  ] as const)("pha %s theo read_at giờ Việt Nam: chip %s và thứ tự khối", async (pha, chip, thuTu) => {
    mo({ lucDoc: LUC[pha] });
    expect((await screen.findAllByText(chip)).length).toBeGreaterThan(0);
    expect(thuTuTieuDe()).toEqual(thuTu);
  });

  it("đọc ngày bán từ backend: chấm công và báo nghỉ theo sale_date", async () => {
    const calls = mo();
    await waitFor(() => expect(doc(calls, "/leave-notices")).toHaveLength(1));
    expect([...doc(calls, "/attendance-days")[0].url.searchParams]).toEqual([["from", NGAY], ["to", NGAY]]);
    expect(doc(calls, "/leave-notices")[0].url.searchParams.get("from")).toBe(NGAY);
    expect(doc(calls, "/owner-period-summary")[0].url.searchParams.get("period")).toBe("day");
  });

  it("Cần làm bây giờ theo luật: việc hạn hôm nay chỉ nhắc từ pha đang bán, gợi ý mua chỉ ở cuối buổi", async () => {
    mo({ lucDoc: LUC.truoc });
    const vung = within(await screen.findByRole("region", { name: "Cần làm bây giờ" }));
    await vung.findByText("Chưa tick có đi làm cho 1 người");
    expect(vung.getByText("1 báo nghỉ chưa xem")).toBeTruthy();
    expect(vung.getByText("1 nguyên liệu cần kiểm tra")).toBeTruthy();
    expect(vung.queryByText("1 việc hạn hôm nay chưa xong")).toBeNull();
    expect(vung.queryByText("Gợi ý mua cho mai: 1 thứ")).toBeNull();
    cleanup();
    mo({ lucDoc: LUC.cuoi });
    const cuoi = within(await screen.findByRole("region", { name: "Cần làm bây giờ" }));
    await cuoi.findByText("1 việc hạn hôm nay chưa xong");
    expect(cuoi.getByText("Gợi ý mua cho mai: 1 thứ")).toBeTruthy();
    expect(cuoi.getByRole("link", { name: "Xem: Gợi ý mua cho mai: 1 thứ" }).getAttribute("href")).toBe("#s-nl");
  });

  it("tick có đi làm: hai lần gửi nhanh chỉ một lời ghi, rồi đọc lại chấm công", async () => {
    const calls = mo();
    fireEvent.click(await screen.findByRole("button", { name: "Tick có đi làm Hoa hôm nay" }));
    const form = screen.getByRole("form", { name: "Tick có đi làm Hoa ngày 12/12/2026" });
    const truoc = doc(calls, "/attendance-days").length;
    fireEvent.submit(form); fireEvent.submit(form);
    await waitFor(() => expect(doc(calls, "/attendance-days").length).toBeGreaterThan(truoc));
    expect(ghi(calls)).toHaveLength(1);
    expect(ghi(calls)[0]).toMatchObject({ path: "/attendance-days", body: { worker_person_id: 3, work_date: NGAY } });
  });

  it("Đã biết báo nghỉ: một lời ghi rồi đọc lại báo nghỉ", async () => {
    const calls = mo();
    const nut = await screen.findByRole("button", { name: "Đã biết báo nghỉ của Hoa ngày 15/12/2026" });
    fireEvent.click(nut); fireEvent.click(nut);
    await waitFor(() => expect(doc(calls, "/leave-notices")).toHaveLength(2));
    expect(ghi(calls).map((g) => g.path)).toEqual(["/leave-notices/5/acknowledge"]);
  });

  it("đọc lại lỗi thì giữ bản cũ kèm mốc và nút Đọc lại", async () => {
    mo({ doc: (g, lan) => g.path === "/owner-overview" && lan > 1
      ? { status: 500, body: { code: "internal", message: "x" } } : undefined });
    await screen.findByRole("heading", { level: 1, name: "Quản lý hôm nay" });
    await waitFor(() => expect((screen.getByRole("button", { name: "Đọc lại" }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại" }));
    const bao = await screen.findByRole("alert");
    expect(bao.textContent).toContain("Chưa đọc lại được ngày bán");
    expect(bao.textContent).toContain("Đang giữ bản đọc lúc");
    expect(screen.getByRole("region", { name: "Người làm hôm nay" })).toBeTruthy();
  });

  it("không có khối Xin tạm ứng, Bố trí trạm chỉ câu luật không tên người, khối chờ backend chưa hiện", async () => {
    mo();
    const vung = within(await screen.findByRole("region", { name: "Người làm hôm nay" }));
    const luat = vung.getByText(/Người đứng quầy không đi giao/);
    expect(luat.textContent).not.toMatch(/Hoa|Mai/);
    expect(screen.queryByText(/tạm ứng/i)).toBeNull();
    for (const ten of ["Nhịp ngày", "Ghi nhanh", "Cuối buổi"]) {
      expect(screen.queryByRole("heading", { level: 2, name: ten })).toBeNull();
    }
  });
});

describe("QLN-11 — giờ đến phía chủ quán", () => {
  it("TheNguoi đọc tin giờ đến của ngày bán: chưa xác nhận kèm Nhắc lại, đã xác nhận thì không", async () => {
    const calls = mo();
    const vung = within(await screen.findByRole("region", { name: "Người làm hôm nay" }));
    expect(await vung.findByText(/Hẹn 05:30 · Đã gửi 20:00 · Chưa xác nhận/)).toBeTruthy();
    expect(vung.getByText(/Đã xác nhận 21:00/)).toBeTruthy();
    expect(vung.getByRole("button", { name: "Nhắc lại giờ đến cho Hoa" })).toBeTruthy();
    expect(vung.queryByRole("button", { name: "Nhắc lại giờ đến cho Mai" })).toBeNull();
    expect(doc(calls, "/arrival-notices")[0].url.searchParams.get("work_date")).toBe(NGAY);
  });

  it("Nhắc lại: bấm hai lần chỉ một lời gọi, gửi lại đúng giờ hẹn với dấu mới, rồi đọc lại", async () => {
    const calls = mo();
    const nut = await screen.findByRole("button", { name: "Nhắc lại giờ đến cho Hoa" });
    const truoc = doc(calls, "/arrival-notices").length;
    fireEvent.click(nut); fireEvent.click(nut);
    await waitFor(() => expect(doc(calls, "/arrival-notices").length).toBeGreaterThan(truoc));
    expect(ghi(calls)).toHaveLength(1);
    expect(ghi(calls)[0]).toMatchObject({ path: "/arrival-notices",
      body: { worker_person_id: 3, work_date: NGAY, arrive_at: "2026-12-11T22:30:00Z" } });
    expect((ghi(calls)[0].body as { submission_code: string }).submission_code).toMatch(/^[0-9a-f-]{36}$/);
    expect(await screen.findByText("Đã nhắc lại giờ đến cho Hoa.")).toBeTruthy();
  });

  it("Gửi giờ đến: mặc định ngày mai, mỗi người một lời gọi, bấm lặp không gửi thêm, rồi đọc lại", async () => {
    const calls = mo();
    fireEvent.click(await screen.findByRole("button", { name: "Gửi giờ đến" }));
    const hop = within(await screen.findByRole("dialog", { name: "Gửi giờ đến" }));
    expect((hop.getByRole("combobox", { name: "Cho ngày" }) as HTMLSelectElement).value).toBe("2026-12-13");
    await waitFor(() => expect(doc(calls, "/arrival-notices").some((g) => g.url.searchParams.get("work_date") === "2026-12-13")).toBe(true));
    fireEvent.change(hop.getByLabelText("Giờ đến của Hoa"), { target: { value: "05:15" } });
    fireEvent.change(hop.getByLabelText("Giờ đến của Mai"), { target: { value: "05:45" } });
    const nut = hop.getByRole("button", { name: "Gửi cho 2 người" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await screen.findByText("Đã gửi giờ đến ngày 13/12/2026 cho 2 người.")).toBeTruthy();
    expect(ghi(calls).map((g) => g.body)).toMatchObject([
      { worker_person_id: 3, work_date: "2026-12-13", arrive_at: "2026-12-13T05:15:00+07:00" },
      { worker_person_id: 4, work_date: "2026-12-13", arrive_at: "2026-12-13T05:45:00+07:00" },
    ]);
    const dau = ghi(calls).map((g) => (g.body as { submission_code: string }).submission_code);
    expect(new Set(dau).size).toBe(2);
    expect(screen.queryByRole("dialog", { name: "Gửi giờ đến" })).toBeNull();
  });

  it("mất phản hồi: báo chưa rõ, không gửi lại ngầm; Gửi lại dùng đúng dấu cũ cho đúng người", async () => {
    let lan = 0;
    const calls = mo({ ghi: () => (++lan === 1 ? "mat" : undefined) });
    fireEvent.click(await screen.findByRole("button", { name: "Gửi giờ đến" }));
    const hop = within(await screen.findByRole("dialog", { name: "Gửi giờ đến" }));
    fireEvent.change(hop.getByLabelText("Giờ đến của Hoa"), { target: { value: "05:15" } });
    fireEvent.click(hop.getByRole("button", { name: "Gửi cho 1 người" }));
    expect(await hop.findByText("Chưa rõ tin đã tới chưa. Bấm Gửi lại để gửi đúng tin này.")).toBeTruthy();
    expect(ghi(calls)).toHaveLength(1);
    fireEvent.click(hop.getByRole("button", { name: "Gửi lại" }));
    await waitFor(() => expect(ghi(calls)).toHaveLength(2));
    expect(ghi(calls)[1].body).toEqual(ghi(calls)[0].body);
  });

  it("lời từ chối có field gắn đúng ô giờ của người ấy", async () => {
    mo({ ghi: () => ({ status: 400, body: { code: "invalid_request", message: "x", field: "work_date" } }) });
    fireEvent.click(await screen.findByRole("button", { name: "Gửi giờ đến" }));
    const hop = within(await screen.findByRole("dialog", { name: "Gửi giờ đến" }));
    fireEvent.change(hop.getByLabelText("Giờ đến của Hoa"), { target: { value: "05:15" } });
    fireEvent.click(hop.getByRole("button", { name: "Gửi cho 1 người" }));
    const loi = await hop.findByText("Ngày này đã qua, không gửi giờ đến được.");
    expect(hop.getByLabelText("Giờ đến của Hoa").getAttribute("aria-describedby")).toBe(loi.id);
  });

  it("thông báo mỗi giờ: báo khi reminder_count tăng so với số đã báo trên máy, không báo lại cùng số", async () => {
    mo();
    expect(await screen.findByText(/Hoa chưa xác nhận giờ đến 05:30 ngày 12\/12\/2026 — đã gửi 2 giờ trước/)).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem("gio-den-da-bao")!)).toEqual({ 21: 2 });
    cleanup();
    mo();
    await screen.findByText(/Hẹn 05:30 · Đã gửi/);
    expect(screen.queryByText(/chưa xác nhận giờ đến 05:30/)).toBeNull();
    cleanup();
    mo({ doc: (g) => g.path === "/arrival-notices" ? { status: 200, body: { ...gioDen, arrival_notices: [tinGio({ reminder_count: 3 })] } } : undefined });
    expect(await screen.findByText(/đã gửi 3 giờ trước/)).toBeTruthy();
  });
});

describe("QLN-12 — thời tiết", () => {
  const ngayCo = (d: string, w: Record<string, unknown>) => ({ status: 200, body: { sale_date: d, read_at: LUC.truoc,
    weather_day: { sale_date: d, person_id: 1, person_name: "Chủ", recorded_at: "2026-12-11T13:15:00Z", note: null, ...w } } });

  it("tick nhiều ô và ghi thêm: bấm Lưu hai lần chỉ một PUT cho ngày mai, đúng tập theo thứ tự cố định, rồi đọc lại", async () => {
    const calls = mo();
    const form = within(await screen.findByRole("form", { name: "Thời tiết ngày mai" }));
    expect(form.getByText("Mai 13/12/2026 trời thế nào?")).toBeTruthy();
    fireEvent.click(form.getByRole("checkbox", { name: "Rét" }));
    fireEvent.click(form.getByRole("checkbox", { name: "Mưa" }));
    fireEvent.change(form.getByLabelText("Ghi thêm (không bắt buộc)"), { target: { value: "Mưa nhẹ buổi sáng" } });
    const truoc = doc(calls, "/weather-days/2026-12-13").length;
    const nut = form.getByRole("button", { name: "Lưu" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await form.findByText(/Đã ghi thời tiết ngày 13\/12\/2026 lúc 20:15/)).toBeTruthy();
    expect(ghi(calls)).toHaveLength(1);
    expect(ghi(calls)[0]).toMatchObject({ method: "PUT", path: "/weather-days/2026-12-13",
      body: { codes: ["mua", "ret"], note: "Mưa nhẹ buổi sáng" } });
    expect(doc(calls, "/weather-days/2026-12-13").length).toBeGreaterThan(truoc);
  });

  it("form hiện đúng điều đã ghi cho mai; bỏ hết ô và xoá ghi thêm thì gửi tập rỗng và note null", async () => {
    const calls = mo({ doc: (g) => g.path === "/weather-days/2026-12-13" ? ngayCo("2026-12-13", { codes: ["nom"], note: "ẩm" }) : undefined });
    const form = within(await screen.findByRole("form", { name: "Thời tiết ngày mai" }));
    await waitFor(() => expect(form.getByRole("checkbox", { name: "Nồm" }).getAttribute("aria-checked")).toBe("true"));
    expect((form.getByLabelText("Ghi thêm (không bắt buộc)") as HTMLInputElement).value).toBe("ẩm");
    fireEvent.click(form.getByRole("checkbox", { name: "Nồm" }));
    fireEvent.change(form.getByLabelText("Ghi thêm (không bắt buộc)"), { target: { value: "  " } });
    fireEvent.click(form.getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(ghi(calls)).toHaveLength(1));
    expect(ghi(calls)[0].body).toEqual({ codes: [], note: null });
  });

  it("lời từ chối field note gắn vào ô Ghi thêm", async () => {
    mo({ ghi: () => ({ status: 400, body: { code: "invalid_request", message: "x", field: "note" } }) });
    const form = within(await screen.findByRole("form", { name: "Thời tiết ngày mai" }));
    fireEvent.change(form.getByLabelText("Ghi thêm (không bắt buộc)"), { target: { value: "x" } });
    fireEvent.click(form.getByRole("button", { name: "Lưu" }));
    const loi = await form.findByText("Ghi thêm cần có chữ, tối đa 200 ký tự.");
    expect(form.getByLabelText("Ghi thêm (không bắt buộc)").getAttribute("aria-describedby")).toBe(loi.id);
  });

  it("dải Hôm nay đầu Việc giao hiện điều đã tick hôm qua cho ngày bán hiện tại; chưa ghi thì không hiện", async () => {
    mo({ doc: (g) => g.path === "/weather-days/" + NGAY ? ngayCo(NGAY, { codes: ["mua", "gio_to"], note: "mưa nhẹ" }) : undefined });
    const viec = within(await screen.findByRole("region", { name: "Việc giao hôm nay" }));
    const dai = await viec.findByRole("group", { name: "Thời tiết hôm nay" });
    expect(dai.textContent).toContain("Hôm nay: Mưa, Gió to");
    expect(dai.textContent).toContain("Chủ quán ghi lúc 20:15 ngày 11/12/2026 · “mưa nhẹ”");
    cleanup();
    const calls = mo();
    await waitFor(() => expect(doc(calls, "/weather-days/" + NGAY)).toHaveLength(1));
    expect(screen.queryByRole("group", { name: "Thời tiết hôm nay" })).toBeNull();
  });
});
