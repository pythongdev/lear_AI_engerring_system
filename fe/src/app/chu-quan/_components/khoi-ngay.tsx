"use client";
// TQ3 (ADR-175, bản thử docs/product/4-fe/thiet_ke/styke/tong-quan-ui-ux-pro-max-v3.html): vỏ chung của các khối một ngày bán trên
// Quản lý hôm nay. Mỗi khối tự báo bằng nhãn chữ cạnh tên khối; chi tiết mở bằng NganDay. Chỉ bày, không đọc dữ liệu.

import { useId, type ComponentProps, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "cn";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

import { PhanGap, useTrongKhoi } from "./an-hien";
import { leChu, theSatMep } from "./khung-trang";
import { PHAN_CUA_KHOI } from "./mo-san";

const GIO_QUAN = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
/** "HH:MM" giờ Việt Nam của một mốc backend. */
export const gioPhut = (moc: string) => GIO_QUAN.format(new Date(moc));
export const ngayDu = (ngay: string) => ngay.split("-").reverse().join("/");

export type KieuNhan = "danger" | "ok" | "info";
const mauNhan: Record<KieuNhan, string> = {
  danger: "bg-destructive/10 text-destructive",
  ok: "bg-success/10 text-success",
  info: "bg-muted text-muted-foreground",
};
export function NhanKhoi({ kieu, children }: { kieu: KieuNhan; children: ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 text-sm font-semibold ${mauNhan[kieu]}`}>{children}</span>;
}

/** Lề của chữ đứng ngoài thẻ trong một khối: khối đã là một thẻ nên chữ luôn cần lề, cả ở màn rộng (HNG-01). */
export const leTrong = "px-3";

/** Một khối của trang: tên khối, nhãn tự báo, thân. `ma` là tên component ở bản thử, `id` là neo. Nằm trong một trong sáu khối (HNG-01) thì
 * thành một phần gập được; `tenPhan`, `tom` là tên và tóm tắt của phần; `nhanChung`: khối lớn đã báo nhãn này nên phần không nhắc lại. */
export function KhoiNgay({ id, ma, ten, tenPhan, nhan, nhanChung = false, tom, children, className }: {
  id: string; ma: string; ten: string; tenPhan?: string; nhan?: ReactNode; nhanChung?: boolean; tom?: ReactNode; children: ReactNode; className?: string;
}) {
  const idTen = useId();
  const trong = useTrongKhoi();
  if (trong && (PHAN_CUA_KHOI as Record<string, readonly string[]>)[trong.ma]?.includes(id))
    return <PhanGap id={id} ma={ma} ten={tenPhan ?? ten} nhan={nhanChung ? undefined : nhan} tom={tom}>{children}</PhanGap>;
  if (trong) return <div id={id === trong.ma ? undefined : id} data-component={ma} className="min-w-0 scroll-mt-2">{children}</div>;
  return <section id={id} aria-labelledby={idTen} data-component={ma} className={cn("min-w-0 scroll-mt-2", className)}>
    <div className={`mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 ${leChu}`}>
      <h2 id={idTen} className="text-xl font-semibold">{ten}</h2>
      {nhan}
    </div>
    {children}
  </section>;
}

/** Thẻ phẳng của khối; các phần bên trong ngăn bằng đường kẻ. */
export function TheKhoi({ children, className }: { children: ReactNode; className?: string }) {
  if (useTrongKhoi()) return <div className={cn("divide-y", className)}>{children}</div>;
  return <div className={cn("divide-y overflow-hidden rounded-xl border bg-card text-card-foreground", theSatMep, "max-sm:border-x-0", className)}>{children}</div>;
}

type NutProps = Omit<ComponentProps<typeof Button>, "variant" | "size" | "type">;
/** Hàng cuối khối: chữ nói thứ sẽ mở, mũi tên phải. */
export function NutMoNgan({ children, className, ...p }: NutProps) {
  return <Button type="button" variant="ghost" aria-haspopup="dialog"
    className={cn("h-auto min-h-11 w-full justify-between rounded-none px-3 py-2 text-left font-semibold whitespace-normal", className)} {...p}>
    <span className="min-w-0">{children}</span><ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" />
  </Button>;
}

/** Một dòng bấm được mở ngăn: dòng chính, dòng phụ, biểu tượng tuỳ chọn. */
export function DongMoNgan({ chinh, phu, icon, them, className, ...p }: Omit<NutProps, "children"> & {
  chinh: ReactNode; phu?: ReactNode; icon?: ReactNode; them?: ReactNode;
}) {
  return <Button type="button" variant="ghost" aria-haspopup="dialog"
    className={cn("h-auto min-h-14 w-full justify-start gap-3 rounded-none px-3 py-2 text-left text-base font-normal whitespace-normal", className)} {...p}>
    {icon && <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted">{icon}</span>}
    <span className="min-w-0 flex-1">
      <span className="block font-semibold">{chinh}</span>
      {phu && <span className="block text-sm text-muted-foreground">{phu}</span>}
      {them}
    </span>
    <ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" />
  </Button>;
}

/** Hàng chữ trong khối hay ngăn: bên trái tên và dòng phụ, bên phải con số. */
export function DongSo({ ten, phu, so, className }: { ten: ReactNode; phu?: ReactNode; so?: ReactNode; className?: string }) {
  return <li className={cn("flex min-h-12 items-center gap-3 py-2", className)}>
    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><span className="block font-medium">{ten}</span>
      {phu && <span className="block text-sm text-muted-foreground">{phu}</span>}</span>
    {so !== undefined && <span className="shrink-0 text-right tabular-nums">{so}</span>}
  </li>;
}

/** Nguồn đọc của khối lỗi: nói đúng nguồn, có bản cũ thì ghi mốc của bản ấy. Không bao giờ thay bằng 0. */
export function LoiNguon({ children }: { children: ReactNode }) {
  const trong = useTrongKhoi();
  return <Alert role="alert" className={trong ? "rounded-none border-x-0" : "max-sm:rounded-none max-sm:border-x-0"}><AlertDescription>{children}</AlertDescription></Alert>;
}
