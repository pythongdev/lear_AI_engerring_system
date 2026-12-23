"use client";

import { useRef, type ComponentProps, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tieuDe: ReactNode;
  moTa?: ReactNode;
  /** Hàng nút cuối ngăn; nhãn nhóm cho trình đọc màn hình. */
  chan?: ReactNode;
  nhanChan?: string;
  children?: ReactNode;
  className?: string;
  onCloseAutoFocus?: ComponentProps<typeof DialogContent>["onCloseAutoFocus"];
  /** Màn chặn Esc (preventDefault) khi muốn Esc lùi một bậc trong ngăn thay vì đóng — NV2-04. */
  onEscapeKeyDown?: ComponentProps<typeof DialogContent>["onEscapeKeyDown"];
  /** alertdialog cho ngăn xác nhận — NV2-06. */
  role?: "dialog" | "alertdialog";
  /** Nơi nhận focus khi đóng mà nút đã mở không còn trên trang (dòng vừa bị ẩn) — NV2-06. */
  focusThay?: () => HTMLElement | null | undefined;
};

// Ngăn đáy dùng chung (VH-07, 2026-12-10): vẫn là Dialog shadcn — focus vào, giữ Tab, Esc đóng, trả focus về nút mở —
// chỉ đổi cách bày dưới sm: trượt từ đáy, rộng hết màn, đầu ngăn có tiêu đề + nút Đóng 44 px, thân cuộn riêng, chân ngăn
// hai nút chia 1 : 2. Từ sm trở lên là hộp giữa màn. Ngăn đóng là gỡ khỏi DOM nên không lộ ở đáy, không nhận Tab.
// Màu qua token chung (bg-popover, border); chữ, nút và cách gửi do màn cấp.
// Ngăn mở bằng state (không DialogTrigger) thì Radix trả focus về trigger rỗng — focus rơi về body. Nên ngăn nhớ phần tử
// đang có focus lúc mở (onOpenAutoFocus chạy trước khi focus dời vào ngăn) và trả về đó lúc đóng, nếu nó còn trên trang.
export function NganDay({ open, onOpenChange, tieuDe, moTa, chan, nhanChan = "Thao tác", children, className, onCloseAutoFocus, onEscapeKeyDown, role = "dialog", focusThay }: Props) {
  const truoc = useRef<HTMLElement | null>(null);
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent showCloseButton={false} data-component="NganDay" role={role} onEscapeKeyDown={onEscapeKeyDown}
      onOpenAutoFocus={() => { truoc.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; }}
      onCloseAutoFocus={(e) => {
        onCloseAutoFocus?.(e);
        if (e.defaultPrevented) return;
        const nho = truoc.current;
        const ve = nho && nho !== document.body && nho.isConnected ? nho : focusThay?.();
        if (ve) { e.preventDefault(); ve.focus(); }
      }} className={cn(
      "ngan-day flex max-h-[88dvh] flex-col gap-0 overflow-hidden p-0",
      "max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0",
      "max-sm:rounded-none max-sm:rounded-t-2xl max-sm:data-open:zoom-in-100 max-sm:data-open:slide-in-from-bottom",
      "max-sm:data-closed:zoom-out-100 max-sm:data-closed:slide-out-to-bottom max-sm:duration-200 motion-reduce:animate-none",
      className,
    )}>
      <div className="flex items-start gap-2 border-b px-4 py-2">
        <DialogTitle className="min-w-0 flex-1 pt-2.5 text-base leading-snug font-semibold">{tieuDe}</DialogTitle>
        <DialogClose asChild><Button variant="ghost" size="icon" className="size-11 shrink-0" aria-label="Đóng"><X aria-hidden="true" /></Button></DialogClose>
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {moTa && <DialogDescription>{moTa}</DialogDescription>}
        {children}
      </div>
      {chan && <div role="group" aria-label={nhanChan} className="grid grid-cols-[1fr_2fr] gap-2 border-t px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] [&>button]:min-h-11 [&>button]:whitespace-normal">{chan}</div>}
    </DialogContent>
  </Dialog>;
}
