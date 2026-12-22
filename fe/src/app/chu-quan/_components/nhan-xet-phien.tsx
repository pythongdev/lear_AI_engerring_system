"use client";

import { useId, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { NganDay } from "@/components/shared/ngan-day";
import { useApi } from "@/lib/api/provider";
import { call, type ApiFailure, type ApiResult } from "@/lib/api/client";
import type { BangVanHanh } from "./du-lieu-van-hanh";
import { khoaNhanXet, loiNhanXet, useNhanXetNgay, type GhiChuPhien, type LuotSao, type PhienNhanXet } from "./du-lieu-nhan-xet";
import { nhanBan, soBan, tenBanHien } from "./nhan-ban";

const gioPhut = (s: string) => new Date(s).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour12: false }).slice(0, 5);
const nhanPhien = (p: PhienNhanXet) => tenBanHien(p.tables.map(soBan).join(" + "));
const minBan = (p: BangVanHanh["sessions"][number]) => Math.min(...p.tables.map((t) => t.dining_table_id));
const TOI_DA = 500;

type MucPhien = { id: number; ban: string; gio: string; ratings: LuotSao[]; notes: GhiChuPhien[] };
type ChonAn = { loai: "sao"; ban: string; dong: LuotSao } | { loai: "ghi-chu"; ban: string; dong: GhiChuPhien };

// T-523 (ADR-168 điểm 6 · 7 · 8): khối *Nhận xét hôm nay*. Mỗi phiên có nhận xét một mục — bàn, giờ, từng lượt sao (không
// cộng trung bình), ghi chú (người, giờ). Phiên đang mở trên bảng bàn mà chưa có nhận xét cũng có mục, để ghi chú được.
// Dòng đã ẩn chỉ chủ quán nhận từ backend; nút Ẩn chỉ hiện với chủ quán, backend vẫn là người kiểm quyền.
export function KhoiNhanXet({ bang, duocGhi, laChu }: { bang?: BangVanHanh; duocGhi: boolean; laChu: boolean }) {
  const q = useNhanXetNgay();
  const qc = useQueryClient();
  const [bao, setBao] = useState("");
  const [ghiCho, setGhiCho] = useState<{ id: number; ban: string } | null>(null);
  const [an, setAn] = useState<ChonAn | null>(null);
  const coNX = new Set(q.data?.sessions.map((p) => p.table_session_id));
  const muc: MucPhien[] = q.data ? [
    ...q.data.sessions.map((p) => ({ id: p.table_session_id, ban: nhanPhien(p), ratings: p.ratings, notes: p.notes,
      gio: p.closed_at ? `${gioPhut(p.opened_at)}–${gioPhut(p.closed_at)} · đã đóng` : `mở ${gioPhut(p.opened_at)} · đang mở` })),
    ...(bang?.sessions ?? []).filter((p) => !coNX.has(p.table_session_id)).sort((a, b) => minBan(a) - minBan(b))
      .map((p) => ({ id: p.table_session_id, ban: nhanBan(p), gio: "đang mở", ratings: [], notes: [] })),
  ] : [];
  const xong = (s: string) => { setGhiCho(null); setAn(null); setBao(s); void qc.invalidateQueries({ queryKey: khoaNhanXet }); };
  return <section id="vh-nhan-xet" aria-label="Nhận xét hôm nay" className="vh-card vh-khoi space-y-2">
    <div className="vh-sec-head"><h2>Nhận xét hôm nay</h2>
      {q.data && <span className="vh-note">đọc lúc <time dateTime={q.data.read_at}>{gioPhut(q.data.read_at)}</time></span>}</div>
    {q.isPending && <p role="status">Đang đọc nhận xét…</p>}
    {q.isError && <div role="alert" className="vh-nx-loi"><p>{loiNhanXet(q.error as unknown as ApiFailure)}{q.data && ` Đang hiện bản đọc lúc ${gioPhut(q.data.read_at)}.`}</p>
      <Button variant="outline" className="vh-sm" onClick={() => void q.refetch()}>Đọc lại nhận xét</Button></div>}
    {q.data && !muc.length && <p className="vh-muted">Chưa có bàn nào có nhận xét hôm nay.</p>}
    {muc.map((m) => <div key={m.id} className="vh-nx" role="group" aria-label={`Nhận xét ${m.ban} · ${m.gio}`}>
      <div className="vh-nx-dau"><div className="min-w-0"><b>{m.ban}</b><small>{m.gio}</small></div>
        {duocGhi && <Button variant="outline" className="vh-sm" aria-label={`Ghi chú cho ${m.ban}`} onClick={() => { setBao(""); setGhiCho({ id: m.id, ban: m.ban }); }}>Ghi chú</Button>}</div>
      {!m.ratings.length && !m.notes.length && <p className="vh-muted">Chưa có nhận xét.</p>}
      {!!m.ratings.length && <ul className="vh-rows" aria-label="Sao của khách">{m.ratings.map((r) => <li key={r.table_session_rating_id}>
        <div className="min-w-0"><span className="vh-sao" aria-hidden="true">{"★".repeat(r.stars)}{"☆".repeat(5 - r.stars)}</span> <b>{r.stars} sao</b>
          <small>khách chấm lúc {gioPhut(r.created_at)}{r.hidden_at && <> · <span className="vh-da-an">đã ẩn · {r.hidden_reason}</span></>}</small></div>
        {laChu && !r.hidden_at && <span className="r"><Button variant="outline" className="vh-sm" aria-label={`Ẩn lượt ${r.stars} sao lúc ${gioPhut(r.created_at)} của ${m.ban}`}
          onClick={() => { setBao(""); setAn({ loai: "sao", ban: m.ban, dong: r }); }}>Ẩn</Button></span>}
      </li>)}</ul>}
      {!!m.notes.length && <ul className="vh-rows" aria-label="Ghi chú của quán">{m.notes.map((n) => <li key={n.table_session_note_id}>
        <div className="min-w-0"><p className="vh-nx-chu">{n.body}</p>
          <small>{n.person_name} · {gioPhut(n.created_at)}{n.hidden_at && <> · <span className="vh-da-an">đã ẩn · {n.hidden_reason}</span></>}</small></div>
        {laChu && !n.hidden_at && <span className="r"><Button variant="outline" className="vh-sm" aria-label={`Ẩn ghi chú của ${n.person_name} lúc ${gioPhut(n.created_at)} ở ${m.ban}`}
          onClick={() => { setBao(""); setAn({ loai: "ghi-chu", ban: m.ban, dong: n }); }}>Ẩn</Button></span>}
      </li>)}</ul>}
    </div>)}
    {bao && <p role="status" aria-label="Kết quả nhận xét">{bao}</p>}
    {ghiCho && <NganGhiChu {...ghiCho} dong={() => setGhiCho(null)} xong={xong} />}
    {an && <NganAn chon={an} dong={() => setAn(null)} xong={xong} />}
  </section>;
}

