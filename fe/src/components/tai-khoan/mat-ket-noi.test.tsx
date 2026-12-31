// T-615: đang mở trang của quán mà máy chủ không trả lời thì trang giữ nguyên, có lại thì tự về. Chỉ lời từ chối thật của
// máy chủ (401: hết hạn, bị khoá) mới đưa người ra khỏi trang.
import { useQueryClient } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState, type ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LayoutChuQuan from "@/app/chu-quan/layout";
import TrangVanHanh from "@/app/chu-quan/van-hanh/page";
import LayoutQuay from "@/app/quay/layout";
import TrangQuay from "@/app/quay/page";
import { ApiProvider } from "@/lib/api/provider";
import { UPSTREAM_UNREACHABLE_HEADER } from "@/lib/api/client";
import { KHOA_PHIEN } from "@/lib/auth/session";

import { KhungTheoVai } from "./khung-theo-vai";

const replace = vi.fn();
let duong = "/quay";
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, push: vi.fn() }), usePathname: () => duong, useSearchParams: () => new URLSearchParams() }));

beforeEach(() => { replace.mockReset(); duong = "/quay"; });
afterEach(cleanup);

const nguoiQuay = { person_id: 7, display_name: "Lan", role_code: "quay", is_owner: false, must_change_password: false, counter_duty_id: 4, google_linked: false };
const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });
const KHONG_TOI = () => new Response("", { status: 502, headers: { [UPSTREAM_UNREACHABLE_HEADER]: "1" } });
const CHU_KHONG_TOI = /Không nối được máy chủ/;

/** Ô nhập giữ chữ đang gõ: trang bị tháo rồi dựng lại thì chữ mất. */
function Man() {
  const qc = useQueryClient();
  const [chu, setChu] = useState("");
  return <>
    <input aria-label="Nháp" value={chu} onChange={(e) => setChu(e.target.value)} />
    <button onClick={() => void qc.invalidateQueries({ queryKey: KHOA_PHIEN })}>Đọc lại phiên</button>
  </>;
}
const nhap = () => screen.queryByRole<HTMLInputElement>("textbox", { name: "Nháp" });

describe("KhungTheoVai đọc lại phiên", () => {
  let tra: () => Response | Promise<Response>;
  let lan = 0;
  function mo() {
    lan = 0;
    render(<ApiProvider fetch={async (r) => {
      if (!new URL(r.url).pathname.endsWith("/sessions/current")) return json(200, {});
      lan++;
      return tra();
    }}><KhungTheoVai khung="/quay"><Man /></KhungTheoVai></ApiProvider>);
  }
  async function moRoiHong(hong: typeof tra) {
    tra = () => json(200, nguoiQuay);
    mo();
    fireEvent.change(await screen.findByRole("textbox", { name: "Nháp" }), { target: { value: "2 giò cho bàn 5" } });
    tra = hong;
    const truoc = lan;
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại phiên" }));
    await waitFor(() => expect(lan).toBe(truoc + 1));
    await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  }

  it.each([
    ["tầng chuyển tiếp không tới được máy chủ", KHONG_TOI],
    ["trình duyệt mất mạng", () => Promise.reject(new TypeError("Failed to fetch"))],
    ["máy chủ đang tắt, trả 500", () => json(500, { code: "internal_error" })],
    ["trả lời lạ hình", () => new Response("<html>", { status: 504 })],
  ])("%s: trang và chữ đang gõ giữ nguyên, có lại thì lấy phiên mới", async (_ten, hong) => {
    await moRoiHong(hong);
    expect(nhap()?.value).toBe("2 giò cho bàn 5");
    expect(screen.getByText(/Lan · đang đứng quầy/)).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(replace).not.toHaveBeenCalled();

    tra = () => json(200, { ...nguoiQuay, counter_duty_id: 0 });
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại phiên" }));
    await waitFor(() => expect(screen.queryByText(/đang đứng quầy/)).toBeNull());
    expect(nhap()?.value).toBe("2 giò cho bàn 5");
  });

  it("phiên hết hạn hay bị khoá (401): về trang đăng nhập, không giữ trang", async () => {
    await moRoiHong(() => json(401, { code: "unauthenticated" }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/nhan-vien/dang-nhap"));
    expect(nhap()).toBeNull();
  });

  it("mất kết nối rồi mới hết hạn: lần đọc tới được máy chủ vẫn đưa về trang đăng nhập", async () => {
    await moRoiHong(KHONG_TOI);
    expect(nhap()).not.toBeNull();
    tra = () => json(401, { code: "unauthenticated" });
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại phiên" }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/nhan-vien/dang-nhap"));
    expect(nhap()).toBeNull();
  });

  it("máy chủ từ chối bằng mã khác: bày lời từ chối thay cho trang", async () => {
    await moRoiHong(() => json(403, { code: "owner_only" }));
    expect((await screen.findByRole("alert")).textContent).toBeTruthy();
    expect(nhap()).toBeNull();
  });

  it.each([["không tới được máy chủ", KHONG_TOI, CHU_KHONG_TOI], ["máy chủ trả 500", () => json(500, { code: "internal_error" }), /./]] as const)(
    "mở trang lần đầu mà %s: báo lỗi, không bày trang trắng", async (_ten, hong, chu) => {
      tra = hong;
      mo();
      expect((await screen.findByRole("alert")).textContent).toMatch(chu);
      expect(nhap()).toBeNull();
      expect(replace).not.toHaveBeenCalled();
    });
});

