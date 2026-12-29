import { Check, CircleAlert, Eye, Minus } from "lucide-react";
import { cn } from "cn";
import type { components } from "@/lib/api/schema";

// Bốn trạng thái của một bài và vòng tiến độ (DTN-04, ADR-189 điểm 4). Trạng thái do backend suy; đây chỉ đặt chữ và hình.
export type TrangThaiBai = components["schemas"]["TrainingLessonStatus"];
export const TEN_TRANG_THAI: Record<TrangThaiBai, string> = { passed: "Làm được", needs_coaching: "Cần kèm thêm", viewed: "Đã xem, chờ kèm", not_started: "Chưa học" };
const HINH = { passed: Check, needs_coaching: CircleAlert, viewed: Eye, not_started: Minus };

/** Nhãn hình kèm chữ, không chỉ bằng màu. */
export function NhanTrangThai({ t, className }: { t: TrangThaiBai; className?: string }) {
  const Hinh = HINH[t];
  return <span className={cn("inline-flex w-fit items-center gap-1 rounded-full border px-2 text-sm font-semibold", t === "passed" && "border-success/40 text-success",
    t === "needs_coaching" && "border-transparent bg-brand-soft text-brand-soft-foreground", t === "viewed" && "border-transparent bg-muted", className)}>
    <Hinh aria-hidden="true" className="size-4 shrink-0" />{TEN_TRANG_THAI[t]}</span>;
}

/** Chữ đầu của hai tiếng cuối tên trong vòng: xanh là làm được, cam là cần kèm thêm. Số luôn viết bằng chữ ở cạnh. */
export function VongTienDo({ ten, lam, kem, tong, className }: { ten: string; lam: number; kem: number; tong: number; className?: string }) {
  const phan = (n: number) => `${tong ? Math.round(n / tong * 100) : 0}%`;
  return <span aria-hidden="true" className={cn("grid size-14 shrink-0 place-items-center rounded-full p-1", className)}
    style={{ background: `conic-gradient(var(--success) ${phan(lam)}, var(--brand) 0 ${phan(lam + kem)}, var(--border) 0)` }}>
    <span className="grid size-full place-items-center rounded-full bg-card text-base font-semibold text-card-foreground">{ten.trim().split(/\s+/).slice(-2).map((x) => x[0]).join("").toUpperCase()}</span></span>;
}
