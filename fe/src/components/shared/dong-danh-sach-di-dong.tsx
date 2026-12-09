"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { cn } from "cn";

const DUOI_SM = "(max-width: 639.98px)";

function doc() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && !!window.matchMedia(DUOI_SM)?.matches;
}
function theoDoi(bao: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const media = window.matchMedia(DUOI_SM);
  media?.addEventListener?.("change", bao);
  return () => media?.removeEventListener?.("change", bao);
}

// Màn chọn MỘT cách bày: dưới sm thì danh sách, còn lại (kể cả SSR, jsdom chưa giả matchMedia) thì bảng như cũ.
export function useDuoiSm() {
  return useSyncExternalStore(theoDoi, doc, () => false);
}

type Props = { tieuDe: ReactNode; phu?: ReactNode; so?: ReactNode; hanhDong?: ReactNode; children?: ReactNode; className?: string };

// Dòng danh sách thay dòng bảng dưới sm. Chỉ bày; chữ, số tiền, màu chữ và màu nền do màn cấp (kế thừa màn).
export function DongDanhSachDiDong({ tieuDe, phu, so, hanhDong, children, className }: Props) {
  return <li className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2 border-b py-3 last:border-b-0", className)}>
    <div data-o="tieu-de" className="min-w-0 font-semibold [overflow-wrap:anywhere]">{tieuDe}</div>
    {so !== undefined && <div data-o="so" className="text-right font-semibold tabular-nums">{so}</div>}
    {phu !== undefined && <div data-o="phu" className="col-span-2 min-w-0 text-sm [overflow-wrap:anywhere]">{phu}</div>}
    {children !== undefined && <div data-o="noi-dung" className="col-span-2 min-w-0">{children}</div>}
    {hanhDong !== undefined && <div data-o="hanh-dong" className="col-span-2 flex flex-wrap justify-end gap-2 [&_button]:min-h-11">{hanhDong}</div>}
  </li>;
}
