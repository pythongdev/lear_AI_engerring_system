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

/** Hình người chỉ là tranh vẽ sẵn, suy từ mã người: máy không giữ ảnh của ai (DTN-07). Tên luôn viết bằng chữ ở cạnh. */
export const hinhNguoi = (id: number) => `/images/nguoi/${id % 7}.svg`;

/** Hình người trong vòng: xanh là làm được, cam là cần kèm thêm. Số luôn viết bằng chữ ở cạnh. */
export function VongTienDo({ id, lam, kem, tong, className }: { id: number; lam: number; kem: number; tong: number; className?: string }) {
  const phan = (n: number) => `${tong ? Math.round(n / tong * 100) : 0}%`;
  return <span aria-hidden="true" className={cn("block size-14 shrink-0 rounded-full p-1", className)}
    style={{ background: `conic-gradient(var(--success) ${phan(lam)}, var(--brand) 0 ${phan(lam + kem)}, var(--border) 0)` }}>
    {/* eslint-disable-next-line @next/next/no-img-element -- SVG tĩnh nhỏ, bộ tối ưu của Next không nhận */}
    <img src={hinhNguoi(id)} alt="" className="size-full rounded-full border-2 border-card" /></span>;
}
