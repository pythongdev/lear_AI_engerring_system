"use client";
// QLN-10: dữ liệu trang *Quản lý hôm nay* (work/backlog_done/backlog-quan-ly-ngay.md). Chỉ cửa đã có; mọi số là số backend trả. Dùng lại
// hook của GET /owner-overview, Tổng kết kỳ, Nhân viên, Giao việc với cùng khoá; ở đây chỉ thêm chấm công một ngày và báo nghỉ sắp tới.
// Ghi xong chỉ làm mất hiệu lực rồi đọc lại (ADR-102 điểm 2). Ngày bán lấy từ `sale_date` của GET /owner-overview.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { congNgay } from "@/components/shared/du-lieu-bao-nghi";

type K = components["schemas"];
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
export const nhanLuc: Record<Pha, string> = { truoc: "Chưa tới giờ bán", dang: "Đang bán", cuoi: "Hết giờ bán" };
/** Chỗ mà một dòng nhắc hay một bước đóng ngày dẫn tới; neo của các khối trên trang (T-551: thứ tự khối cố định theo bản thử v3). */
export type MaKhoi = "nguoi" | "viec" | "nl" | "cuoi" | "tt" | "toiThieu" | "mai";
/** id cố định của chỗ trong khối *Lúc này* và *Con người* mà nơi khác dẫn tới. */
export const khoiLucNay = { nguoiDangLam: "con-nguoi", conThieu: "ln-con-thieu", toiThieu: "ln-so-toi-thieu" } as const;
export const neoKhoi: Record<MaKhoi, string> = { nguoi: `#${khoiLucNay.nguoiDangLam}`, viec: "#s-viec", nl: "#nguyen-lieu", cuoi: "#s-cuoi", tt: "#thoi-tiet",
  toiThieu: `#${khoiLucNay.toiThieu}`, mai: "#chuan-bi-ngay-mai" };

// ---- Việc trong ngày bán: hạn thuộc `sale_date` theo giờ Việt Nam. ----
const ngayQuan = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" });
export const ngayCuaMoc = (moc: string) => ngayQuan.format(new Date(moc));
export function viecHomNay(viec: ViecNgay[], ngay: string) {
  return viec.filter((v) => v.hidden_at === null && typeof v.due_at === "string" && ngayCuaMoc(v.due_at) === ngay);
}

// ---- HNG-02: ai đi làm một ngày, và bảy việc cuối buổi. ----
type NguoiLam = { person_id: number };
export const coODiLam = (cong: K["AttendanceDay"][], person_id: number, ngay: string) =>
  cong.some((o) => o.worker_person_id === person_id && o.cancelled_at === null && o.work_date === ngay);
