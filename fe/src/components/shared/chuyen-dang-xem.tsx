import { LayoutGrid, List, Rows3, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "cn";

export type DangXem = "the" | "danh-sach" | "gon";

const CAC_DANG: { ma: DangXem; ten: string; icon: LucideIcon }[] = [
  { ma: "the", ten: "Thẻ", icon: LayoutGrid },
  { ma: "danh-sach", ten: "Danh sách", icon: List },
  { ma: "gon", ten: "Gọn", icon: Rows3 },
];

// chiBieuTuong (QR-16): chỉ hiện biểu tượng, chữ vẫn là tên nút cho trình đọc màn hình (sr-only) và hiện khi rê chuột (title).
type Props = { nhan: string; dangChon: DangXem; chon: (dang: DangXem) => void; className?: string; chiBieuTuong?: boolean };

// Chỉ bày ba nút chọn dạng; dữ liệu, thứ tự và cách bày mỗi dạng do màn cấp. Dạng giữ trong state của màn, không lưu máy.
export function ChuyenDangXem({ nhan, dangChon, chon, className, chiBieuTuong = false }: Props) {
  return <div role="group" aria-label={nhan} className={cn("grid grid-cols-3 gap-1 rounded-xl border bg-muted p-1", className)}>
    {CAC_DANG.map(({ ma, ten, icon: Icon }) => <Button key={ma} type="button" size="sm"
      variant={ma === dangChon ? "outline" : "ghost"} aria-pressed={ma === dangChon}
      className={cn("min-h-11 min-w-0 gap-1.5 text-sm", ma === dangChon ? "bg-background shadow-sm" : "text-muted-foreground")}
      title={chiBieuTuong ? ten : undefined} onClick={() => chon(ma)}><Icon aria-hidden="true" />{chiBieuTuong ? <span className="sr-only">{ten}</span> : ten}</Button>)}
  </div>;
}
