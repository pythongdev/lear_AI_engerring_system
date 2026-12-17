"use client";
// QLN-13 (work/backlog-quan-ly-ngay.md): khối *Ghi nhanh* (`GhiNhanh`) và phần nhắc lại ở *Cuối buổi* (`GhiNhanhCuoiBuoi`).
// Ghi chú của chủ quán theo ngày bán backend (ADR-164); cuối buổi đọc cửa riêng trả ghi chú chưa xong của ngày
// (shop-facts §8.12 điểm 4 (c)). Ghi âm chưa có — chờ QLN-08. Ghi xong chỉ làm mất hiệu lực rồi đọc lại.

import { useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import { loiDocHomNay, loiGhiNhanh, useGhiNhanh, useGhiNhanhCuoiBuoi, useSuaGhiNhanh, type GhiChuNhanh } from "./du-lieu-hom-nay";
import { gioVietNam } from "./nhan-vien-hien-thi";

/** Một khoá ghi dùng chung cho mọi nút của một danh sách: một lần bấm một lời gọi. */
function useLamMot() {
  const s = useSuaGhiNhanh();
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState("");
  const [loi, setLoi] = useState("");
  const chot = useRef(false);
  async function lam(viec: (x: typeof s) => ReturnType<typeof s.them>, chu: string, xong?: () => void) {
    if (chot.current) return;
    chot.current = true; setDang(true); setBao(""); setLoi("");
    try {
      const r = await viec(s);
      if (r.ok) { xong?.(); setBao(chu); } else setLoi(loiGhiNhanh(r.failure));
    } finally { chot.current = false; setDang(false); }
  }
  return { lam, dang, bao, loi };
}

function DanhSachGhiChu({ ds, l }: { ds: GhiChuNhanh[]; l: ReturnType<typeof useLamMot> }) {
  const id = useId();
  return <ul className="divide-y">{ds.map((g) => {
    const xong = g.done_at !== null;
    return <li key={g.quick_note_id} className="flex min-h-11 items-start gap-3 py-2">
      <Checkbox id={`${id}-${g.quick_note_id}`} className="mt-1 size-5" checked={xong} disabled={l.dang}
        aria-label={`${xong ? "Bỏ đánh dấu xong" : "Đánh dấu xong"}: ${g.body}`}
        onCheckedChange={(c) => void l.lam((s) => s.danhDau(g.quick_note_id, c === true),
          c === true ? "Đã đánh dấu xong." : "Đã bỏ đánh dấu xong.")} />
      <label htmlFor={`${id}-${g.quick_note_id}`} className="min-h-11 min-w-0 flex-1">
        <span className={xong ? "text-muted-foreground line-through" : undefined}>{g.body}</span>
        <span className="block text-sm text-muted-foreground">Ghi lúc {gioVietNam(g.created_at)}{xong ? ` · xong lúc ${gioVietNam(g.done_at!)}` : ""}</span>
      </label>
      <Button variant="outline" className="min-h-11" disabled={l.dang} aria-label={`Ẩn ghi chú: ${g.body}`}
        onClick={() => void l.lam((s) => s.an(g.quick_note_id), "Đã ẩn ghi chú.")}>Ẩn</Button>
    </li>;
  })}</ul>;
}

function Bao({ l }: { l: ReturnType<typeof useLamMot> }) {
  return <>
    {l.loi && <p role="alert" className="text-sm text-destructive">{l.loi}</p>}
    {l.bao && <p role="status" className="text-sm">{l.bao}</p>}
  </>;
}

export function GhiNhanh({ ngayBan }: { ngayBan: string }) {
  const q = useGhiNhanh(ngayBan);
  const l = useLamMot();
  const [chu, setChu] = useState("");
  const id = useId();
  return <div data-component="GhiNhanh" className="space-y-3">
    <form aria-label="Ghi nhanh" className="space-y-2"
      onSubmit={(e) => { e.preventDefault(); void l.lam((s) => s.them(chu), "Đã lưu — sẽ nhắc lại ở bước Cuối buổi.", () => setChu("")); }}>
      <label htmlFor={`${id}-chu`} className="sr-only">Ghi chú nhanh</label>
      <textarea id={`${id}-chu`} rows={2} maxLength={500} value={chu} disabled={l.dang} placeholder="Nghĩ gì ghi nấy…"
        className="min-h-14 w-full rounded-md border bg-background p-3 text-base focus-visible:outline-2 focus-visible:outline-ring"
        onChange={(e) => setChu(e.target.value)} />
      <Button type="submit" className="min-h-11 w-full" disabled={l.dang || chu.trim() === ""}>{l.dang ? "Đang lưu…" : "Lưu ghi chú"}</Button>
    </form>
    <Bao l={l} />
    {q.isPending && q.fetchStatus !== "idle" && <p role="status" className="text-sm text-muted-foreground">Đang đọc ghi nhanh…</p>}
    {q.isError && <p role="alert" className="text-sm">Chưa đọc được ghi nhanh. {loiDocHomNay(q.error)}</p>}
    {q.data && (q.data.notes.length === 0 ? <p>Hôm nay chưa ghi gì.</p> : <DanhSachGhiChu ds={q.data.notes} l={l} />)}
    <p className="text-sm text-muted-foreground">Mọi ghi chú chưa xong sẽ hiện lại ở bước Cuối buổi.</p>
  </div>;
}

/** Phần *Ghi nhanh chưa xong* của khối Cuối buổi: đọc cửa cuối buổi, tick xong được ngay tại đây. */
export function GhiNhanhCuoiBuoi({ ngayBan }: { ngayBan: string }) {
  const q = useGhiNhanhCuoiBuoi(ngayBan);
  const l = useLamMot();
  const tieuDe = useId();
  return <div role="group" aria-labelledby={tieuDe} data-component="GhiNhanhCuoiBuoi" className="space-y-2">
    <h3 id={tieuDe} className="text-base font-semibold">Ghi nhanh chưa xong</h3>
    <Bao l={l} />
    {q.isPending && q.fetchStatus !== "idle" && <p role="status" className="text-sm text-muted-foreground">Đang đọc ghi nhanh chưa xong…</p>}
    {q.isError && <p role="alert" className="text-sm">Chưa đọc được ghi nhanh chưa xong. {loiDocHomNay(q.error)}</p>}
    {q.data && (q.data.notes.length === 0 ? <p>Không còn ghi nhanh nào chưa xong hôm nay.</p> : <DanhSachGhiChu ds={q.data.notes} l={l} />)}
  </div>;
}
