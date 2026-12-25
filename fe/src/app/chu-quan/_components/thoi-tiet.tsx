"use client";
// QLN-12 (work/backlog_done/backlog-quan-ly-ngay.md): form *Thời tiết ngày mai* (`ThoiTietNgayMai`, nằm trong *Chuẩn bị ngày mai* từ HNG-07) và dải *Hôm nay: …* (`ThoiTietHomNay`)
// ở đầu *Việc giao*. Năm ô tick được nhiều ô (shop-facts §8.12 lượt ba — bản thiết kế dùng nút chọn một, lời quán thắng).
// Ghi bằng PUT cho ngày mai (ADR-162), xong chỉ làm mất hiệu lực rồi đọc lại.

import { useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { congNgay } from "@/components/shared/du-lieu-bao-nghi";

import {
  CAC_MA_THOI_TIET, loiThoiTiet, ngayCuaMoc, tenThoiTiet, useGhiThoiTiet, useThoiTiet, type MaThoiTiet, type ThoiTietNgay,
} from "./du-lieu-hom-nay";
import { gioVietNam, ngayHien } from "./nhan-vien-hien-thi";

type Nhap = { codes: MaThoiTiet[]; note: string };
const tuBan = (w: ThoiTietNgay | null | undefined): Nhap => ({ codes: w?.codes ?? [], note: w?.note ?? "" });

export function ThoiTietNgayMai({ ngayBan }: { ngayBan: string }) {
  const mai = congNgay(ngayBan, 1);
  const q = useThoiTiet(mai);
  const ghi = useGhiThoiTiet();
  const [nhap, setNhap] = useState<Nhap | null>(null);
  const [dangLuu, setDangLuu] = useState(false);
  const [bao, setBao] = useState("");
  const [loi, setLoi] = useState<{ chu: string; field?: string } | null>(null);
  const chot = useRef(false);
  const id = useId();
  const daGhi = q.data?.weather_day;
  // Chưa sửa thì hiện đúng bản đã ghi; sửa rồi thì giữ bản nháp tới khi lưu xong.
  const hien = nhap ?? tuBan(daGhi);

  async function luu() {
    if (chot.current) return;
    chot.current = true; setDangLuu(true); setBao(""); setLoi(null);
    try {
      const note = hien.note.trim() === "" ? null : hien.note;
      const r = await ghi(mai, { codes: CAC_MA_THOI_TIET.filter((m) => hien.codes.includes(m)), note });
      if (r.ok) { setNhap(null); setBao(`Đã ghi thời tiết ngày ${ngayHien(mai)} lúc ${gioVietNam(r.data.recorded_at)}.`); }
      else setLoi({ chu: loiThoiTiet(r.failure), field: r.failure.kind === "rejected" ? r.failure.field : undefined });
    } finally { chot.current = false; setDangLuu(false); }
  }

  const doi = (m: MaThoiTiet, co: boolean) =>
    setNhap({ ...hien, codes: co ? [...hien.codes.filter((x) => x !== m), m] : hien.codes.filter((x) => x !== m) });
  const loiId = `${id}-loi`;
  return <form aria-label="Thời tiết ngày mai" className="space-y-3" onSubmit={(e) => { e.preventDefault(); void luu(); }}>
    {q.isPending && q.fetchStatus !== "idle" && <p role="status" className="text-sm text-muted-foreground">Đang đọc thời tiết đã ghi…</p>}
    {q.isError && <p role="alert" className="text-sm">Chưa đọc được thời tiết đã ghi; vẫn ghi được.</p>}
    <fieldset disabled={dangLuu} aria-describedby={loi?.field === "codes" ? loiId : `${id}-goi-y`}
      aria-invalid={loi?.field === "codes" || undefined} className="space-y-2">
      <legend className="font-semibold">Mai {ngayHien(mai)} trời thế nào?</legend>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">{CAC_MA_THOI_TIET.map((m) => <label key={m} htmlFor={`${id}-${m}`}
        className="flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2">
        <Checkbox id={`${id}-${m}`} checked={hien.codes.includes(m)} onCheckedChange={(c) => doi(m, c === true)} />
        <span>{tenThoiTiet[m]}</span>
      </label>)}</div>
    </fieldset>
    <label className="block space-y-1" htmlFor={`${id}-ghi-them`}><span>Ghi thêm (không bắt buộc)</span>
      <Input id={`${id}-ghi-them`} maxLength={200} value={hien.note} disabled={dangLuu}
        aria-invalid={loi?.field === "note" || undefined} aria-describedby={loi?.field === "note" ? loiId : undefined}
        onChange={(e) => setNhap({ ...hien, note: e.target.value })} className="min-h-11" />
    </label>
    <p id={`${id}-goi-y`} className="text-sm text-muted-foreground">Điều đã tick hiện ở đầu mục Việc giao của ngày mai.</p>
    {daGhi && !nhap && <p className="text-sm text-muted-foreground">Đã ghi lúc {gioVietNam(daGhi.recorded_at)} · {daGhi.person_name}</p>}
    {loi && <p role="alert" id={loiId} className="text-sm text-destructive">{loi.chu}</p>}
    {bao && <p role="status" className="text-sm">{bao}</p>}
    <Button type="submit" variant="outline" className="min-h-11" disabled={dangLuu}>{dangLuu ? "Đang lưu…" : "Lưu thời tiết"}</Button>
  </form>;
}

/** Dải *Hôm nay: …* đầu khối Việc giao: điều chủ quán đã tick cho ngày bán hiện tại. Chưa ghi thì không hiện. */
export function ThoiTietHomNay({ ngayBan }: { ngayBan: string }) {
  const q = useThoiTiet(ngayBan);
  const w = q.data?.weather_day;
  if (!w) return null;
  const tieuDe = w.codes.length === 0 ? "không tick ô thời tiết nào" : w.codes.map((m) => tenThoiTiet[m]).join(", ");
  return <div role="group" aria-label="Thời tiết hôm nay" data-component="ThoiTietHomNay" className="rounded-lg border bg-muted p-3">
    <p className="font-semibold">Hôm nay: {tieuDe}</p>
    <p className="text-sm text-muted-foreground">Chủ quán ghi lúc {gioVietNam(w.recorded_at)} ngày {ngayHien(ngayCuaMoc(w.recorded_at))}{w.note ? ` · “${w.note}”` : ""}</p>
  </div>;
}