describe("đang phục vụ thì mất máy chủ, người đứng quầy quay lại cửa sổ", () => {
  let song = true, conPhien = true, docPhien = 0;
  let dongLuong: (() => void)[] = [];
  const bang = {
    sale_date: "2025-02-03", read_at: "2025-02-03T03:17:29Z", empty_tables: [{ dining_table_id: 6, label: "6" }], queue: [], cleaning_tables: [], serve_history: [],
    sessions: [{ table_session_id: 28, session_status: "serving", service_group: "serving", tables: [{ dining_table_id: 5, label: "5" }], order_total_vnd: 25000, served_amount_vnd: 0,
      lines_total_vnd: 25000, first_order_at: "2025-02-03T03:10:00Z", last_served_at: null, awaiting_payment_since: null, lines: [], rounds: [], cancelled_items: [],
      items: [{ menu_component_id: 81, component_name: "Giò", filling_option_ids: [], options: [], extra_filling: false, ordered: 1, served: 0, missing: 1 }] }],
  };
  const THAN: Record<string, unknown> = {
    "/sessions/current": nguoiQuay, "/service-board": bang, "/dining-tables": { tables: [] }, "/order-callbacks": { callbacks: [] },
    "/counter/queue": { read_at: bang.read_at, poll_interval_seconds: 20, paused_since: null, blind_since: null, orders: [], active_orders: [] },
    "/production-board": { read_at: bang.read_at, poll_interval_seconds: 20, rows: [] }, "/counter/station-jobs": { jobs: [], batches: [] },
    "/table-sessions/feedback": { sale_date: bang.sale_date, read_at: bang.read_at, sessions: [] }, "/preorder-releases": { released_order_ids: [] },
  };
  async function backend(r: Request) {
    const path = new URL(r.url).pathname.replace(/^\/api/, "");
    if (!song) return KHONG_TOI();
    if (path === "/sessions/current") docPhien++;
    if (!conPhien) return json(401, { code: "unauthenticated" });
    if (path !== "/counter/events") return path in THAN ? json(200, THAN[path]) : json(404, { code: "khong_can_trong_test" });
    let c!: ReadableStreamDefaultController<Uint8Array>;
    const luong = new ReadableStream<Uint8Array>({ start(x) { c = x; } });
    dongLuong.push(() => c.close());
    c.enqueue(new TextEncoder().encode("event: hello\ndata: {}\n\n"));
    return new Response(luong, { status: 200, headers: { "content-type": "text/event-stream" } });
  }
  const quayLaiCuaSo = () => act(async () => { window.dispatchEvent(new Event("visibilitychange")); await new Promise((x) => setTimeout(x, 20)); });
  async function matMayChu() {
    song = false;
    await act(async () => { dongLuong.splice(0).forEach((dong) => dong()); await new Promise((x) => setTimeout(x, 0)); });
  }
  beforeEach(() => { song = true; conPhien = true; docPhien = 0; dongLuong = []; });

  const cacTrang: [string, string, ReactElement, RegExp, RegExp][] = [
    ["/chu-quan/van-hanh", "/chu-quan/van-hanh", <LayoutChuQuan key="a"><TrangVanHanh /><Man /></LayoutChuQuan>, /Đang nối lại…/, /Đang nhận tín hiệu/],
    ["/quay", "/quay", <LayoutQuay key="b"><TrangQuay /><Man /></LayoutQuay>, /Mất kết nối trực tiếp/, /Lan · đang đứng quầy/],
  ];
  it.each(cacTrang)("%s: trang giữ nguyên, có máy chủ thì tự về, không phải bấm gì", async (_ten, duongDan, trang, chuMat, chuCo) => {
    duong = duongDan;
    render(<ApiProvider fetch={backend}>{trang}</ApiProvider>);
    await screen.findByText(chuCo);
    fireEvent.change(await screen.findByRole("textbox", { name: "Nháp" }), { target: { value: "nháp" } });
    const vanHanh = duongDan === "/chu-quan/van-hanh";
    if (vanHanh) await screen.findByRole("button", { name: "Gọi hộ khách mới" });

    await matMayChu();
    await quayLaiCuaSo();
    expect(await screen.findByText(chuMat)).toBeTruthy();
    expect(nhap()?.value).toBe("nháp");
    if (vanHanh) {
      expect(screen.getByRole("group", { name: /^Bàn 0?5/ })).toBeTruthy();
      // Nút ghi cũng đứng yên: bấm lúc này thì cửa ấy tự nói chưa rõ kết quả.
      expect(screen.getByRole("button", { name: "Gọi hộ khách mới" })).toBeTruthy();
    }
    expect(screen.queryByText(CHU_KHONG_TOI)).toBeNull();

    const truoc = docPhien;
    song = true;
    await waitFor(() => expect(screen.queryByText(chuMat)).toBeNull(), { timeout: 4_000 });
    await waitFor(() => expect(docPhien).toBeGreaterThan(truoc));
    expect(screen.getByText(chuCo)).toBeTruthy();
    expect(nhap()?.value).toBe("nháp");
    expect(replace).not.toHaveBeenCalled();
  });

  it.each(cacTrang)("%s: phiên hết hạn trong lúc mất kết nối thì có máy chủ là tự về trang đăng nhập", async (_ten, duongDan, trang, _mat, chuCo) => {
    duong = duongDan;
    render(<ApiProvider fetch={backend}>{trang}</ApiProvider>);
    await screen.findByText(chuCo);
    await matMayChu();
    await quayLaiCuaSo();
    expect(nhap()).not.toBeNull();
    conPhien = false;
    song = true;
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/nhan-vien/dang-nhap"), { timeout: 4_000 });
    expect(nhap()).toBeNull();
  });
});
