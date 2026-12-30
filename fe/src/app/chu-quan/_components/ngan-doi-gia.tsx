"use client";
// Đổi giá gốc của một thành phần, mở từ bảng giá (SMN-11): nói món nào đổi theo, combo nào không (SMN-03), giá lệch lớn thì hỏi lại.
import Link from "next/link";
import { useState } from "react";
import { useGiuPhanDangGhi, useNutLuiDong } from "@/components/shared/giu-phan-dang-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { CacLanDoiGia } from "./cac-lan-doi-gia";
import { KeoTheoGiaGoc, useHoiLaiGia } from "./doi-gia-keo-theo";
import { canDocLaiGia, loiMenuGia, tienGia, useDocLaiMenuGia, useLenhGia } from "./du-lieu-menu-gia";
import type { Mon } from "./du-lieu-san-pham";
import { FormPhan, OChu, type Hong, type LoiO } from "./form-phan";
import { vienRo } from "./khung-trang";

type ThanhPhan = Mon["components"][number];
function DoiGia({ tp, giu, bao, dong }: { tp: ThanhPhan; giu: ReturnType<typeof useGiuPhanDangGhi>; bao: (chu: string) => void; dong: () => void }) {
  const ghi = useLenhGia(), docLai = useDocLaiMenuGia();
  const [gia, setGia] = useState(String(tp.base_price_vnd));
  const hoiLai = useHoiLaiGia(tp.base_price_vnd, gia);
  const xet = (): LoiO => !/^\d+$/.test(gia) || !Number.isSafeInteger(Number(gia)) ? { base_price_vnd: "Ghi số đồng, từ 0 trở lên." } : Number(gia) === tp.base_price_vnd ? { base_price_vnd: "Giá này đang dùng rồi, chưa đổi gì." } : {};
  async function gui(reason: string): Promise<Hong | void> {
    if (hoiLai.phaiHoi()) return { loi: "" };
    const r = await ghi({ loai: "gia", id: tp.menu_component_id }, reason, Number(gia));
    if (!r.ok) {
      if (canDocLaiGia(r.failure)) void docLai(true);
      return { o: r.failure.kind === "rejected" ? r.failure.field : undefined, loi: loiMenuGia(r.failure) };
    }
    giu.sach();
    bao(await docLai(true) ? `Đã đổi giá gốc ${tp.component_name}.` : `Đã đổi giá gốc ${tp.component_name} nhưng chưa đọc lại được. Bảng đang là bản đọc trước, hãy đọc lại.`);
    dong();
  }
  return <FormPhan ten={`Đổi giá gốc ${tp.component_name}`} nut="Lưu giá mới" cacO={["base_price_vnd"]} xet={xet} gui={gui} thoi={() => { giu.sach(); dong(); }}>{(loi) => <>
    <OChu so nhan={`Giá gốc một phần ${tp.component_name} (đồng)`} o="base_price_vnd" loi={loi} value={gia} onChange={(e) => setGia(e.target.value.trim())} />
    {hoiLai.khoi}<KeoTheoGiaGoc thanhPhanId={tp.menu_component_id} /></>}</FormPhan>;
}

export function NganDoiGia({ ten, mon, loiMon, dong, bao }: { ten: string; mon?: Mon; loiMon: boolean; dong: () => void; bao: (chu: string) => void }) {
  const giu = useGiuPhanDangGhi();
  const tps = mon?.components ?? [];
  const [chon, setChon] = useState<number | null>(null);
  const tp = tps.length === 1 ? tps[0] : tps.find((x) => x.menu_component_id === chon);
  const roi = () => giu.thu(dong);
  useNutLuiDong(true, roi);
  return <><NganDay open onOpenChange={(v) => { if (!v) roi(); }} tieuDe={`Đổi giá gốc, ${ten}`} className={vienRo}><div className="space-y-4 text-base">
    {!mon ? <p role={loiMon ? "alert" : "status"}>{loiMon ? "Chưa đọc được thành phần của món. Hãy đóng ngăn và đọc lại." : "Đang đọc thành phần của món…"}</p>
      : tps.length === 0 ? <p>Món chưa có thành phần nào nên chưa có giá gốc. <Link className="underline" href="/chu-quan/san-pham">Thêm ở Sản phẩm</Link></p>
      : tps.length > 1 && <fieldset><legend className="font-medium">Đổi giá của thành phần nào?</legend>{tps.map((x) => <label key={x.menu_component_id} className="flex min-h-11 items-center gap-3">
        <input type="radio" className="size-5 accent-brand" name="thanh-phan" checked={tp === x} onChange={() => giu.thu(() => setChon(x.menu_component_id))} />
        <span>{x.quantity} {x.component_name}, đang {tienGia(x.base_price_vnd)} một phần</span></label>)}</fieldset>}
    {tp && <div {...giu.vung}><DoiGia key={tp.menu_component_id} tp={tp} giu={giu} bao={bao} dong={dong} /></div>}
    {tp && <CacLanDoiGia key={`lan-${tp.menu_component_id}`} loai="component" id={tp.menu_component_id} />}
  </div></NganDay>{giu.hoi}</>;
}
