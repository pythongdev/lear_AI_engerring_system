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
export type MaKhoi = "now" | "nguoi" | "viec" | "nl" | "hq";
export const thuTuKhoi: Record<Pha, MaKhoi[]> = {
  truoc: ["now", "nguoi", "viec", "nl", "hq"],
  dang: ["now", "viec", "nl", "nguoi", "hq"],
  cuoi: ["now", "hq", "nl", "viec", "nguoi"],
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
