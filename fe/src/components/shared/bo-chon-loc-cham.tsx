import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

type Props = {
  nhan: string;
  cacMuc: { ma: string; ten: ReactNode; disabled?: boolean }[];
  dangChon: string | null;
  chon: (ma: string) => void;
  bienTheChon?: "default" | "outline";
  className?: string;
};

// Chỉ bày nhóm chọn; chữ, mã và cách đổi bộ lọc do màn truyền vào.
export function BoChonLocCham({ nhan, cacMuc, dangChon, chon, bienTheChon = "default", className }: Props) {
  return <div role="group" aria-label={nhan} className={className}>
    {cacMuc.map((muc) => <Button key={muc.ma} type="button" className="min-h-11"
      variant={muc.ma === dangChon ? bienTheChon : "outline"} aria-pressed={muc.ma === dangChon}
      disabled={muc.disabled} onClick={() => chon(muc.ma)}>{muc.ten}</Button>)}
  </div>;
}
