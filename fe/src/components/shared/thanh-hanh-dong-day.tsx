import type { ReactNode } from "react";
import { cn } from "cn";

type Props = {
  nhan: string;
  children: ReactNode;
  className?: string;
};

// Chỉ bày hàng nút; chữ, kiểu nút và hành động do màn truyền vào.
export function ThanhHanhDongDay({ nhan, children, className }: Props) {
  return <div role="group" aria-label={nhan} className={cn(
    "sticky -bottom-4 -mx-4 -mb-4 grid auto-cols-fr grid-flow-col gap-2 rounded-b-xl border-t bg-popover p-4 pt-3 [&>button]:min-w-0 [&>button]:whitespace-normal sm:static sm:mx-0 sm:mb-0 sm:flex sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:[&>button]:whitespace-nowrap",
    className,
  )}>{children}</div>;
}
