"use client";
// QLN-13 (work/backlog_done/backlog-quan-ly-ngay.md): khối *Ghi nhanh* (`GhiNhanh`) và phần nhắc lại ở *Cuối buổi* (`GhiNhanhCuoiBuoi`).
// Ghi chú của chủ quán theo ngày bán backend (ADR-164); cuối buổi đọc cửa riêng trả ghi chú chưa xong của ngày
// (shop-facts §8.12 điểm 4 (c)). Ghi âm (QLN-08, ADR-167): ghi bằng MediaRecorder của trình duyệt, tự dừng sau 5 phút; chữ
// lưu trước, tệp gắn sau — tệp lỗi thì giữ bản ghi để gửi lại. Ghi xong chỉ làm mất hiệu lực rồi đọc lại.

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import type { ApiFailure, ApiResult } from "@/lib/api/client";

import {
  duongGhiAm, GHI_AM_TOI_DA_MS, loiDocHomNay, loiGhiAm, loiGhiNhanh, useGhiNhanh, useGhiNhanhCuoiBuoi, useSuaGhiNhanh,
  type GhiChuNhanh,
} from "./du-lieu-hom-nay";
import { gioVietNam } from "./nhan-vien-hien-thi";

/** Một khoá ghi dùng chung cho mọi nút của một danh sách: một lần bấm một lời gọi. */
function useLamMot() {
  const s = useSuaGhiNhanh();
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState("");
  const [loi, setLoi] = useState("");
  const chot = useRef(false);
  async function lam(viec: (x: typeof s) => Promise<ApiResult<unknown>>, chu: string, xong?: () => void,
    dich: (f: ApiFailure) => string = loiGhiNhanh) {
    if (chot.current) return;
    chot.current = true; setDang(true); setBao(""); setLoi("");
    try {
      const r = await viec(s);
      if (r.ok) { xong?.(); setBao(chu); } else setLoi(dich(r.failure));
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
      <div className="min-w-0 flex-1 space-y-1">
        <label htmlFor={`${id}-${g.quick_note_id}`} className="block min-h-11">
          <span className={xong ? "text-muted-foreground line-through" : undefined}>{g.body}</span>
          <span className="block text-sm text-muted-foreground">Ghi lúc {gioVietNam(g.created_at)}{xong ? ` · xong lúc ${gioVietNam(g.done_at!)}` : ""}</span>
        </label>
        {/* Cửa nghe chỉ trả tệp khi ghi chú chưa xong, chưa ẩn — đúng lúc has_recording là true (ADR-167 điểm 7 · 8). */}
        {g.has_recording && <audio controls preload="none" src={duongGhiAm(g.quick_note_id)} aria-label={`Ghi âm: ${g.body}`}
          className="h-11 w-full" />}
      </div>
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

/** Chữ thay khi chủ quán chỉ ghi âm, không gõ (ADR-167, phương án bị bỏ: ghi chú không chữ). */
export const CHU_THAY_GHI_AM = "Ghi âm";

const khongDoi = () => () => {};
/** Trình duyệt có ghi âm được không; máy chủ và jsdom trả false. */
function coTheGhiAm() {
  return typeof window !== "undefined" && typeof window.MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
}

type BanGhi = { kieu: "nghi" } | { kieu: "dang" } | { kieu: "co"; tep: Blob; url: string };

/** Ghi âm bằng MediaRecorder; tự dừng sau GHI_AM_TOI_DA_MS. Chỉ giữ bản ghi ở state, không gửi gì. */
function useGhiAm() {
  const coThe = useSyncExternalStore(khongDoi, coTheGhiAm, () => false);
  const [ban, setBan] = useState<BanGhi>({ kieu: "nghi" });
  const [loi, setLoi] = useState("");
  const rec = useRef<MediaRecorder | null>(null);
  const hen = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => {
    clearTimeout(hen.current);
    rec.current?.stream.getTracks().forEach((t) => t.stop());
  }, []);
  async function bat() {
    setLoi("");
    try {
      const luong = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(luong);
      const manh: Blob[] = [];
      r.ondataavailable = (e) => { if (e.data.size > 0) manh.push(e.data); };
      r.onstop = () => {
        clearTimeout(hen.current);
        luong.getTracks().forEach((t) => t.stop());
        const tep = new Blob(manh, { type: r.mimeType });
        setBan({ kieu: "co", tep, url: URL.createObjectURL(tep) });
      };
      r.start();
      rec.current = r;
      setBan({ kieu: "dang" });
      hen.current = setTimeout(() => { if (r.state !== "inactive") r.stop(); }, GHI_AM_TOI_DA_MS);
    } catch {
      setLoi("Chưa mở được micro. Hãy cho phép trang dùng micro rồi thử lại.");
    }
  }
  function dung() { if (rec.current && rec.current.state !== "inactive") rec.current.stop(); }
  function bo() {
    if (ban.kieu === "co") URL.revokeObjectURL(ban.url);
    setBan({ kieu: "nghi" });
  }
  return { coThe, ban, loi, bat, dung, bo };
}

export function GhiNhanh({ ngayBan }: { ngayBan: string }) {
  const q = useGhiNhanh(ngayBan);
  const l = useLamMot();
  const ga = useGhiAm();
  const [chu, setChu] = useState("");
  // Ghi chú đã lưu chữ mà tệp chưa tải lên được: giữ để *Gửi lại ghi âm* đúng ghi chú ấy.
  const [choGui, setChoGui] = useState<{ id: number; tep: Blob } | null>(null);
  const id = useId();
  const tep = ga.ban.kieu === "co" ? ga.ban.tep : null;
  const xongHet = () => { setChu(""); setChoGui(null); ga.bo(); };
  function luu() {
    const than = chu.trim() === "" && tep ? CHU_THAY_GHI_AM : chu;
    void l.lam(async (s) => {
      const r = await s.them(than);
      if (!r.ok || !tep) return r;
      setChu("");
      const g = await s.ghiAm(r.data.quick_note_id, tep);
      if (!g.ok) setChoGui({ id: r.data.quick_note_id, tep });
      return g;
    }, "Đã lưu — sẽ nhắc lại ở bước Cuối buổi.", xongHet,
    (f) => tep ? `Đã lưu chữ của ghi chú. ${loiGhiAm(f)}` : loiGhiNhanh(f));
  }
  return <div data-component="GhiNhanh" className="space-y-3">
    <form aria-label="Ghi nhanh" className="space-y-2" onSubmit={(e) => { e.preventDefault(); luu(); }}>
      <label htmlFor={`${id}-chu`} className="sr-only">Ghi chú nhanh</label>
      <textarea id={`${id}-chu`} rows={2} maxLength={500} value={chu} disabled={l.dang} placeholder="Nghĩ gì ghi nấy…"
        className="min-h-14 w-full rounded-md border bg-background p-3 text-base focus-visible:outline-2 focus-visible:outline-ring"
        onChange={(e) => setChu(e.target.value)} />
      {!choGui && (ga.coThe ? <div className="flex flex-wrap items-center gap-2">
        {ga.ban.kieu === "nghi" && <Button type="button" variant="outline" className="min-h-11" disabled={l.dang}
          onClick={() => void ga.bat()}>Ghi âm</Button>}
        {ga.ban.kieu === "dang" && <>
          <Button type="button" variant="outline" className="min-h-11" onClick={ga.dung}>Dừng ghi</Button>
          <p role="status" className="text-sm">Đang ghi âm… (tự dừng sau 5 phút)</p>
        </>}
        {ga.ban.kieu === "co" && <>
          <audio controls src={ga.ban.url} aria-label="Nghe thử ghi âm vừa ghi" className="h-11 min-w-0 flex-1" />
          <Button type="button" variant="outline" className="min-h-11" disabled={l.dang} onClick={ga.bo}>Bỏ ghi âm</Button>
        </>}
      </div> : <p className="text-sm text-muted-foreground">Máy này không ghi âm được trong trình duyệt; vẫn ghi chữ được.</p>)}
      {ga.loi && <p role="alert" className="text-sm text-destructive">{ga.loi}</p>}
      {choGui ? <div className="flex flex-wrap gap-2">
        <Button type="button" className="min-h-11 flex-1" disabled={l.dang}
          onClick={() => void l.lam((s) => s.ghiAm(choGui.id, choGui.tep), "Đã tải ghi âm lên.", xongHet, loiGhiAm)}>
          {l.dang ? "Đang gửi…" : "Gửi lại ghi âm"}</Button>
        <Button type="button" variant="outline" className="min-h-11" disabled={l.dang} onClick={xongHet}>Bỏ ghi âm</Button>
      </div>
        : <Button type="submit" className="min-h-11 w-full" disabled={l.dang || ga.ban.kieu === "dang" || (chu.trim() === "" && !tep)}>
          {l.dang ? "Đang lưu…" : "Lưu ghi chú"}</Button>}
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
