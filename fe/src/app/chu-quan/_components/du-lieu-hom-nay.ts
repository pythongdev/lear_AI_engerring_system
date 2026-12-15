"use client";
// QLN-10: dữ liệu trang *Quản lý hôm nay* (work/backlog-quan-ly-ngay.md). Chỉ cửa đã có; mọi số là số backend trả. Dùng lại
// hook của Tổng quan, Tổng kết kỳ, Nhân viên, Giao việc với cùng khoá; ở đây chỉ thêm chấm công một ngày và báo nghỉ sắp tới.
// Ghi xong chỉ làm mất hiệu lực rồi đọc lại (ADR-102 điểm 2). Ngày bán lấy từ `sale_date` của GET /owner-overview.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { congNgay } from "@/components/shared/du-lieu-bao-nghi";

type K = components["schemas"];
export type BaoNghiNgay = K["LeaveNotice"];
export type ViecNgay = K["AssignedTask"];
export type TongKetNgay = K["OwnerPeriodSummary"];

/** Số ngày báo nghỉ sắp tới đọc từ hôm nay (cùng khoảng của hộp *Báo nghỉ* chủ quán). */
export const SO_NGAY_BAO_NGHI = 30;

export function useCongNgay(ngay: string | undefined) {
  const api = useApi();
  return useQuery<K["AttendanceDays"], ApiFailure>({
    // Khoá bắt đầu bằng "attendance-days" để lệnh tick của trang Nhân viên làm mất hiệu lực cả bản này.
    queryKey: ["attendance-days", ngay, ngay], enabled: !!ngay,
    queryFn: async () => {
      const r = await call(api.GET("/attendance-days", { params: { query: { from: ngay!, to: ngay! } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

export function useBaoNghiSapToi(ngay: string | undefined) {
  const api = useApi();
  const den = ngay ? congNgay(ngay, SO_NGAY_BAO_NGHI) : undefined;
  return useQuery<K["LeaveNotices"], ApiFailure>({
    queryKey: ["leave-notices", "range", ngay, den], enabled: !!ngay,
    queryFn: async () => {
      const r = await call(api.GET("/leave-notices", { params: { query: { from: ngay!, to: den! } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

export function useDaBiet() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({ retry: false,
    mutationFn: (leave_notice_id: number) => call(api.POST("/leave-notices/{leave_notice_id}/acknowledge", {
      params: { path: { leave_notice_id } },
    })),
    onSettled: async () => { await qc.invalidateQueries({ queryKey: ["leave-notices"] }); },
  });
}

// ---- Ba pha (cách đọc 2 của sổ lane): giờ bán 06:00–11:00, shop-facts §1; giờ do backend trả (`read_at`). ----
export type Pha = "truoc" | "dang" | "cuoi";
const gioQuan = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export function phaTu(readAt: string): Pha {
  const [h] = gioQuan.format(new Date(readAt)).split(":").map(Number);
  return h < 6 ? "truoc" : h < 11 ? "dang" : "cuoi";
}
export const tenPha: Record<Pha, string> = { truoc: "Trước giờ mở", dang: "Đang bán", cuoi: "Cuối buổi" };
/** Thứ tự khối theo pha — bảng ORDER của bản thiết kế, bỏ các khối chưa có ở QLN-10. */
export type MaKhoi = "now" | "nguoi" | "viec" | "nl" | "hq" | "tt";
export const thuTuKhoi: Record<Pha, MaKhoi[]> = {
  truoc: ["now", "nguoi", "viec", "nl", "hq", "tt"],
  dang: ["now", "viec", "nl", "nguoi", "hq", "tt"],
  cuoi: ["now", "tt", "hq", "nl", "viec", "nguoi"],
};

// ---- Việc trong ngày bán: hạn thuộc `sale_date` theo giờ Việt Nam. ----
const ngayQuan = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" });
export const ngayCuaMoc = (moc: string) => ngayQuan.format(new Date(moc));
export function viecHomNay(viec: ViecNgay[], ngay: string) {
  return viec.filter((v) => v.hidden_at === null && typeof v.due_at === "string" && ngayCuaMoc(v.due_at) === ngay);
}

// ---- Cần làm bây giờ: chỉ các luật cố định của phiếu QLN-10, trên dữ liệu đã đọc. ----
export type DongCanLam = { ma: string; chu: string; den: MaKhoi };
export function canLamBayGio(v: {
  pha: Pha; chuaTick: number | null; baoNghiChuaXem: number | null; canKiem: number | null;
  viecChuaXong: number | null; goiYMua: number | null;
}): DongCanLam[] {
  const dong: DongCanLam[] = [];
  if (v.chuaTick) dong.push({ ma: "tick", chu: `Chưa tick có đi làm cho ${v.chuaTick} người`, den: "nguoi" });
  if (v.baoNghiChuaXem) dong.push({ ma: "bao-nghi", chu: `${v.baoNghiChuaXem} báo nghỉ chưa xem`, den: "nguoi" });
  if (v.canKiem) dong.push({ ma: "kiem", chu: `${v.canKiem} nguyên liệu cần kiểm tra`, den: "nl" });
  if (v.pha !== "truoc" && v.viecChuaXong) dong.push({ ma: "viec", chu: `${v.viecChuaXong} việc hạn hôm nay chưa xong`, den: "viec" });
  if (v.pha === "cuoi" && v.goiYMua) dong.push({ ma: "mua", chu: `Gợi ý mua cho mai: ${v.goiYMua} thứ`, den: "nl" });
  return dong;
}

// Các hook dùng lại (Tổng quan, Giao việc) khai lỗi là Error nhưng ném `r.failure` — mọi nguồn ở đây đều ném ApiFailure.
export function loiDocHomNay(loi: unknown): string {
  const failure = loi as ApiFailure;
  if (failure.kind === "no_response") return "Không nhận được phản hồi từ máy chủ.";
  if (failure.kind === "unexpected") return "Phản hồi không đúng hợp đồng.";
  switch (failure.code) {
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán được xem trang này.";
    default: return "Mã: " + failure.code;
  }
}
export function loiDaBiet(failure: ApiFailure): string {
  if (failure.kind !== "rejected") return "Chưa rõ kết quả. Đã đọc lại danh sách báo nghỉ.";
  switch (failure.code) {
    case "leave_notice_not_found": return "Không tìm thấy báo nghỉ này. Đã đọc lại.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán ghi được việc này.";
    default: return `Chưa ghi được (${failure.code}).`;
  }
}

// ---- QLN-11: tin giờ đến (ADR-160). Chủ quán gửi một tin mỗi người; tin mới thay tin cũ; người nhận xác nhận. ----
export type TinGioDen = K["ArrivalNotice"];
export type ThanGioDen = K["SendArrivalNotice"];
/** Nhịp kéo riêng của tin giờ đến ngày bán khi trang mở — để thông báo *mỗi giờ* (ADR-160 điểm 4) tới cả khi chủ quán
 * để yên trang; trang còn lại không polling (dòng §2). */
export const KEO_GIO_DEN_MS = 5 * 60_000;

export function useTinGioDen(ngay: string | undefined, keo = false) {
  const api = useApi();
  return useQuery<K["ArrivalNotices"], ApiFailure>({
    queryKey: ["arrival-notices", ngay], enabled: !!ngay,
    refetchInterval: keo ? KEO_GIO_DEN_MS : false,
    queryFn: async () => {
      const r = await call(api.GET("/arrival-notices", { params: { query: { work_date: ngay! } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** Một người một lời gọi; người gọi tự giữ dấu để gửi lại khi chưa rõ kết quả. Không mutation cache (giữ thân ở state). */
export function useGuiGioDen() {
  const api = useApi();
  const qc = useQueryClient();
  return {
    gui: (body: ThanGioDen) => call(api.POST("/arrival-notices", { body })),
    docLai: () => qc.invalidateQueries({ queryKey: ["arrival-notices"] }),
  };
}

/** Tin đang hiệu lực (chưa bị thay) của từng người. */
export function tinSong(ds: TinGioDen[]) {
  return new Map(ds.filter((t) => t.replaced_at === null).map((t) => [t.worker_person_id, t]));
}
/** Giờ HH:mm nhập ở ô `time` → RFC 3339 giờ Việt Nam thuộc ngày làm (cùng cách của ô giờ đến ở form tick). */
export const mocGioDen = (ngay: string, gio: string) => `${ngay}T${gio}:00+07:00`;

/** Thông báo mỗi giờ (ADR-160 điểm 4): tin nào có `reminder_count` **tăng** so với số đã báo trên máy thì báo; số đã báo
 * chỉ giữ cho tin còn đếm, tin đã xác nhận / bị thay / hết ngày tự rơi khỏi sổ. */
export function canBaoGioDen(ds: TinGioDen[], daBao: Record<string, number>) {
  const moi: TinGioDen[] = [];
  const sau: Record<string, number> = {};
  for (const t of ds) {
    if (t.reminder_count === null) continue;
    const truoc = daBao[t.arrival_notice_id] ?? 0;
    if (t.reminder_count > truoc) moi.push(t);
    sau[t.arrival_notice_id] = Math.max(truoc, t.reminder_count);
  }
  return { moi, sau };
}
export const KHOA_DA_BAO_GIO_DEN = "gio-den-da-bao";

export function loiGioDen(failure: ApiFailure): string {
  if (failure.kind !== "rejected") return "Chưa rõ tin đã tới chưa. Bấm Gửi lại để gửi đúng tin này.";
  switch (failure.code) {
    case "invalid_request":
      if (failure.field === "work_date") return "Ngày này đã qua, không gửi giờ đến được.";
      if (failure.field === "arrive_at") return "Giờ đến chưa hợp lệ. Hãy kiểm tra lại giờ.";
      return `Tin chưa đúng hình (ô ${failure.field ?? "không xác định"}).`;
    case "person_not_found": return "Không tìm thấy người này. Đã đọc lại.";
    case "submission_code_conflict": return "Dấu gửi đã dùng cho tin khác. Bấm Gửi để gửi lần mới.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán gửi được giờ đến.";
    default: return `Chưa gửi được (${failure.code}).`;
  }
}

// ---- QLN-12: thời tiết một ngày bán (ADR-161). Chủ quán tick cho ngày mai; dải *Hôm nay* đọc ngày bán hiện tại. ----
export type MaThoiTiet = K["WeatherCode"];
export type ThoiTietNgay = K["WeatherDay"];
export const tenThoiTiet: Record<MaThoiTiet, string> = { nang: "Nắng", mua: "Mưa", ret: "Rét", nom: "Nồm", gio_to: "Gió to" };
/** Thứ tự cố định năm ô, cùng thứ tự backend trả `codes`. */
export const CAC_MA_THOI_TIET: MaThoiTiet[] = ["nang", "mua", "ret", "nom", "gio_to"];

export function useThoiTiet(ngay: string | undefined) {
  const api = useApi();
  return useQuery<K["WeatherDayRead"], ApiFailure>({
    queryKey: ["weather-days", ngay], enabled: !!ngay,
    queryFn: async () => {
      const r = await call(api.GET("/weather-days/{sale_date}", { params: { path: { sale_date: ngay! } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** PUT ghi đè cả trạng thái của ngày nên gửi lại là vô hại; xong chỉ làm mất hiệu lực rồi đọc lại (ADR-102 điểm 2). */
export function useGhiThoiTiet() {
  const api = useApi();
  const qc = useQueryClient();
  return async (sale_date: string, body: K["WeatherDayInput"]) => {
    const r = await call(api.PUT("/weather-days/{sale_date}", { params: { path: { sale_date } }, body }));
    await qc.invalidateQueries({ queryKey: ["weather-days"] });
    return r;
  };
}

export function loiThoiTiet(failure: ApiFailure): string {
  if (failure.kind !== "rejected") return "Chưa rõ đã lưu chưa. Đã đọc lại; bấm Lưu lần nữa nếu ô vẫn chưa đúng.";
  switch (failure.code) {
    case "invalid_request":
      if (failure.field === "note") return "Ghi thêm cần có chữ, tối đa 200 ký tự.";
      if (failure.field === "codes") return "Ô thời tiết chưa hợp lệ. Hãy tick lại.";
      if (failure.field === "sale_date") return "Chỉ ghi được thời tiết cho ngày mai. Đã đọc lại.";
      return `Chưa đúng hình (ô ${failure.field ?? "không xác định"}).`;
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán ghi được thời tiết.";
    default: return `Chưa lưu được (${failure.code}).`;
  }
}
