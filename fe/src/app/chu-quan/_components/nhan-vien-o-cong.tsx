"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { NganDay } from "@/components/shared/ngan-day";
import type { OCong } from "./nhan-vien-cham-cong-du-lieu";
import { NutGioVe } from "./gio-ve";
import { FormHuyCong, TickChamCong } from "./nhan-vien-cham-cong-form";
import { gioVietNam, ngayHien, vungCham, type HoSo } from "./nhan-vien-hien-thi";

// NV2-03 (ADR-172 điểm 9): nút công mở ngăn ô công của một ngày — chưa có ô sống thì tick (giờ đến tuỳ chọn, nút Bây giờ chỉ
// cho hôm nay), có ô sống thì xem giờ và huỷ có ghi chú bắt buộc; ô đã huỷ của ngày đứng sau ô sống. NV2-05: mỗi ngày của lịch
// tháng cũng là nút này (`nut` đổi cách bày của nút).
export function NutOCong({ nguoi, o, huy = [], ngay, homNay, bao, chu, nhan, nut, focusThay }: {
  nguoi: HoSo; o: OCong | undefined; huy?: OCong[]; ngay: string; homNay: string; bao: (m: string) => void; chu: ReactNode; nhan: string;
  nut?: Omit<ComponentProps<typeof Button>, "onClick" | "children">;
  /** Nơi nhận focus khi ghi xong mà dòng đã đổi chỗ (nhóm Gọn, ô lọc). */
  focusThay?: ComponentProps<typeof NganDay>["focusThay"];
}) {
  // Nhớ lúc mở ngày có ô sống hay chưa: đọc lại làm ngăn đổi từ tick sang huỷ (hay ngược lại) thì form cũ mất cùng lời báo.
  const [mo, setMo] = useState<{ coO: boolean } | null>(null);
  const [loiBao, setLoiBao] = useState("");
  // Lời báo ghi giờ về đứng riêng: ô công vẫn sống nên form huỷ không mất, không báo trùng với lời báo của nó.
  const [baoVe, setBaoVe] = useState("");
  const dong = () => setMo(null);
  const baoCaHai = (m: string) => { setLoiBao(m); bao(m); };
  const hom = ngay === homNay;
  return <>
    <Button type="button" variant={o ? "secondary" : "outline"} {...nut} className={cn("min-h-11 min-w-11 shrink-0 tabular-nums", nut?.className)} aria-label={nhan}
      onClick={() => { baoCaHai(""); setBaoVe(""); setMo({ coO: !!o }); }}>{chu}</Button>
    <NganDay open={!!mo} onOpenChange={(open) => { if (!open) dong(); }} className={vungCham} focusThay={focusThay}
      tieuDe={`${nguoi.display_name} · ${hom ? "hôm nay " : ""}${ngayHien(ngay)}`}>
      <div data-component="OCongHomNay" className="space-y-3">
        {loiBao && mo && mo.coO !== !!o && <p role="status">{loiBao}</p>}
        {baoVe && <p role="status">{baoVe}</p>}
        {o && <>
          <p className="font-medium">Có đi làm · {o.arrived_at ? `đến ${gioVietNam(o.arrived_at)}` : "không ghi giờ"}{o.left_at && ` · về ${gioVietNam(o.left_at)}`}</p>
          <p className="text-sm text-muted-foreground">Muốn sửa giờ đến, hãy huỷ ô công rồi tick lại và ghi lại giờ về.</p>
          <NutGioVe o={o} ten={nguoi.display_name} bao={(m) => { setBaoVe(m); bao(m); }} />
        </>}
        {huy.length > 0 && <ul aria-label={`Ô công đã huỷ ngày ${ngayHien(ngay)}`} className="divide-y border-y">
          {huy.map((h) => <li key={h.attendance_day_id} className="py-3 text-sm">
            <p className="text-muted-foreground">Đã huỷ{h.arrived_at && ` · giờ đến đã ghi ${gioVietNam(h.arrived_at)}`}</p>
            <p className="break-words whitespace-pre-wrap">{h.cancel_note}</p>
            <p className="text-muted-foreground">Người huỷ: {h.cancelled_by_name}</p>
          </li>)}
        </ul>}
        {o ? <FormHuyCong o={o} bao={baoCaHai} dong={dong} />
          : <TickChamCong nguoi={nguoi.person_id} ten={nguoi.display_name} ngay={ngay} bao={baoCaHai} dong={dong} bayGio={hom} />}
      </div>
    </NganDay>
  </>;
}
