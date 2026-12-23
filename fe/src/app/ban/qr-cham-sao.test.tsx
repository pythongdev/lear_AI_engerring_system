// T-522 (ADR-173 điểm 2 · 3 · 4): khối "Chấm bữa ăn" ở /ban/[ma]. Mã chấm rating_ref lấy từ progress (useTheoDoi, không gọi
// progress thêm), giữ trong localStorage theo mã bàn; khoá máy device_key là UUID v4 chữ thường giữ trong localStorage.
// Luật thay mã đã giữ — chủ repo chọn 2026-12-22 "Giữ cũ tới khi hết hạn": giữ mã cũ khi nó còn can_rate và máy chưa gửi lượt
// gọi QR ở phiên mới; mã cũ hết hạn, không còn (table_session_not_found) hay máy gửi lượt ở phiên mới thì nhận mã mới.
// Claude viết TRƯỚC code (A1, A2 của T-522).
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { ghiMaCham, khoaMay, maChamDaGiu } from "@/lib/khach/cham-sao";
import { useNhapKhach } from "@/lib/nhap-khach";

import BanPage from "./[ma]/page";
import { QR_BAN_3, UUID, clientBackend, serverBackend, type Goi } from "./mau-khach";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ban/x",
  useSearchParams: () => new URLSearchParams(),
}));
beforeEach(() => window.localStorage.clear());
afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); window.localStorage.clear(); });

const BAN = "ma-cham";
const CU = "a".repeat(32);
const MOI = "b".repeat(32);
const phien = (rating_ref: string) => ({ table_label: "3", read_at: "2026-12-22T01:00:00Z", session: { tables: ["3"], items: [], lines: [],
  lines_total_vnd: 0, served_amount_vnd: 0, pending_lines: [], orders_ahead: null, rounds: [], rating_ref } });
const KHONG_PHIEN = { table_label: "3", read_at: "2026-12-22T01:00:00Z", session: null };
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const tuChoi = (status: number, code: string) => json(status, { code, message: "x" });
const LUOT_XONG = { status: 201, body: { sales_order_id: 70, table_session_id: 9, dining_table_id: 3, channel_code: "qr_table", status: "in_progress", total_vnd: 10000, lines: [] } };

type TrangThai = { can_rate: boolean; my_stars: number | null } | Response;
// progress: trả tienDo() mỗi lần đọc. GET ratings: trangThai(ref) theo mã. POST ratings: cham(body, lần) — mặc định 201.
async function mo({ tienDo, trangThai, cham }: {
  tienDo: () => unknown;
  trangThai?: (ref: string) => TrangThai;
  cham?: (body: Record<string, unknown>, lan: number) => Response | Promise<Response>;
}) {
  serverBackend(QR_BAN_3);
  const trang = await BanPage({ params: Promise.resolve({ ma: BAN }) });
  const b = clientBackend(undefined, () => LUOT_XONG);
  const goi: Goi[] = [];
  let lanCham = 0;
  const fetch = async (req: Request) => {
    const url = new URL(req.url);
    const path = url.pathname.replace(/^\/api/, "");
    if (path.endsWith("/progress")) { goi.push({ method: "GET", path, body: undefined }); return json(200, tienDo()); }
    if (path.startsWith("/table-session-ratings")) {
      const text = await req.text();
      const body = text ? JSON.parse(text) : undefined;
      goi.push({ method: req.method, path: path + url.search, body });
      if (req.method === "POST") return cham ? cham(body, ++lanCham) : json(201, { stars: body.stars, created_at: "2026-12-22T01:00:00Z" });
      const ref = path.split("/").pop()!;
      const t = trangThai ? trangThai(ref) : { can_rate: true, my_stars: null };
      return t instanceof Response ? t : json(200, t);
    }
    return b.fetch(req);
  };
  render(<ApiProvider fetch={fetch}>{trang}</ApiProvider>);
  return { goi, b };
}
const nhom = () => screen.findByRole("group", { name: "Chấm bữa ăn" });
const chamDi = (g: Goi[]) => g.filter((x) => x.method === "POST" && x.path === "/table-session-ratings");
const docCham = (g: Goi[]) => g.filter((x) => x.method === "GET" && x.path.startsWith("/table-session-ratings/"));
const doi = () => new Promise((r) => setTimeout(r, 30));

