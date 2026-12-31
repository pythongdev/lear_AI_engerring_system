import type { ReactNode } from "react";

import { ThanhTabKhach } from "@/components/khach/thanh-tab-khach";
import { cn } from "cn";

// T-603: khung xương dùng chung cho lần tải đầu (docs/product/4-fe/01-khung-fe.md §6 hàng Chỉ báo tải).
const O = "block animate-pulse rounded-md bg-foreground/10 motion-reduce:animate-none";

function Dong() {
  return <span className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
    <span className={cn(O, "size-16 shrink-0 rounded-xl")} />
    <span className="block flex-1 space-y-2.5"><span className={cn(O, "h-4 w-3/5")} /><span className={cn(O, "h-3 w-4/5")} /><span className={cn(O, "h-3 w-1/4")} /></span>
  </span>;
}

/** Lần đọc đầu của khối chính trong một màn: lời tải nhìn thấy được, dưới là các dòng xương. */
export function KhungXuongDoc({ chu, dong = 3, className }: { chu: ReactNode; dong?: number; className?: string }) {
  return <div className={cn("space-y-3", className)}>
    <p role="status" className="text-sm text-muted-foreground">{chu}</p>
    <div aria-hidden="true" className="space-y-3">{Array.from({ length: dong }, (_, i) => <Dong key={i} />)}</div>
  </div>;
}

/** Cả trang chưa có gì để bày: chuyển trang, chờ server, chờ phiên. `khach` và `menu` giữ thanh tab đáy để nó không nháy. */
export function KhungTaiTrang({ kieu = "quan-ly", chu = "Đang tải trang…", coTab = kieu !== "quan-ly" }: {
  kieu?: "quan-ly" | "khach" | "menu"; chu?: string; coTab?: boolean;
}) {
  return <>
    <div data-component="KhungTaiTrang" className={cn("mx-auto w-full p-4", kieu === "quan-ly" ? "max-w-6xl sm:p-6" : "max-w-[472px]", coTab && "pb-24")}>
      <p role="status" className="sr-only">{chu}</p>
      <div aria-hidden="true" className="space-y-4">
        <span className="flex items-center gap-3">
          {kieu !== "quan-ly" && <span className={cn(O, "size-12 shrink-0 rounded-xl")} />}
          <span className="block flex-1 space-y-2"><span className={cn(O, "h-6 w-2/5")} /><span className={cn(O, "h-3 w-3/5")} /></span>
        </span>
        {kieu === "menu" && <>
          <span className={cn(O, "h-11 w-full rounded-xl")} />
          <span className="flex gap-2 overflow-hidden">{[0, 1, 2, 3].map((i) => <span key={i} className={cn(O, "h-9 w-24 shrink-0 rounded-full")} />)}</span>
        </>}
        <span className={cn("grid gap-3", kieu === "quan-ly" && "md:grid-cols-2")}>{[0, 1, 2, 3].map((i) => <Dong key={i} />)}</span>
      </div>
    </div>
    {coTab && <ThanhTabKhach />}
  </>;
}
