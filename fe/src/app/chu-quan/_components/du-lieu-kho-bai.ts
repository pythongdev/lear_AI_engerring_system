"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { call, type ApiFailure, type ApiResult } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { linkYoutube } from "@/components/shared/bai-dao-tao";

// Kho bài học theo vị trí (DTN-03, ADR-189). Khác du-lieu-bai-hoc.ts: file ấy là *bài học rút ra* của trang Tổng kết.
type K = components["schemas"];
export type Bai = K["TrainingLesson"];
export type NoiDung = Omit<K["UpdateTrainingLesson"], "version">;

export function useKhoBai() {
  const api = useApi();
  return useQuery<K["TrainingLessons"], ApiFailure>({ queryKey: ["training-lessons"], queryFn: async () => {
    const r = await call(api.GET("/training-lessons"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
export const noiDungCua = (b: Bai): NoiDung => ({ section: b.section, name: b.name, steps: b.steps, pass_criteria: b.pass_criteria,
  common_mistakes: b.common_mistakes, youtube_link: b.youtube_code && linkYoutube(b.youtube_code) });
const cungNoiDung = (a: NoiDung, b: NoiDung) => a.section === b.section && a.name === b.name && a.steps === b.steps && a.pass_criteria === b.pass_criteria
  && (a.common_mistakes || null) === (b.common_mistakes || null) && (a.youtube_link || null) === (b.youtube_link || null);

function useGhiBai<B>(gui: (b: B) => Promise<ApiResult<Bai>>) {
  const qc = useQueryClient();
  // Lời từ chối vì bài đã đổi, và lần gửi chưa rõ kết quả, đều cần đọc lại sổ thật.
  return useMutation({ mutationFn: gui, retry: false, onSettled: () => Promise.all(["training-lessons", "training-progress"].map((k) => qc.invalidateQueries({ queryKey: [k] }))) });
}
export function useThemBai() {
  const api = useApi();
  return useGhiBai((body: K["CreateTrainingLesson"]) => call(api.POST("/training-lessons", { body })));
}
export function useSuaBai(training_lesson_id: number) {
  const api = useApi();
  return useGhiBai(async (body: K["UpdateTrainingLesson"]) => {
    const r = await call(api.PUT("/training-lessons/{training_lesson_id}", { params: { path: { training_lesson_id } }, body }));
    if (r.ok || r.failure.kind === "rejected" && r.failure.code !== "training_lesson_changed") return r;
    // Mất phản hồi, hay gửi lại sau khi mất phản hồi: đọc bài thật; đã đúng chữ vừa gửi thì là đã lưu, không báo người khác sửa.
    const doc = await call(api.GET("/training-lessons"));
    const that = doc.ok ? doc.data.training_lessons.find((b) => b.training_lesson_id === training_lesson_id) : undefined;
    return that && that.version > body.version && cungNoiDung(noiDungCua(that), body) ? { ok: true as const, data: that } : r;
  });
}
export function useAnBai(training_lesson_id: number) {
  const api = useApi();
  return useGhiBai((body: K["HideTrainingItem"]) => call(api.POST("/training-lessons/{training_lesson_id}/hiding", { params: { path: { training_lesson_id } }, body })));
}
const CHUNG: Partial<Record<string, string>> = {
  training_lesson_changed: "Bài này vừa được sửa ở nơi khác nên chưa lưu. Chép phần bạn vừa gõ, đóng ngăn rồi mở lại để sửa trên bản mới.",
  training_lesson_hidden: "Bài này đã ẩn. Đã đọc lại danh sách.",
  training_lesson_not_found: "Không tìm thấy bài này. Đã đọc lại danh sách.",
  submission_code_conflict: "Lần gửi trước đã thêm bài này rồi. Đóng ngăn, mở bài trong danh sách để sửa.",
  owner_only: "Chỉ chủ quán sửa được bài học.",
  unauthenticated: "Phiên đăng nhập đã hết. Hãy đăng nhập lại.",
};
export function loiBai(f: ApiFailure) {
  if (f.kind !== "rejected") return "Chưa rõ đã lưu hay chưa. Xem lại danh sách; bấm lưu lại cũng không ghi hai lần.";
  if (f.code === "invalid_request") return f.field === "youtube_link"
    ? "Link này không phải một video YouTube. Mở video, bấm Chia sẻ rồi chép link." : "Ô này chưa hợp lệ, có thể quá dài. Kiểm lại rồi lưu.";
  return CHUNG[f.code] ?? `Không lưu được. Mã: ${f.code}`;
}
export const oLoiBai = (f: ApiFailure) => f.kind === "rejected" ? f.field : undefined;
