"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import type { Bai } from "./du-lieu-kho-bai";

// Lộ trình và trạng thái từng bài của mọi người học (DTN-04, ADR-189 điểm 4, 6). Trạng thái, số bài và bài dạy tiếp do backend suy.
type K = components["schemas"];
export type NguoiHoc = K["TrainingProgress"];
export type BaiHoc = K["TrainingLessonProgress"];

export function useTienDo() {
  const api = useApi();
  return useQuery<K["TrainingProgressList"], ApiFailure>({ queryKey: ["training-progress"], queryFn: async () => {
    const r = await call(api.GET("/training-progress"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
/** Ghi một lần chấm cho một bài. Kết quả nào cũng đọc lại sổ thật: mất phản hồi vẫn có thể đã ghi. */
export function useGhiNhanBai() {
  const api = useApi(), qc = useQueryClient();
  return useMutation({ retry: false, mutationFn: (body: K["CreateTrainingRecord"]) => call(api.POST("/training-records", { body })),
    onSettled: () => Promise.all(["training-progress", "training-records"].map((k) => qc.invalidateQueries({ queryKey: [k] }))) });
}
export function loiGhiNhanBai(f: ApiFailure) {
  if (f.kind !== "rejected") return "Chưa rõ đã ghi hay chưa. Bấm lưu lại với cùng nội dung cũng không ghi hai lần.";
  switch (f.code) {
    case "invalid_request": return f.field === "remark" ? "Lời ghi chưa hợp lệ, nhiều nhất 500 chữ." : "Dữ liệu chưa hợp lệ. Hãy kiểm tra lại ô này.";
    case "training_lesson_hidden": return "Bài này đã ẩn nên không ghi thêm được.";
    case "training_lesson_not_found": return "Không tìm thấy bài này.";
    case "person_not_found": return "Không tìm thấy người này.";
    case "submission_code_conflict": return "Lần gửi trước đã ghi rồi, với nội dung khác. Đóng ngăn, xem lại ở mục Ghi nhận rồi sửa nếu cần.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    default: return `Không lưu được. Mã: ${f.code}`;
  }
}

export const canKem = (p: NguoiHoc) => p.lessons.filter((b) => b.status === "viewed" || b.status === "needs_coaching");
const soBai = (p: NguoiHoc, t: BaiHoc["status"]) => p.lessons.filter((b) => b.status === t).length;
export const soKem = (p: NguoiHoc) => soBai(p, "needs_coaching");
/** *1 bài chờ kèm, 2 bài cần kèm thêm*; không có gì thì chuỗi rỗng. */
export const chuCanKem = (p: NguoiHoc) => [[soBai(p, "viewed"), "chờ kèm"], [soKem(p), "cần kèm thêm"]].filter(([n]) => n).map(([n, t]) => `${n} bài ${t}`).join(", ");
export const nguoiHocBai = (ds: NguoiHoc[], bai: number) => ds.flatMap((p) => { const b = p.lessons.find((x) => x.training_lesson_id === bai); return b ? [{ p, b }] : []; });
export const chuLamDuoc = (ds: NguoiHoc[], bai: number) => {
  const h = nguoiHocBai(ds, bai);
  return h.length ? `${h.filter((x) => x.b.status === "passed").length} trên ${h.length} người làm được` : "Chưa ai học";
};
const ngay = (iso: string) => new Date(iso).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit" });
export const viSao = (b: BaiHoc) => b.status === "needs_coaching" ? `Lần trước chưa được: ${b.last_record?.remark ?? "chưa ghi vì sao"}`
  : b.status === "viewed" && b.viewed_at ? `Đã xem ngày ${ngay(b.viewed_at)}, chờ làm thử` : "Bài kế tiếp trong lộ trình";
/** Bài chưa có video mà nhiều người chưa làm được nhất; bằng nhau thì theo thứ tự kho bài. */
export function nenQuay(kho: Bai[], ds: NguoiHoc[]) {
  let nhat: { bai: Bai; so: number } | undefined;
  for (const bai of kho) {
    if (bai.youtube_code) continue;
    const so = nguoiHocBai(ds, bai.training_lesson_id).filter((x) => x.b.status !== "passed").length;
    if (so > (nhat?.so ?? 0)) nhat = { bai, so };
  }
  return nhat;
}