/** Người đi làm ngày `ngay`: mọi người trừ ai có báo nghỉ còn hiệu lực của ngày ấy. Báo nghỉ mà vẫn được tick thì là có đi làm (suy ra của Claude 2026-12-25). */
export function nguoiDiLam<T extends NguoiLam>(nguoi: T[], nghi: K["LeaveNotice"][], ngay: string, cong: K["AttendanceDay"][] = []) {
  return nguoi.filter((n) => coODiLam(cong, n.person_id, ngay) || !nghi.some((b) => b.person_id === n.person_id && b.cancelled_at === null && b.leave_date === ngay));
}
export type MaViecCuoi = "tick" | "viec" | "ghi" | "luong" | "tt" | "min" | "gui";
export type ViecCuoi = { ma: MaViecCuoi; /** `null`: chưa đọc được nguồn của việc này. */ xong: boolean | null };
/** Chỗ duy nhất đếm bảy việc cuối buổi (HNG-02 A2). Nguồn chưa đọc được là `undefined`. Phiên không phải chủ quán thì không có việc tiền công. */
export function bayViecCuoiBuoi(v: {
  ngay: string; mai: string; laChuQuan: boolean | undefined; nguoi?: NguoiLam[]; cong?: K["AttendanceDay"][]; nghi?: K["LeaveNotice"][]; viec?: ViecNgay[];
  ghiChuaXong?: number; soTien?: SoTienCong; troiMai?: K["WeatherDayRead"]; toiThieuMai?: { daily_minimum: unknown }; gioDenMai?: TinGioDen[];
}): ViecCuoi[] {
  const { nguoi, cong, nghi } = v;
  const tinMai = v.gioDenMai && tinSong(v.gioDenMai);
  return [
    { ma: "tick", xong: nguoi && cong && nghi ? nguoiDiLam(nguoi, nghi, v.ngay, cong).every((n) => coODiLam(cong, n.person_id, v.ngay)) : null },
    { ma: "viec", xong: v.viec ? viecHomNay(v.viec, v.ngay).every((x) => x.done) : null },
    { ma: "ghi", xong: v.ghiChuaXong === undefined ? null : v.ghiChuaXong === 0 },
    ...(v.laChuQuan === false ? [] : [{ ma: "luong", xong: v.soTien ? tienCongXong(v.soTien, v.ngay) : null } as const]),
    { ma: "tt", xong: v.troiMai ? v.troiMai.weather_day !== null : null },
    { ma: "min", xong: v.toiThieuMai ? v.toiThieuMai.daily_minimum !== null : null },
    { ma: "gui", xong: nguoi && nghi && tinMai ? nguoiDiLam(nguoi, nghi, v.mai).every((n) => tinMai.has(n.person_id)) : null },
  ];
}

// ---- Cần làm bây giờ: chỉ các luật cố định của phiếu QLN-10, trên dữ liệu đã đọc. ----
// QLN-17: mỗi dòng thêm loại (biểu tượng + màu, luôn kèm chữ), dòng phụ và chữ nút theo bản thiết kế; thêm dòng
// *chưa xác nhận giờ đến*, *nguyên liệu dưới 1 ngày* và *thời tiết hôm nay*.
export type LoaiDong = "canh" | "gap" | "tin";
export type BieuTuong = "chuong" | "hop" | "nguoi" | "may" | "dong-ho" | "ghi";
export type DongCanLam = { ma: string; chu: string; phu?: string; loai: LoaiDong; bieu: BieuTuong; nut: string; den: MaKhoi };
export function canLamBayGio(v: {
  pha: Pha; chuaTick: number | null; baoNghiChuaXem: number | null; canKiem: number | null;
  viecChuaXong: number | null; goiYMua: number | null; ghiChuaXong?: number | null;
  chuaXacNhan?: { ten: string; hen: string }[] | null; duoiMotNgay?: { ten: string; con: string }[] | null;
  thoiTiet?: { chu: string; phu?: string } | null; tenChuaTick?: string[] | null; tenCanKiem?: string[];
}): DongCanLam[] {
  const dong: DongCanLam[] = [];
  const x = v.chuaXacNhan ?? [];
  if (x.length > 0) dong.push({ ma: "gio-den", loai: "canh", bieu: "chuong", nut: "Xem", den: "nguoi",
    chu: x.length === 1 ? `${x[0].ten} chưa xác nhận giờ đến` : `${x.length} người chưa xác nhận giờ đến`,
    phu: x.length === 1 ? `Hẹn ${x[0].hen} · app báo bạn mỗi giờ` : x.map((n) => n.ten).join(", ") });
  const d = v.duoiMotNgay ?? [];
  if (d.length > 0) dong.push({ ma: "duoi-1", loai: "gap", bieu: "hop", nut: "Xem", den: "nl",
    chu: `${d.map((n) => n.ten).join(" và ")} chỉ đủ dưới 1 ngày`, phu: d.map((n) => `${n.ten} còn ${n.con}`).join(" · ") });
  if (v.thoiTiet) dong.push({ ma: "thoi-tiet", loai: "tin", bieu: "may", nut: "Xem", den: "viec", chu: v.thoiTiet.chu, phu: v.thoiTiet.phu });
  if (v.chuaTick) dong.push({ ma: "tick", loai: "tin", bieu: "nguoi", nut: "Tick", den: "nguoi",
    chu: `Chưa tick có đi làm cho ${v.chuaTick} người`, phu: v.tenChuaTick && v.tenChuaTick.length > 0 ? v.tenChuaTick.join(", ") : undefined });
  if (v.baoNghiChuaXem) dong.push({ ma: "bao-nghi", loai: "canh", bieu: "chuong", nut: "Xem", den: "nguoi", chu: `${v.baoNghiChuaXem} báo nghỉ chưa xem` });
  if (v.canKiem) dong.push({ ma: "kiem", loai: "canh", bieu: "hop", nut: "Xem", den: "nl", chu: `${v.canKiem} nguyên liệu cần kiểm tra`,
    phu: v.tenCanKiem?.join(", ") || undefined });
  if (v.pha !== "truoc" && v.viecChuaXong) dong.push({ ma: "viec", loai: "tin", bieu: "dong-ho", nut: "Xem", den: "viec", chu: `${v.viecChuaXong} việc hạn hôm nay chưa xong` });
  // QLN-13: cuối buổi nhắc lại ghi nhanh chưa xong (shop-facts §8.12 điểm 4 (c)); số từ cửa đọc cuối buổi.
  if (v.pha === "cuoi" && v.ghiChuaXong) dong.push({ ma: "ghi", loai: "canh", bieu: "ghi", nut: "Xem", den: "cuoi", chu: `${v.ghiChuaXong} ghi nhanh chưa xong` });
  if (v.pha === "cuoi" && v.goiYMua) dong.push({ ma: "mua", loai: "tin", bieu: "hop", nut: "Xem", den: "nl", chu: `Gợi ý mua cho mai: ${v.goiYMua} thứ`,
    phu: "chủ quán quyết" });
  return dong;
}

