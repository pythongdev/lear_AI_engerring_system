"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { Check, ImagePlus, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ThanhHanhDongDay } from "@/components/shared/thanh-hanh-dong-day";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { favouriteSetImageKeyValues, type components } from "@/lib/api/schema";
import { guiDong, useGhiYeuThich, type Bo } from "./du-lieu";

// YEUTHICHMOI-10 (ADR-168): danh sách khoá do hợp đồng sở hữu (enum FavouriteSetImageKey); FE chỉ ánh xạ khoá → tệp ảnh
// trình bày. Record trên kiểu sinh ra: hợp đồng thêm khoá mà thiếu dòng ở đây thì không biên dịch được.
export type KhoaAnh = components["schemas"]["FavouriteSetImageKey"];
export const ANH_BO: Record<KhoaAnh, { tep: string; ten: string }> = {
  "suat-trung": { tep: "suat-trung.jpeg", ten: "Suất trứng" },
  "suat-gio": { tep: "suat-gio.jpeg", ten: "Suất giò" },
  "suat-day-du": { tep: "suat-day-du.jpeg", ten: "Suất đầy đủ" },
  "day-du-trung-chin": { tep: "suat-day-du-trung-chin.png", ten: "Đầy đủ trứng chín" },
  "dia-banh-cuon": { tep: "banh-cuon-minh-hoa.jpg", ten: "Đĩa bánh cuốn" },
  "banh-cuon-canh": { tep: "banh-cuon.png", ten: "Bánh cuốn và canh" },
  gio: { tep: "gio.jpeg", ten: "Giò" },
  "banh-trung": { tep: "trung.jpeg", ten: "Bánh trứng" },
  "mam-combo": { tep: "combo-menu.png", ten: "Mâm combo" },
};
export const anhBo = (k: KhoaAnh) => `/images/san-pham/${ANH_BO[k].tep}`;

// Khối ChonAnhBo: nhóm radio thật, ô đầu *Không ảnh* (null) chọn sẵn khi bộ chưa có ảnh.
export function ChonAnhBo({ giaTri, chon, legend = "Ảnh của bộ · không bắt buộc", disabled = false }: {
  giaTri: KhoaAnh | null; chon: (k: KhoaAnh | null) => void; legend?: string; disabled?: boolean;
}) {
  const ten = useId();
  const o = (k: KhoaAnh | null, nhan: string, ruot: React.ReactNode) => <label key={k ?? "khong"} className={`yt-anh-opt${k ? "" : " yt-anh-none"}`} data-on={giaTri === k || undefined}>
    <input className="sr-only" type="radio" name={ten} checked={giaTri === k} aria-label={nhan} disabled={disabled} onChange={() => chon(k)} />
    {ruot}<span className="yt-anh-ck" aria-hidden="true"><Check /></span>
  </label>;
  return <fieldset className="yt-anh-chon" data-khoi="ChonAnhBo" disabled={disabled}><legend>{legend}</legend><div className="yt-anh-grid">
    {o(null, "Không dùng ảnh", <><ImagePlus aria-hidden="true" /><span>Không ảnh</span></>)}
    {favouriteSetImageKeyValues.map((k) => o(k, ANH_BO[k].ten, <Image src={anhBo(k)} alt="" fill sizes="96px" />))}
  </div></fieldset>;
}

// Ô ảnh đầu thẻ bộ: bấm mở ngăn chọn ảnh; đổi ảnh gửi lại PUT bộ với tên và các dòng đang có (ADR-168 điểm 6).
export function OAnhBo({ bo, moiDangNhap }: { bo: Bo; moiDangNhap: () => void }) {
  const [mo, setMo] = useState(false);
  const nhan = `${bo.image_key ? "Đổi ảnh" : "Chọn ảnh"} cho bộ ${bo.name}`;
  return <>
    <button type="button" className="yt-anh-slot" aria-label={nhan} onClick={() => setMo(true)}>
      {bo.image_key ? <><Image src={anhBo(bo.image_key)} alt="" fill sizes="64px" /><span className="yt-anh-doi" aria-hidden="true"><Pencil /></span></>
        : <><ImagePlus aria-hidden="true" /><span>Thêm ảnh</span></>}
    </button>
    {mo && <NganChonAnhBo bo={bo} moiDangNhap={moiDangNhap} dong={() => setMo(false)} />}
  </>;
}

function NganChonAnhBo({ bo, moiDangNhap, dong }: { bo: Bo; moiDangNhap: () => void; dong: () => void }) {
  const api = useApi(); const ghi = useGhiYeuThich(moiDangNhap);
  const [chon, setChon] = useState<KhoaAnh | null>(bo.image_key ?? null);
  async function dung() {
    const ok = await ghi.gui(() => call(api.PUT("/customer-accounts/current/favourite-sets/{favourite_set_id}", {
      params: { path: { favourite_set_id: bo.favourite_set_id } }, body: { name: bo.name, image_key: chon, lines: bo.lines.map(guiDong) } })));
    if (ok) dong();
  }
  return <Dialog open onOpenChange={(open) => { if (!open && !ghi.busy) dong(); }}>
    <DialogContent showCloseButton={false} className="yt-theme yt-dialog yt-sheet max-h-[calc(100dvh-2rem)] min-w-0 overflow-y-auto" data-khoi="NganDay · Chọn ảnh bộ">
      <div className="yt-sheet-head"><DialogTitle>Ảnh cho bộ</DialogTitle>
        <Button type="button" variant="ghost" size="icon" className="yt-sheet-close" aria-label="Đóng chọn ảnh" disabled={ghi.busy} onClick={dong}><X aria-hidden="true" /></Button></div>
      <DialogDescription>Chọn một ảnh có sẵn cho bộ “{bo.name}”. Chọn Không ảnh để để trống.</DialogDescription>
      <ChonAnhBo giaTri={chon} chon={setChon} legend="Ảnh có sẵn của quán" disabled={ghi.busy} />
      {ghi.loi && <p role="alert">{ghi.loi}</p>}
      <ThanhHanhDongDay nhan="Huỷ hoặc dùng ảnh" className="yt-sheet-actions">
        <Button type="button" variant="outline" className="min-h-11" disabled={ghi.busy} onClick={dong}>Huỷ</Button>
        <Button type="button" className="min-h-11" disabled={ghi.busy} onClick={() => void dung()}>{ghi.busy ? "Đang lưu…" : "Dùng ảnh này"}</Button>
      </ThanhHanhDongDay>
    </DialogContent>
  </Dialog>;
}
