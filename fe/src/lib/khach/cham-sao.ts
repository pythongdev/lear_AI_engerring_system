"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

// T-522 (ADR-173 điểm 2 · 3 · 4): khách chấm sao cho phiên bàn của mình ở trang QR.
// Máy giữ hai thứ trong localStorage, khuôn như don-tren-may.ts — hỏng hay bị chặn thì coi như rỗng, không chặn trang:
//   * khoá máy device_key: UUID v4 chữ thường sinh lần đầu — đó là "một điện thoại" (ADR-173 điểm 3);
//   * mã chấm rating_ref của phiên theo mã bàn (ADR-173 điểm 2), kèm mốc nhanSau khi máy vừa gửi lượt gọi QR.
export type TrangThaiCham = components["schemas"]["TableSessionRatingStatus"];
export type MaDaGiu = { ref: string; nhanSau?: number };

const KHOA_MAY = "may-cham-sao";
const KHOA_MA = "ma-cham-sao";
const TOI_DA_BAN = 20;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const REF = /^[0-9a-f]{32}$/;

function uuidMoi(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID().toLowerCase();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function khoaMay(): string {
  try {
    const co = window.localStorage.getItem(KHOA_MAY);
    if (co && UUID.test(co)) return co;
    const moi = uuidMoi();
    window.localStorage.setItem(KHOA_MAY, moi);
    return moi;
  } catch { return uuidMoi(); }
}

function docTatCa(): Record<string, MaDaGiu> {
  try {
    const v: unknown = JSON.parse(window.localStorage.getItem(KHOA_MA) ?? "{}");
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    const ra: Record<string, MaDaGiu> = {};
    for (const [ban, g] of Object.entries(v as Record<string, unknown>)) {
      const x = g as Partial<MaDaGiu> | null;
      if (x && typeof x.ref === "string" && REF.test(x.ref)) ra[ban] = typeof x.nhanSau === "number" ? { ref: x.ref, nhanSau: x.nhanSau } : { ref: x.ref };
    }
    return ra;
  } catch { return {}; }
}
function ghiTatCa(ds: Record<string, MaDaGiu>, banMoi: string) {
  try {
    // Bàn vừa ghi đứng cuối; quá TOI_DA_BAN thì bỏ bàn ghi lâu nhất.
    const { [banMoi]: g, ...con } = ds;
    const sx = Object.entries({ ...con, ...(g ? { [banMoi]: g } : {}) }).slice(-TOI_DA_BAN);
    window.localStorage.setItem(KHOA_MA, JSON.stringify(Object.fromEntries(sx)));
  } catch { /* máy không cho ghi: bỏ qua */ }
}

export function maChamDaGiu(ban: string): MaDaGiu | null {
  return docTatCa()[ban] ?? null;
}
export function ghiMaCham(ban: string, ref: string) {
  ghiTatCa({ ...docTatCa(), [ban]: { ref } }, ban);
}
// Máy vừa gửi lượt gọi QR thành công: lần đọc progress SAU mốc này cho biết phiên của máy — nhận mã ấy.
export function choNhanMaMoi(ban: string, luc = Date.now()) {
  const ds = docTatCa();
  if (!ds[ban]) return;
  ghiTatCa({ ...ds, [ban]: { ref: ds[ban].ref, nhanSau: luc } }, ban);
}

// Luật thay mã đã giữ — chủ repo chọn 2026-12-22 "Giữ cũ tới khi hết hạn" (work/backlog.md T-522):
// chưa giữ mã ⇒ nhận mã progress; máy vừa gửi lượt và progress đã đọc lại sau đó ⇒ nhận mã progress; mã đã giữ hết hạn
// (can_rate false) hay không còn (table_session_not_found) mà progress có mã khác ⇒ nhận mã progress; còn lại giữ mã cũ.
// FE không suy hạn: "hết hạn" chỉ là can_rate của backend.
export function chonMa(giu: MaDaGiu | null, maTienDo: string | null, docTienDoLuc: number, cu: { conHan: boolean | null; khongCon: boolean }): string | null {
  if (!giu) return maTienDo;
  if (!maTienDo || maTienDo === giu.ref) return giu.ref;
  if (giu.nhanSau !== undefined && docTienDoLuc > giu.nhanSau) return maTienDo;
  if (cu.khongCon || cu.conHan === false) return maTienDo;
  return giu.ref;
}

export class LoiCham extends Error {
  constructor(readonly failure: ApiFailure) { super("Chưa đọc được trạng thái chấm sao."); }
}
const khoa = (ref: string, may: string) => ["table-session-ratings", ref, may] as const;

export function useTrangThaiCham(ref: string | null, may: string | null) {
  const api = useApi();
  return useQuery<TrangThaiCham, LoiCham>({
    queryKey: khoa(ref ?? "", may ?? ""),
    enabled: !!ref && !!may,
    retry: false,
    queryFn: async () => {
      const r = await call(api.GET("/table-session-ratings/{rating_ref}", { params: { path: { rating_ref: ref! }, query: { device_key: may! } } }));
      if (!r.ok) throw new LoiCham(r.failure);
      return r.data;
    },
  });
}

// Gửi một lượt; sau ghi chỉ invalidate rồi đọc lại (ADR-102 điểm 2) — không lấy số từ phản hồi POST.
export function useChamSao(ref: string | null, may: string | null) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation<"ok" | ApiFailure, never, number>({
    mutationFn: async (stars) => {
      const r = await call(api.POST("/table-session-ratings", { body: { rating_ref: ref!, device_key: may!, stars } }));
      await qc.invalidateQueries({ queryKey: khoa(ref ?? "", may ?? "") });
      return r.ok ? "ok" : r.failure;
    },
  });
}
