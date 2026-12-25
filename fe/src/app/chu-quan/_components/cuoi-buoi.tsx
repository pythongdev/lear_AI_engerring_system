"use client";
// QLN-14 (work/backlog_done/backlog-quan-ly-ngay.md): các bước đóng ngày (`ThuTuDongNgay`) theo bản thiết kế
// docs/product/4-fe/thiet_ke/styke/quan-ly-ngay-ui-ux-pro-max.html. Dấu *xong* chỉ ở bước có số backend; bước chưa có cửa đọc chỉ dẫn tới
// màn làm. Phần điền tiền công sang `tien-cong-ngay.tsx` (HNG-04).

import Link from "next/link";
import { useId } from "react";

import { Badge } from "@/components/ui/badge";

export type BuocDong = { ma: string; nd: string; sub: string; den: string; xong: boolean | null };

/** Chín bước theo thứ tự của bản thiết kế; `xong` = null là bước máy chưa có số để biết. */
export function ThuTuDongNgay({ buoc }: { buoc: BuocDong[] }) {
  const tieuDe = useId();
  const coDau = buoc.filter((b) => b.xong !== null);
  const daXong = coDau.filter((b) => b.xong).length;
  return <div className="space-y-2">
    <h3 id={tieuDe} className="text-base font-semibold">Các bước đóng ngày</h3>
    <p className="text-sm text-muted-foreground">
      <span>{daXong}/{coDau.length} bước có dấu đã xong</span> · bước không dấu chủ quán tự xem ở màn làm.
    </p>
    <ol aria-labelledby={tieuDe} className="divide-y">{buoc.map((b, i) => {
      const lam = b.xong ? "Xem" : b.xong === false ? "Làm" : "Mở";
      const lop = "inline-flex min-h-11 min-w-11 items-center justify-end underline";
      return <li key={b.ma} className="flex min-h-11 items-center justify-between gap-3 py-2">
        <div className="min-w-0 space-y-0.5">
          <p className="font-medium">{i + 1}. {b.nd}</p>
          <p className="text-sm text-muted-foreground">
            {b.sub}{b.xong !== null && <>{b.sub && " · "}<Badge variant={b.xong ? "secondary" : "outline"} className="text-sm">{b.xong ? "Đã xong" : "Chưa xong"}</Badge></>}
          </p>
        </div>
        {b.den.startsWith("#") ? <a href={b.den} className={lop} aria-label={`${lam}: ${b.nd}`}>{lam}</a>
          : <Link href={b.den} className={lop} aria-label={`${lam}: ${b.nd}`}>{lam}</Link>}
      </li>;
    })}</ol>
  </div>;
}