// ---- QLN-17: thứ trong tuần cho đầu trang. ----
const TEN_THU = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
export const tenThu = (ngay: string) => TEN_THU[new Date(`${ngay}T00:00:00Z`).getUTCDay()];

// ---- QLN-17: nguyên liệu *đủ mấy ngày* — ngưỡng của bản thiết kế, chủ repo 2026-12-20 *"hãy làm đúng như thiết kế"*:
// dưới 1 ngày · dưới 2 ngày · đủ. Chỉ so chuỗi `days_left` backend trả với hai mốc, không tính số ngày. ----
export type MucDu = "duoi1" | "duoi2" | "du" | "het" | "chua-co";
export function mucDu(u: { status: string; days_left: string | null }): MucDu {
  if (u.status === "out_by_ledger") return "het";
  if (u.status !== "ready" || u.days_left === null) return "chua-co";
  const n = Number(u.days_left);
  return n < 1 ? "duoi1" : n < 2 ? "duoi2" : "du";
}
export const tenMucDu: Record<MucDu, string> = {
  duoi1: "Dưới 1 ngày", duoi2: "Dưới 2 ngày", du: "Đủ", het: "Hết theo sổ", "chua-co": "Chưa có mức dùng",
};
/** Bề dài thanh *đủ mấy ngày*: thang 3 ngày như bản thiết kế, chỉ để vẽ — không phải số hiện cho người xem. */
export const doDaiThanh = (days_left: string) => `${Math.min(100, Math.round(Number(days_left) * 100 / 3))}%`;
/** Tab mặc định theo pha, như bản thiết kế: trước giờ mở xem đủ hôm nay, đang bán xem đã dùng, cuối buổi xem mai cần mua. */
export const tabNguyenLieu: Record<Pha, "du" | "dung" | "mua"> = { truoc: "du", dang: "dung", cuoi: "mua" };

