import Image from "next/image";
import type { ReactNode } from "react";

/** Ảnh bìa đầu bốn trang Thực đơn: tên trang, một câu, một nút chính. Máy xoay ngang thì bìa co lại. */
export function BiaTrang({ anh, ten, phu, nut }: { anh: string; ten: string; phu?: ReactNode; nut?: ReactNode }) {
  return <header className="relative isolate overflow-hidden text-overlay-foreground sm:rounded-2xl">
    <Image src={anh} alt="" fill priority sizes="(max-width: 1240px) 100vw, 1240px" className="-z-20 object-cover" />
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-overlay to-overlay/40" />
    <div className="flex min-h-38 flex-wrap items-end justify-between gap-3 p-3 sm:min-h-56 sm:p-6 landscape:max-lg:min-h-0">
      <div className="min-w-0"><h1 className="text-3xl font-semibold">{ten}</h1>{phu && <p>{phu}</p>}</div>{nut}</div>
  </header>;
}
