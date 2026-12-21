"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { guiDong, useGhiYeuThich, type Bo, type Dong, type Menu } from "./du-lieu";
import { MoTaDong, tenDong } from "./the";
import { DungDia } from "./dung-dia";
import { ThanhHanhDongDay } from "@/components/shared/thanh-hanh-dong-day";
import { ChonAnhBo, type KhoaAnh } from "./anh-bo";

export type HopBo = { kind: "da_luu"; lines: Dong[] } | { kind: "rieng"; bo?: Bo };
type Props = { hop: HopBo; menu: Menu; yeuThich: Dong[]; dong: () => void; moiDangNhap: () => void };

export function HopSuaBo(props: Props) {
  return props.hop.kind === "rieng"
    ? <DungDia {...props} bo={props.hop.bo} />
    : <HopLuuBo {...props} lines={props.hop.lines} />;
}

// Hộp Lưu thành bộ giữ nguyên dữ liệu, kiểm tra và lệnh ghi của hộp cũ.
function HopLuuBo({ menu, lines: dauVao, dong, moiDangNhap }: Omit<Props, "hop"> & { lines: Dong[] }) {
  const api = useApi(); const ghi = useGhiYeuThich(moiDangNhap); const id = useId();
  const [name, setName] = useState(""); const [anh, setAnh] = useState<KhoaAnh | null>(null);
  const [lines] = useState(() => dauVao.filter((d) => d.available).map(guiDong));
  const [kiemTra, setKiemTra] = useState(false);
  const ten = name.trim();
  const loiTen = !ten || [...ten].length > 60 ? "Tên bộ cần từ 1 đến 60 ký tự." : "";
  const loiDong = !lines.length ? "Hãy chọn ít nhất một món." : lines.length > 20 ? "Mỗi bộ chỉ có tối đa 20 dòng món."
    : lines.some((d) => !Number.isInteger(d.quantity) || d.quantity < 1 || d.quantity > 99) ? "Số lượng phải từ 1 đến 99." : "";
  async function luu() {
    setKiemTra(true);
    if (loiTen || loiDong) return;
    const ok = await ghi.gui(() => call(api.POST("/customer-accounts/current/favourite-sets", { body: { kind: "da_luu", name: ten, image_key: anh, lines } })));
    if (ok) dong();
  }
  return <Dialog open onOpenChange={(open) => { if (!open && !ghi.busy) dong(); }}>
    <DialogContent showCloseButton={false} className="yt-theme yt-dialog yt-sheet max-h-[calc(100dvh-2rem)] min-w-0 overflow-y-auto">
      <DialogTitle>Lưu bộ yêu thích</DialogTitle><DialogDescription>Chọn món bạn thích và lưu thành bộ món của mình.</DialogDescription>
      <form noValidate className="min-w-0 space-y-4" onSubmit={(e) => { e.preventDefault(); void luu(); }}>
        <fieldset disabled={ghi.busy} className="min-w-0 space-y-4">
          <label className="block space-y-2" htmlFor={`${id}-ten`}>Tên bộ</label>
          <Input id={`${id}-ten`} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={kiemTra && !!loiTen} aria-describedby={kiemTra && loiTen ? `${id}-loi-ten` : undefined} autoComplete="off" />
          {kiemTra && loiTen && <p id={`${id}-loi-ten`} role="alert">{loiTen}</p>}
          <ChonAnhBo giaTri={anh} chon={setAnh} disabled={ghi.busy} />
          <h3 className="yt-sheet-subhead">Món sẽ lưu</h3>
          {lines.map((d, i) => <section key={i} aria-label={`Dòng ${i + 1}`} className="yt-choice space-y-2 py-3">
            <h3 className="font-semibold">{tenDong(d, menu)}</h3><MoTaDong dong={d} menu={menu} /><p>Số lượng: {d.quantity}</p>
          </section>)}
          {kiemTra && loiDong && <p role="alert">{loiDong}</p>}
        </fieldset>
        {ghi.loi && <p role="alert">{ghi.loi}</p>}
        <ThanhHanhDongDay nhan="Huỷ hoặc lưu bộ" className="yt-sheet-actions">
          <Button type="button" variant="outline" className="min-h-11" disabled={ghi.busy} onClick={dong}>Huỷ</Button>
          <Button type="submit" className="min-h-11" disabled={ghi.busy}>{ghi.busy ? "Đang lưu…" : "Lưu bộ"}</Button>
        </ThanhHanhDongDay>
      </form>
    </DialogContent>
  </Dialog>;
}