// ---- QLN-17: việc giao chia nhóm theo lúc (bản thiết kế: *Trước giờ mở*, *Lúc vắng · sau 09:30*). Mốc vắng là
// `quiet_from` của Nhịp ngày (ADR-165); hạn giữa giờ mở và lúc vắng vào nhóm *Trong giờ bán* (suy ra, dòng §2). ----
export type NhomViec = "truoc" | "ban" | "vang";
export function nhomViec(due_at: string, quiet_from: string | null): NhomViec {
  const gio = gioQuan.format(new Date(due_at));
  if (gio < "06:00") return "truoc";
  return quiet_from !== null && gio >= quiet_from ? "vang" : "ban";
}

// Các hook dùng lại (tổng quan ngày, Giao việc) khai lỗi là Error nhưng ném `r.failure` — mọi nguồn ở đây đều ném ApiFailure.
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
    // Giờ hẹn về vào phần tính tiền công gợi ý, nên đọc lại cả số ấy (TQ3-22).
    docLai: () => qc.invalidateQueries({ predicate: (q) => ["arrival-notices", "day-wages", "day-profit"].includes(String(q.queryKey[0])) }),
  };
}

/** Tin đang hiệu lực (chưa bị thay) của từng người. */
export function tinSong(ds: TinGioDen[]) {
  return new Map(ds.filter((t) => t.replaced_at === null).map((t) => [t.worker_person_id, t]));
}
/** *05:30–11:00*, hoặc chỉ giờ đến khi tin không hẹn giờ về. */
export const gioHen = (t: TinGioDen) => { const g = (m: string) => gioQuan.format(new Date(m)); return t.leave_at ? `${g(t.arrive_at)}–${g(t.leave_at)}` : g(t.arrive_at); };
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
      if (failure.field === "leave_at") return "Giờ về phải sau giờ đến, trong cùng ngày.";
      return `Tin chưa đúng hình (ô ${failure.field ?? "không xác định"}).`;
    case "person_not_found": return "Không tìm thấy người này. Đã đọc lại.";
    case "submission_code_conflict": return "Dấu gửi đã dùng cho tin khác. Bấm Gửi để gửi lần mới.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán gửi được giờ đến.";
    default: return `Chưa gửi được (${failure.code}).`;
  }
}

// ---- QLN-12: thời tiết một ngày bán (ADR-162). Chủ quán tick cho ngày mai; dải *Hôm nay* đọc ngày bán hiện tại. ----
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

// ---- QLN-13: Nhắc nhanh (ADR-163) và Ghi nhanh (ADR-164). Chỉ chủ quán; ghi xong chỉ làm mất hiệu lực rồi đọc lại. ----
export type CauNhac = K["QuickReminder"];
export type GhiChuNhanh = K["QuickNote"];