// Một lần bấm một lời gọi (khoá chot); lời từ chối hiện trong ngăn, ngăn mở nguyên để người sửa và bấm lại.
function useGui() {
  const chot = useRef(false);
  const [ban, setBan] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  async function gui(lam: () => Promise<ApiResult<unknown>>, ok: () => void) {
    if (chot.current) return;
    chot.current = true; setBan(true); setLoi(null);
    try {
      const r = await lam();
      if (r.ok) ok(); else setLoi(loiNhanXet(r.failure));
    } finally { chot.current = false; setBan(false); }
  }
  return { ban, loi, gui, chot };
}

function NganGhiChu({ id, ban, dong, xong }: { id: number; ban: string; dong: () => void; xong: (s: string) => void }) {
  const api = useApi();
  const o = useId();
  const [chu, setChu] = useState("");
  const g = useGui();
  const body = chu.trim();
  const gui = () => g.gui(() => call(api.POST("/table-sessions/{table_session_id}/notes", { params: { path: { table_session_id: id } }, body: { body } })),
    () => xong(`Đã ghi chú cho ${ban}.`));
  return <NganDay open onOpenChange={(open) => { if (!open && !g.chot.current) dong(); }} className="trang-van-hanh"
    tieuDe={`${ban} · ghi chú`} nhanChan="Ghi chú"
    chan={<><Button variant="outline" disabled={g.ban} onClick={dong}>Huỷ</Button>
      <Button className="vh-primary" disabled={g.ban || !body} aria-busy={g.ban} onClick={() => void gui()}>Gửi ghi chú</Button></>}>
    <label htmlFor={o} className="vh-nx-nhan">Ghi chú cho {ban}</label>
    <textarea id={o} className="vh-nx-o" rows={3} maxLength={TOI_DA} value={chu} disabled={g.ban} onChange={(e) => setChu(e.target.value)} />
    <p className="vh-muted">{chu.length}/{TOI_DA} ký tự. Ghi rồi thì không sửa được; chủ quán và người đứng quầy đọc được.</p>
    {g.loi && <p role="alert">{g.loi}</p>}
  </NganDay>;
}

function NganAn({ chon, dong, xong }: { chon: ChonAn; dong: () => void; xong: (s: string) => void }) {
  const api = useApi();
  const o = useId();
  const [lyDo, setLyDo] = useState("");
  const g = useGui();
  const reason = lyDo.trim();
  const ten = chon.loai === "sao" ? `lượt ${chon.dong.stars} sao` : "ghi chú";
  const gui = () => g.gui(() => chon.loai === "sao"
    ? call(api.POST("/table-session-ratings/{table_session_rating_id}/hiding", { params: { path: { table_session_rating_id: chon.dong.table_session_rating_id } }, body: { reason } }))
    : call(api.POST("/table-session-notes/{table_session_note_id}/hiding", { params: { path: { table_session_note_id: chon.dong.table_session_note_id } }, body: { reason } })),
  () => xong(`Đã ẩn ${ten} của ${chon.ban}.`));
  return <NganDay open onOpenChange={(open) => { if (!open && !g.chot.current) dong(); }} className="trang-van-hanh"
    tieuDe={`Ẩn ${ten} · ${chon.ban}`} nhanChan="Ẩn nhận xét"
    chan={<><Button variant="outline" disabled={g.ban} onClick={dong}>Giữ</Button>
      <Button className="vh-danger" disabled={g.ban || !reason} aria-busy={g.ban} onClick={() => void gui()}>Xác nhận ẩn</Button></>}>
    <p className="vh-nx-chu">{chon.loai === "sao" ? `${chon.dong.stars} sao · khách chấm lúc ${gioPhut(chon.dong.created_at)}` : `“${chon.dong.body}” — ${chon.dong.person_name} · ${gioPhut(chon.dong.created_at)}`}</p>
    <p className="vh-muted">Dòng ẩn vẫn được giữ kèm lý do, chỉ chủ quán thấy; không bỏ ẩn được.</p>
    <label htmlFor={o} className="vh-nx-nhan">Lý do ẩn</label>
    <textarea id={o} className="vh-nx-o" rows={2} maxLength={TOI_DA} value={lyDo} disabled={g.ban} onChange={(e) => setLyDo(e.target.value)} />
    {g.loi && <p role="alert">{g.loi}</p>}
  </NganDay>;
}