it("A1: bấm 4 sao gửi đúng một POST với mã đã giữ và khoá máy; hiện bạn đã chấm; chấm lại gửi số mới", async () => {
  let sao: number | null = null;
  const { goi } = await mo({ tienDo: () => phien(CU), trangThai: () => ({ can_rate: true, my_stars: sao }),
    cham: async (body) => { await doi(); sao = body.stars as number; return json(201, { stars: sao, created_at: "2026-12-22T01:00:00Z" }); } });
  const g = await nhom();
  const bon = within(g).getByRole("button", { name: "Chấm 4 sao" });
  expect(within(g).getAllByRole("button", { name: /^Chấm \d sao$/ })).toHaveLength(5);
  // Hai lần bấm liền (bấm lặp) chỉ một lời gọi.
  fireEvent.click(bon); fireEvent.click(bon);
  fireEvent.click(within(g).getByRole("button", { name: "Chấm 5 sao" }));
  expect(await screen.findByText(/Bạn đã chấm 4 sao/)).toBeTruthy();
  expect(chamDi(goi)).toHaveLength(1);
  const may = khoaMay();
  expect(may).toMatch(UUID);
  expect(chamDi(goi)[0].body).toEqual({ rating_ref: CU, device_key: may, stars: 4 });
  // Đọc lại sau ghi bằng đường GET có device_key — không lấy số từ phản hồi POST.
  expect(docCham(goi).at(-1)!.path).toBe(`/table-session-ratings/${CU}?device_key=${may}`);
  expect(maChamDaGiu(BAN)?.ref).toBe(CU);

  fireEvent.click(within(await nhom()).getByRole("button", { name: "Chấm 2 sao" }));
  expect(await screen.findByText(/Bạn đã chấm 2 sao/)).toBeTruthy();
  expect(chamDi(goi)).toHaveLength(2);
  expect(chamDi(goi)[1].body).toEqual({ rating_ref: CU, device_key: may, stars: 2 });
  expect(within(await nhom()).getByRole("button", { name: "Chấm 2 sao" }).getAttribute("aria-pressed")).toBe("true");
});

it("A1: sau ghi chỉ đọc lại, hiện số của lần đọc lại chứ không số của phản hồi POST", async () => {
  // Backend nhận 4 nhưng lần đọc lại báo 3 (máy khác đã thay?) — màn phải hiện 3: số do server đọc lại.
  let sau = false;
  await mo({ tienDo: () => phien(CU), trangThai: () => ({ can_rate: true, my_stars: sau ? 3 : null }),
    cham: () => { sau = true; return json(201, { stars: 4, created_at: "2026-12-22T01:00:00Z" }); } });
  fireEvent.click(within(await nhom()).getByRole("button", { name: "Chấm 4 sao" }));
  expect(await screen.findByText(/Bạn đã chấm 3 sao/)).toBeTruthy();
  expect(screen.queryByText(/Bạn đã chấm 4 sao/)).toBeNull();
});

it("A2: can_rate false thì không có khối chấm", async () => {
  const { goi } = await mo({ tienDo: () => phien(CU), trangThai: () => ({ can_rate: false, my_stars: 5 }) });
  await waitFor(() => expect(docCham(goi).length).toBeGreaterThan(0));
  await doi();
  expect(screen.queryByRole("group", { name: "Chấm bữa ăn" })).toBeNull();
});

it("A2: POST bị từ chối table_session_feedback_closed thì báo hết hạn bằng tiếng Việt", async () => {
  let het = false;
  await mo({ tienDo: () => phien(CU), trangThai: () => ({ can_rate: !het, my_stars: null }),
    cham: () => { het = true; return tuChoi(409, "table_session_feedback_closed"); } });
  fireEvent.click(within(await nhom()).getByRole("button", { name: "Chấm 5 sao" }));
  expect(await screen.findByText(/hết hạn chấm/i)).toBeTruthy();
  await doi();
  expect(screen.queryByRole("button", { name: "Chấm 5 sao" })).toBeNull();
});

it("A2: mất phản hồi khi gửi sao thì báo chưa rõ, không gửi lại ngầm", async () => {
  const { goi } = await mo({ tienDo: () => phien(CU), cham: () => { throw new TypeError("fetch failed"); } });
  fireEvent.click(within(await nhom()).getByRole("button", { name: "Chấm 4 sao" }));
  expect(await screen.findByText(/Chưa rõ/)).toBeTruthy();
  await doi();
  expect(chamDi(goi)).toHaveLength(1);
});

it("A2: không có rating_ref (bàn chưa có phiên, máy chưa giữ mã) thì không có khối và không đọc cửa chấm", async () => {
  const { goi } = await mo({ tienDo: () => KHONG_PHIEN });
  await waitFor(() => expect(goi.some((x) => x.path.endsWith("/progress"))).toBe(true));
  await doi();
  expect(screen.queryByRole("group", { name: "Chấm bữa ăn" })).toBeNull();
  expect(docCham(goi)).toHaveLength(0);
});

