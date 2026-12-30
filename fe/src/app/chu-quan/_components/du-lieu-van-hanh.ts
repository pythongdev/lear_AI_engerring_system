"use client";

import { useQuery } from "@tanstack/react-query";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { chuKyKeoMs, tuyChonKeo } from "@/lib/realtime/tin-hieu";

export type BangVanHanh = components["schemas"]["ServiceBoard"];
export type HangChoChuQuan = components["schemas"]["CounterQueue"];
export function useBangVanHanh() {
  const api = useApi();
  return useQuery({ queryKey: ["service-board"], queryFn: async (): Promise<BangVanHanh> => {
    const r = await call(api.GET("/service-board"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
export function useHangChoChuQuan() {
  const api = useApi();
  return useQuery({ queryKey: ["counter/queue"], ...tuyChonKeo(), queryFn: async (): Promise<HangChoChuQuan> => {
    const r = await call(api.GET("/counter/queue"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
/** Đơn chờ duyệt để quyết việc tiền. Lần đọc gần nhất lỗi thì React Query còn giữ bản cũ; bản ấy chỉ để bày, ở đây coi là chưa biết (VDB-04 A4). */
export const donChoChac = (hang: { isError: boolean; data?: HangChoChuQuan }) => hang.isError ? undefined : hang.data?.orders;
// T-463 (ADR-159 điểm 4–5): đơn web quán đã bỏ mà chưa ai gọi khách. Cửa không trả poll_interval_seconds nên kéo theo nhịp mặc
// định 20 giây như hàng chờ; cửa chỉ cho người đứng quầy hoặc chủ quán nên người chỉ được xem không gọi.
export type MucGoiLai = components["schemas"]["OrderCallbackEntry"];
export function useCanGoiLai(duocGhi: boolean) {
  const api = useApi();
  return useQuery({ queryKey: ["order-callbacks"], enabled: duocGhi, refetchInterval: chuKyKeoMs(undefined), refetchIntervalInBackground: true,
    queryFn: async (): Promise<MucGoiLai[]> => {
      const r = await call(api.GET("/order-callbacks"));
      if (!r.ok) throw r.failure;
      return r.data.callbacks;
    } });
}
export function loiVanHanh(f: ApiFailure) {
  if (f.kind === "rejected" && f.code === "unauthenticated") return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
  if (f.kind === "rejected" && f.code === "not_on_counter_duty") return "Bạn chưa đứng quầy. Hãy nhận ca quầy rồi đọc lại.";
  return `Hãy đọc lại. Mã: ${f.kind === "rejected" ? f.code : f.kind}.`;
}

// Lời từ chối của hai cửa duyệt · từ chối đơn; mất phản hồi không gửi lại ngầm (01-khung-fe §6 *Gửi*), mã lạ rơi về loiVanHanh.
export function loiDuyetDon(f: ApiFailure) {
  if (f.kind === "no_response") return "Chưa rõ máy chủ đã ghi hay chưa. Hãy xem lại hàng chờ trước khi bấm lại.";
  if (f.kind === "rejected" && f.code === "not_on_counter_duty") return "Bạn chưa đứng quầy. Hãy nhận ca quầy trước khi duyệt đơn.";
  return loiVanHanh(f);
}

// TQ3-01: Quản lý hôm nay đọc cùng cửa, cùng khoá nhưng không kéo theo chu kỳ (01-khung-fe.md §2 dòng /chu-quan/hom-nay).
export function useHangCho(doc = true) {
  const api = useApi();
  return useQuery({ queryKey: ["counter/queue"], enabled: doc, queryFn: async (): Promise<HangChoChuQuan> => {
    const r = await call(api.GET("/counter/queue"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}

// T-512: trạng thái bàn (chờ dọn) đọc ở GET /dining-tables — cùng khoá với màn quầy; empty_tables của bảng gộp bàn chờ dọn.
export type BanQuan = components["schemas"]["DiningTables"]["tables"][number];
export function useBanQuan() {
  const api = useApi();
  return useQuery({ queryKey: ["dining-tables"], queryFn: async () => {
    const r = await call(api.GET("/dining-tables"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
// Lời từ chối của ba cửa tính tiền · thu tiền · dọn bàn, theo code; mã lạ rơi về loiVanHanh.
export function loiThuTien(f: ApiFailure) {
  if (f.kind === "no_response") return "Chưa rõ máy chủ đã ghi hay chưa. Hãy đọc lại tình hình bàn trước khi bấm lại.";
  if (f.kind !== "rejected") return loiVanHanh(f);
  switch (f.code) {
    case "not_on_counter_duty": return "Bạn chưa đứng quầy. Hãy nhận ca quầy trước khi tính tiền hay thu tiền.";
    case "payment_parts_mismatch": return "Tiền mặt, chuyển khoản và nợ cộng lại chưa bằng số phải thu (sau giảm giá).";
    case "debtor_name_mismatch": return "Có nợ thì phải ghi tên người nợ; không nợ thì để trống tên.";
    case "owner_only": return "Chỉ chủ quán được giảm giá.";
    case "table_session_transition_not_allowed": return "Bàn đã đổi trạng thái (có thể đã thu tiền hoặc khách gọi thêm). Hãy đọc lại tình hình bàn.";
    case "table_session_not_from_earlier_day": return "Bàn này không còn là bàn của hôm trước, hoặc hôm nay đã có khách gọi thêm. Hãy thu tiền như bàn thường.";
    case "table_session_not_found": return "Không còn phiên bàn này. Hãy đọc lại tình hình bàn.";
    case "dining_table_not_needing_cleaning": return "Bàn này không còn chờ dọn.";
    case "dining_table_not_found": return "Không tìm thấy bàn này. Hãy đọc lại.";
    case "invalid_request":
      if (f.field === "discount_customer_name") return "Có giảm giá thì phải ghi tên khách được giảm.";
      if (f.field === "discount_vnd") return "Số giảm không được lớn hơn số phải thu.";
      if (f.field === "debtor_name") return "Có nợ thì phải ghi tên người nợ.";
      return `Thông tin chưa đúng${f.field ? ` ở ô ${f.field}` : ""}.`;
    default: return loiVanHanh(f);
  }
}

// VH3-04 (chủ repo 2026-12-22, VH3-01 câu 1): trang đọc thêm bảng sản xuất để biết phần bếp làm xong chưa đem ra của mỗi bàn
// (`rows[].parts[].made`), kéo theo chu kỳ backend như hàng chờ. Cùng khoá với màn quầy · trạm (`khoaBang`); cửa công khai.
export type BangSanXuat = components["schemas"]["ProductionBoard"];
export const khoaSanXuatVanHanh = ["production-board"] as const;
export function useBangSanXuat() {
  const api = useApi();
  return useQuery({ queryKey: khoaSanXuatVanHanh, retry: false, ...tuyChonKeo(), queryFn: async (): Promise<BangSanXuat> => {
    const r = await call(api.GET("/production-board"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
