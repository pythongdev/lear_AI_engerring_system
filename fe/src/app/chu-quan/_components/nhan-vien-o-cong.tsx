"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { NganDay } from "@/components/shared/ngan-day";
import type { OCong } from "./nhan-vien-cham-cong-du-lieu";
import { FormHuyCong, TickChamCong } from "./nhan-vien-cham-cong-form";
import { gioVietNam, ngayHien, type HoSo } from "./nhan-vien-hien-thi";

// NV2-03 (ADR-172 điểm 9): nút công ở mỗi dòng mở ngăn ô công của một ngày — chưa có ô sống thì tick (giờ đến tuỳ chọn,
// nút Bây giờ chỉ cho hôm nay), có ô sống thì xem giờ và huỷ có ghi chú bắt buộc. Cùng hai cửa và cùng form với lịch tháng.
export function NutOCong({ nguoi, o, ngay, homNay, bao, chu, nhan }: {
  nguoi: HoSo; o: OCong | undefined; ngay: string; homNay: string; bao: (m: string) => void; chu: string; nhan: string;
}) {
  const [mo, setMo] = useState(false);
  const dong = () => setMo(false);
  const hom = ngay === homNay;
  return <>
    <Button type="button" variant={o ? "secondary" : "outline"} className="min-h-11 shrink-0 tabular-nums" aria-label={nhan}
      onClick={() => { bao(""); setMo(true); }}>{chu}</Button>
    <NganDay open={mo} onOpenChange={setMo} tieuDe={`${nguoi.display_name} · ${hom ? "hôm nay " : ""}${ngayHien(ngay)}`}>
      <div data-component="OCongHomNay" className="space-y-3">
        {o ? <>
          <p className="font-medium">Có đi làm · {o.arrived_at ? `đến ${gioVietNam(o.arrived_at)}` : "không ghi giờ"}</p>
          <p className="text-sm text-muted-foreground">Muốn sửa giờ đến, hãy huỷ ô công rồi tick lại.</p>
          <FormHuyCong o={o} bao={bao} dong={dong} />
        </> : <TickChamCong nguoi={nguoi.person_id} ten={nguoi.display_name} ngay={ngay} bao={bao} dong={dong} bayGio={hom} />}
      </div>
    </NganDay>
  </>;
}
