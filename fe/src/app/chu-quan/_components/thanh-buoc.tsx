import { Check } from "lucide-react";
import { cn } from "cn";

/** Thanh bước của form nhiều bước (Thêm món, Lập combo): bước đã qua có dấu tick, bước đang mở có aria-current. */
export function ThanhBuoc({ buoc, ten }: { buoc: number; ten: readonly string[] }) {
  return <ol aria-label="Các bước" className="grid auto-cols-fr grid-flow-col gap-2 pb-1">
    {ten.map((t, i) => <li key={t} aria-current={i === buoc ? "step" : undefined} className={cn(
      "flex items-center gap-2 border-t-[3px] pt-2 text-sm text-muted-foreground",
      i === buoc && "border-brand font-semibold text-foreground", i < buoc && "border-foreground text-foreground",
    )}>{i < buoc ? <Check aria-label="Đã xong" className="size-4" /> : <span>{i + 1}</span>}{t}</li>)}
  </ol>;
}
