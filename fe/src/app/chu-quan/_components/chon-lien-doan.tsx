import { Button } from "@/components/ui/button";

// Nút liền đoạn chọn một trong nhiều (bản thiết kế `BoChonKy`, TQG-06); vẫn `role="group"` + `aria-pressed` như BoChonLocCham. Tách từ
// khối tuần, tháng cũ ở TKY-03 khi trang Tổng kết cũng dùng. Chỉ bày.
export function ChonLienDoan<M extends string>({ nhan, cacMuc, dangChon, chon, className = "" }: {
  nhan: string; cacMuc: readonly { ma: M; ten: string }[]; dangChon: M; chon: (ma: M) => void; className?: string;
}) {
  return <div role="group" aria-label={nhan} className={`grid w-full auto-cols-fr grid-flow-col gap-1 rounded-xl bg-muted p-1 sm:w-90 ${className}`}>
    {cacMuc.map((muc) => {
      const la = muc.ma === dangChon;
      return <Button key={muc.ma} type="button" variant="ghost" aria-pressed={la}
        className={`min-h-11 font-semibold ${la ? "bg-card text-foreground shadow-sm hover:bg-card dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary" : "text-muted-foreground"}`}
        onClick={() => chon(muc.ma)}>{muc.ten}</Button>;
    })}
  </div>;
}