it("Giữ mã: phiên đã đóng (progress không còn phiên) vẫn chấm bằng mã đã giữ", async () => {
  ghiMaCham(BAN, CU);
  const { goi } = await mo({ tienDo: () => KHONG_PHIEN });
  fireEvent.click(within(await nhom()).getByRole("button", { name: "Chấm 5 sao" }));
  await waitFor(() => expect(chamDi(goi)).toHaveLength(1));
  expect(chamDi(goi)[0].body).toMatchObject({ rating_ref: CU, stars: 5 });
});

it("Giữ mã: bàn đã sang phiên mới mà mã cũ còn can_rate thì vẫn chấm phiên cũ, không ghi đè", async () => {
  ghiMaCham(BAN, CU);
  const { goi } = await mo({ tienDo: () => phien(MOI) });
  fireEvent.click(within(await nhom()).getByRole("button", { name: "Chấm 3 sao" }));
  await waitFor(() => expect(chamDi(goi)).toHaveLength(1));
  expect(chamDi(goi)[0].body).toMatchObject({ rating_ref: CU });
  expect(docCham(goi).every((x) => x.path.includes(CU))).toBe(true);
  expect(maChamDaGiu(BAN)?.ref).toBe(CU);
});

it("Giữ mã: mã cũ hết hạn (can_rate false) thì nhận mã của phiên mới", async () => {
  ghiMaCham(BAN, CU);
  const { goi } = await mo({ tienDo: () => phien(MOI), trangThai: (ref) => ({ can_rate: ref === MOI, my_stars: null }) });
  fireEvent.click(within(await nhom()).getByRole("button", { name: "Chấm 4 sao" }));
  await waitFor(() => expect(chamDi(goi)).toHaveLength(1));
  expect(chamDi(goi)[0].body).toMatchObject({ rating_ref: MOI });
  expect(maChamDaGiu(BAN)?.ref).toBe(MOI);
});

it("Giữ mã: mã cũ không còn (table_session_not_found) thì nhận mã của phiên mới", async () => {
  ghiMaCham(BAN, CU);
  await mo({ tienDo: () => phien(MOI), trangThai: (ref) => ref === CU ? tuChoi(404, "table_session_not_found") : { can_rate: true, my_stars: null } });
  await nhom();
  await waitFor(() => expect(maChamDaGiu(BAN)?.ref).toBe(MOI));
});

it("Giữ mã: máy gửi lượt gọi QR ở phiên mới thì nhận mã mới sau khi đọc lại progress", async () => {
  ghiMaCham(BAN, CU);
  let daGui = false;
  const { goi } = await mo({ tienDo: () => phien(MOI), trangThai: () => ({ can_rate: true, my_stars: null }),
    cham: (body) => json(201, { stars: body.stars, created_at: "2026-12-22T01:00:00Z" }) });
  await nhom();
  expect(maChamDaGiu(BAN)?.ref).toBe(CU);
  // Gửi một lượt gọi QR.
  fireEvent.click(screen.getByRole("button", { name: "Thêm Canh" }));
  const ngan = screen.queryByRole("dialog"); if (ngan) fireEvent.click(within(ngan).getByRole("button", { name: "Thêm vào giỏ" }));
  fireEvent.click(within(document.querySelector<HTMLElement>('[data-component="ThanhGio"]')!).getByRole("button", { name: "Xem lại" }));
  const gui = () => within(screen.getByRole("dialog", { name: /^Xem lại/ })).getByRole("button", { name: /Gửi bếp|vẫn gửi/ }) as HTMLButtonElement;
  await waitFor(() => expect(gui().disabled).toBe(false));
  fireEvent.click(gui());
  await screen.findByText(/Đã gửi lượt gọi/);
  daGui = true;
  await waitFor(() => expect(maChamDaGiu(BAN)?.ref).toBe(MOI));
  fireEvent.click(within(await nhom()).getByRole("button", { name: "Chấm 5 sao" }));
  await waitFor(() => expect(chamDi(goi)).toHaveLength(1));
  expect(daGui).toBe(true);
  expect(chamDi(goi)[0].body).toMatchObject({ rating_ref: MOI });
});

it("Mỗi ngôi sao là nút có nhãn trong nhóm có nhãn", async () => {
  await mo({ tienDo: () => phien(CU) });
  const g = await nhom();
  for (const n of [1, 2, 3, 4, 5]) expect(within(g).getByRole("button", { name: `Chấm ${n} sao` }).getAttribute("type")).toBe("button");
});