export function useCauNhac() {
  const api = useApi();
  return useQuery<K["QuickReminders"], ApiFailure>({
    queryKey: ["quick-reminders"],
    queryFn: async () => {
      const r = await call(api.GET("/quick-reminders"));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** Thêm · sửa · ẩn câu nhắc: mỗi hàm một lời gọi rồi đọc lại sổ câu. Người gọi tự chặn bấm lặp. */
export function useSuaCauNhac() {
  const api = useApi();
  const qc = useQueryClient();
  const docLai = () => qc.invalidateQueries({ queryKey: ["quick-reminders"] });
  return {
    them: async (body: string) => { const r = await call(api.POST("/quick-reminders", { body: { body } })); await docLai(); return r; },
    sua: async (quick_reminder_id: number, body: string) => {
      const r = await call(api.PUT("/quick-reminders/{quick_reminder_id}", { params: { path: { quick_reminder_id } }, body: { body } }));
      await docLai(); return r;
    },
    an: async (quick_reminder_id: number) => {
      const r = await call(api.POST("/quick-reminders/{quick_reminder_id}/hiding", { params: { path: { quick_reminder_id } } }));
      await docLai(); return r;
    },
  };
}

/** Gửi một câu tới mọi người làm (ADR-163 điểm 4). Người gọi giữ dấu để gửi lại đúng lượt khi chưa rõ kết quả;
 * gửi không đổi sổ câu nên không đọc lại gì. */
export function useGuiCauNhac() {
  const api = useApi();
  return (quick_reminder_id: number, submission_code: string) => call(api.POST("/quick-reminders/{quick_reminder_id}/sendings", {
    params: { path: { quick_reminder_id } }, body: { submission_code },
  }));
}

/** Mọi ghi chú chưa ẩn của ngày bán (khối Ghi nhanh). Khoá bắt đầu bằng "quick-notes" để một lần ghi làm mất hiệu lực cả
 * bản cuối buổi. */
export function useGhiNhanh(ngay: string | undefined) {
  const api = useApi();
  return useQuery<K["QuickNotes"], ApiFailure>({
    queryKey: ["quick-notes", ngay], enabled: !!ngay,
    queryFn: async () => {
      const r = await call(api.GET("/quick-notes", { params: { query: { sale_date: ngay! } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** Ghi chú chưa xong, chưa ẩn của ngày bán — cửa đọc cuối buổi (ADR-164 điểm 5). */
export function useGhiNhanhCuoiBuoi(ngay: string | undefined) {
  const api = useApi();
  return useQuery<K["QuickNotes"], ApiFailure>({
    queryKey: ["quick-notes", "end-of-day", ngay], enabled: !!ngay,
    queryFn: async () => {
      const r = await call(api.GET("/quick-notes/end-of-day", { params: { query: { sale_date: ngay! } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** Thêm · đánh dấu xong / bỏ · ẩn ghi chú: mỗi hàm một lời gọi rồi đọc lại mọi khoá "quick-notes". POST thêm không có dấu
 * gửi lại, nên chưa rõ kết quả thì không tự gửi lại. */
export function useSuaGhiNhanh() {
  const api = useApi();
  const qc = useQueryClient();
  const docLai = () => qc.invalidateQueries({ queryKey: ["quick-notes"] });
  return {
    them: async (body: string) => { const r = await call(api.POST("/quick-notes", { body: { body } })); await docLai(); return r; },
    danhDau: async (quick_note_id: number, done: boolean) => {
      const r = await call(api.PUT("/quick-notes/{quick_note_id}/done", { params: { path: { quick_note_id } }, body: { done } }));
      await docLai(); return r;
    },
    an: async (quick_note_id: number) => {
      const r = await call(api.POST("/quick-notes/{quick_note_id}/hiding", { params: { path: { quick_note_id } } }));
      await docLai(); return r;
    },
    /** QLN-08 (ADR-167): gắn tệp ghi âm vào ghi chú vừa thêm; multipart một trường `file`. */
    ghiAm: async (quick_note_id: number, tep: Blob) => {
      const form = new FormData();
      form.set("file", tep, "ghi-am");
      const r = await call(api.POST("/quick-notes/{quick_note_id}/recording", {
        params: { path: { quick_note_id } }, body: { file: "ghi-am" }, bodySerializer: () => form,
      }));
      await docLai(); return r;
    },
  };
}

/** Đường nghe ghi âm qua tầng chuyển tiếp của Next (cùng cách ảnh món). */
export const duongGhiAm = (quick_note_id: number) => `/api/quick-notes/${quick_note_id}/recording`;
/** Trang tự dừng ghi sau 5 phút (ADR-167 điểm 4). */
export const GHI_AM_TOI_DA_MS = 5 * 60_000;

export function loiGhiAm(failure: ApiFailure): string {
  if (failure.kind !== "rejected") return "Chưa rõ ghi âm đã tải lên chưa. Đã đọc lại danh sách; bấm Gửi lại ghi âm nếu ghi chú chưa có nút nghe.";
  switch (failure.code) {
    case "file_too_large": return "Ghi âm quá 10 MB, chưa tải lên được.";
    case "invalid_request": return "Máy này ghi ra loại tệp chưa nhận được.";
    case "quick_note_done": return "Ghi chú đã đánh dấu xong, không gắn ghi âm được nữa.";
    case "quick_note_recording_exists": return "Ghi chú này đã có ghi âm.";
    case "quick_note_not_found": return "Ghi chú này đã bị ẩn hoặc không còn. Đã đọc lại danh sách.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán dùng được ghi âm.";
    default: return `Chưa tải ghi âm lên được (${failure.code}).`;
  }
}

export function loiCauNhac(failure: ApiFailure, viec: "gui" | "ghi"): string {
  if (failure.kind !== "rejected") return viec === "gui"
    ? "Chưa rõ câu nhắc đã tới mọi người chưa. Bấm Gửi lại để gửi đúng lượt này, không tạo tin trùng."
    : "Chưa rõ đã lưu chưa. Đã đọc lại danh sách; kiểm tra trước khi lưu lần nữa.";
  switch (failure.code) {
    case "invalid_request":
      if (failure.field === "body") return "Câu nhắc cần có chữ, tối đa 500 ký tự.";
      return `Chưa đúng hình (ô ${failure.field ?? "không xác định"}).`;
    case "quick_reminder_not_found": return "Câu nhắc này đã bị ẩn hoặc không còn. Đã đọc lại danh sách.";
    case "submission_code_conflict": return "Dấu gửi đã dùng cho câu khác. Bấm câu để gửi lần mới.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán dùng được nhắc nhanh.";
    default: return `Chưa làm được (${failure.code}).`;
  }
}

export function loiGhiNhanh(failure: ApiFailure): string {
  if (failure.kind !== "rejected") return "Chưa rõ đã lưu chưa. Đã đọc lại danh sách; kiểm tra trước khi làm lần nữa.";
  switch (failure.code) {
    case "invalid_request":
      if (failure.field === "body") return "Ghi chú cần có chữ, tối đa 500 ký tự.";
      return `Chưa đúng hình (ô ${failure.field ?? "không xác định"}).`;
    case "quick_note_not_found": return "Ghi chú này đã bị ẩn hoặc không còn. Đã đọc lại danh sách.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán dùng được ghi nhanh.";
    default: return `Chưa làm được (${failure.code}).`;
  }
}

// ---- QLN-15: nhịp ngày (ADR-165). Backend trả số mỗi ô và mốc Đông nhất · Vắng từ; FE chỉ bày, không tính lại luật. ----
export type NhipNgay = K["DayRhythm"];
export function useNhipNgay(ngay: string | undefined) {
  const api = useApi();
  return useQuery<NhipNgay, ApiFailure>({
    queryKey: ["day-rhythm", ngay], enabled: !!ngay,
    queryFn: async () => {
      const r = await call(api.GET("/day-rhythm", { params: { query: { sale_date: ngay! } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

// ---- QLN-14: sổ tiền công (ADR-166). Chủ quán tự điền; máy chỉ gợi ý bên cạnh (TQ3-22), không tự ghi, không cộng. Kỳ do cửa quyết theo nhịp trả. ----
export type SoTienCong = K["WageBook"];
export type NguoiTraCong = K["PayRhythm"];
export type DongTienCong = K["WageEntry"];
type NhipTra = NonNullable<NguoiTraCong["pay_rhythm"]>;

/** Sổ tiền công của đúng ngày bán: dòng `ngay` của hôm nay và dòng `tuan` mang ngày thứ Bảy là hôm nay. Chỉ đọc khi phiên
 * là chủ quán (`bat`), vì người khác không thấy phần này. */
export function useSoTienCong(ngay: string | undefined, bat: boolean) {
  const api = useApi();
  return useQuery<SoTienCong, ApiFailure>({
    queryKey: ["wage-book", ngay, ngay], enabled: !!ngay && bat,
    queryFn: async () => {
      const r = await call(api.GET("/wage-book", { params: { query: { from: ngay!, to: ngay! } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** Đặt nhịp · ghi · sửa · bỏ: mỗi hàm một lời gọi rồi đọc lại mọi khoá "wage-book". POST ghi không có dấu gửi lại; số
 * trùng kỳ backend chặn bằng `wage_entry_exists`, nên chưa rõ kết quả thì chỉ đọc lại, không tự gửi lại. */
export function useSuaTienCong() {
  const api = useApi();
  const qc = useQueryClient();
  const docLai = () => qc.invalidateQueries({ predicate: (q) => ["wage-book", "day-wages", "day-profit"].includes(String(q.queryKey[0])) });
  return {
    datNhip: async (person_id: number, pay_rhythm: NhipTra) => {
      const r = await call(api.PUT("/pay-rhythms/{person_id}", { params: { path: { person_id } }, body: { pay_rhythm } }));
      await docLai(); return r;
    },
    ghi: async (body: K["WageEntryInput"]) => { const r = await call(api.POST("/wage-entries", { body })); await docLai(); return r; },
    sua: async (wage_entry_id: number, amount_vnd: number, reason: string) => {
      const r = await call(api.PUT("/wage-entries/{wage_entry_id}", { params: { path: { wage_entry_id } }, body: { amount_vnd, reason } }));
      await docLai(); return r;
    },
    bo: async (wage_entry_id: number, reason: string) => {
      const r = await call(api.POST("/wage-entries/{wage_entry_id}/voiding", { params: { path: { wage_entry_id } }, body: { reason } }));
      await docLai(); return r;
    },
  };
}

/** Thứ trong tuần của một ngày lịch YYYY-MM-DD (0 = Chủ nhật … 6 = thứ Bảy) — đọc lịch của ngày bán backend, không đồng hồ. */
export const thuCua = (ngay: string) => new Date(`${ngay}T00:00:00Z`).getUTCDay();
/** Người trả theo tháng điền số của tuần vào thứ Bảy (ADR-166); người trả theo ngày điền mỗi cuối buổi. */
export const coODienHomNay = (nhip: NguoiTraCong["pay_rhythm"], ngay: string) =>
  nhip === "theo_ngay" || (nhip === "theo_thang" && thuCua(ngay) === 6);
/** Dòng còn sống của người ấy cho kỳ có ngày là ngày bán. */
export const dongCuaNguoi = (so: SoTienCong, person_id: number, ngay: string) =>
  so.entries.find((e) => e.worker_person_id === person_id && e.period_date === ngay && e.voided_at === null);
/** Bước *Điền tiền công* xong khi mọi người đã có nhịp trả và ai có ô hôm nay đều đã có số (suy ra 2026-12-17, QLN-14). */
export const tienCongXong = (so: SoTienCong, ngay: string) =>
  so.people.every((p) => p.pay_rhythm !== null && (!coODienHomNay(p.pay_rhythm, ngay) || !!dongCuaNguoi(so, p.person_id, ngay)));

export function loiTienCong(failure: ApiFailure): string {
  if (failure.kind !== "rejected") return "Chưa rõ đã lưu chưa. Đã đọc lại sổ; kiểm tra trước khi lưu lần nữa.";
  switch (failure.code) {
    case "invalid_request":
      if (failure.field === "amount_vnd") return "Nhập số tiền là số nguyên lớn hơn 0.";
      if (failure.field === "reason") return "Nhập lý do, tối đa 500 ký tự.";
      if (failure.field === "period_date") return "Kỳ này chưa điền được (người trả theo tháng chỉ điền vào thứ Bảy). Đã đọc lại sổ.";
      return `Chưa đúng hình (ô ${failure.field ?? "không xác định"}).`;
    case "wage_entry_exists": return "Kỳ này đã có số tiền công. Đã đọc lại sổ.";
    case "wage_entry_not_found": return "Dòng tiền công này đã bị bỏ hoặc không còn. Đã đọc lại sổ.";
    case "pay_rhythm_not_set": return "Người này chưa có nhịp trả. Chọn nhịp trả trước.";
    case "person_not_found": return "Không tìm thấy người này. Đã đọc lại sổ.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán ghi được tiền công.";
    default: return `Chưa lưu được (${failure.code}).`;
  }
}
