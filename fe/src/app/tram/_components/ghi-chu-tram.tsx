"use client";

import { useId, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { NganDay } from "@/components/shared/ngan-day";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

// T-524 (ADR-168 điểm 6 · 7, shop-facts §5.5 điểm 2 · 6): nhân viên trạm ghi chú cho một phiên bàn và đọc lại CHỈ dòng
// mình viết hôm nay. Không đọc sao, không đọc ghi chú người khác. Bàn đang có phiên đọc từ GET /dining-tables (cùng khoá
// với bảng trạm); ngày bán do database quyết, FE không gửi sale_date. Sau ghi chỉ invalidate rồi đọc lại (ADR-102).
type CuaToi = components["schemas"]["MyTableSessionNotes"];
type Ban = components["schemas"]["DiningTables"]["tables"][number];
const khoaCuaToi = ["table-session-notes/mine"] as const;
const TOI_DA = 500;
const so = (nhan: string) => /^\d$/.test(nhan.trim()) ? nhan.trim().padStart(2, "0") : nhan.trim();
const tenBan = (nhan: string[]) => { const t = nhan.map(so).join(" + "); return /^bàn\b/i.test(t) ? t : `Bàn ${t}`; };
const gioPhut = (s: string) => new Date(s).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour12: false }).slice(0, 5);

function loiGhiChu(f: ApiFailure) {
  if (f.kind === "no_response") return "Chưa rõ máy chủ đã ghi hay chưa. Hãy xem danh sách bên dưới trước khi gửi lại.";
  if (f.kind !== "rejected") return `Chưa ghi được. Mã: ${f.kind}.`;
  switch (f.code) {
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "table_session_feedback_closed": return "Đã quá hạn ghi: ghi chú chỉ thêm được tới hết ngày bán của bữa ăn.";
    case "table_session_not_found": return "Bàn này không còn phiên. Hãy chọn lại bàn.";
    case "invalid_request": return f.field === "body" ? "Ghi chú cần từ 1 đến 500 ký tự." : "Thông tin chưa đúng.";
    default: return `Chưa ghi được. Mã: ${f.code}.`;
  }
}

export function GhiChuTram() {
  const api = useApi();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: khoaCuaToi, queryFn: async (): Promise<CuaToi> => {
    const r = await call(api.GET("/table-session-notes/mine"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
  const [mo, setMo] = useState(false);
  const [bao, setBao] = useState("");
  return <section aria-label="Ghi chú của tôi hôm nay" className="mt-6 space-y-3 rounded-lg border p-3">
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-base font-semibold">Ghi chú của tôi hôm nay</h2>
      <Button variant="outline" className="min-h-11" onClick={() => { setBao(""); setMo(true); }}>Ghi chú bàn</Button>
    </div>
    {q.isPending && <p role="status" className="text-sm text-muted-foreground">Đang đọc ghi chú của bạn…</p>}
    {q.isError && <p role="alert" className="text-sm">Chưa đọc được ghi chú của bạn. {loiGhiChu(q.error as unknown as ApiFailure)}</p>}
    {q.data && !q.data.notes.length && <p className="text-sm text-muted-foreground">Hôm nay bạn chưa ghi chú bàn nào.</p>}
    {!!q.data?.notes.length && <ul className="divide-y" aria-label="Ghi chú đã ghi">
      {q.data.notes.map((n) => <li key={n.table_session_note_id} className="py-2 text-sm">
        <b>{tenBan(n.tables)}</b> <span className="text-muted-foreground">· {gioPhut(n.created_at)}</span>
        <p className="whitespace-pre-wrap break-words">{n.body}</p>
      </li>)}
    </ul>}
    {bao && <p role="status" aria-label="Kết quả ghi chú" className="text-sm">{bao}</p>}
    {mo && <NganGhiChu dong={() => setMo(false)} xong={(s) => { setMo(false); setBao(s); void qc.invalidateQueries({ queryKey: khoaCuaToi }); }} />}
  </section>;
}

function NganGhiChu({ dong, xong }: { dong: () => void; xong: (s: string) => void }) {
  const api = useApi();
  const o = useId();
  const chot = useRef(false);
  const [dangGui, setDangGui] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [chon, setChon] = useState<number | null>(null);
  const [chu, setChu] = useState("");
  const banQ = useQuery({ queryKey: ["dining-tables"], queryFn: async () => {
    const r = await call(api.GET("/dining-tables"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
  // Mỗi phiên một nút; bàn ghép (nhiều bàn chung một phiên) gộp nhãn.
  const phien = new Map<number, Ban[]>();
  for (const b of banQ.data?.tables ?? []) if (b.state === "in_session" && b.table_session_id) phien.set(b.table_session_id, [...(phien.get(b.table_session_id) ?? []), b]);
  const ds = [...phien].map(([id, bs]) => ({ id, ten: tenBan(bs.map((b) => b.label)) }));
  const body = chu.trim();
  async function gui() {
    if (chot.current || chon === null) return;
    chot.current = true; setDangGui(true); setLoi(null);
    try {
      const r = await call(api.POST("/table-sessions/{table_session_id}/notes", { params: { path: { table_session_id: chon } }, body: { body } }));
      if (r.ok) xong(`Đã ghi chú cho ${ds.find((p) => p.id === chon)?.ten ?? "bàn"}.`); else setLoi(loiGhiChu(r.failure));
    } finally { chot.current = false; setDangGui(false); }
  }
  return <NganDay open onOpenChange={(open) => { if (!open && !chot.current) dong(); }} tieuDe="Ghi chú bàn" nhanChan="Gửi hay huỷ"
    chan={<><Button variant="outline" className="min-h-11" disabled={dangGui} onClick={dong}>Huỷ</Button>
      <Button className="min-h-11" disabled={dangGui || chon === null || !body} aria-busy={dangGui} onClick={() => void gui()}>Gửi ghi chú</Button></>}>
    <p className="text-sm font-semibold">Bàn đang có khách</p>
    {banQ.isPending && <p role="status" className="text-sm text-muted-foreground">Đang đọc bàn…</p>}
    {banQ.isError && <p role="alert" className="text-sm">Chưa đọc được bàn. {loiGhiChu(banQ.error as unknown as ApiFailure)}</p>}
    {banQ.data && !ds.length && <p className="text-sm text-muted-foreground">Chưa có bàn nào đang có khách.</p>}
    <div role="group" aria-label="Chọn bàn" className="flex flex-wrap gap-2">
      {ds.map((p) => <Button key={p.id} variant={chon === p.id ? "default" : "outline"} className="min-h-11 min-w-11" aria-pressed={chon === p.id} disabled={dangGui} aria-label={p.ten} onClick={() => setChon(p.id)}>{chon === p.id && <span aria-hidden="true">✓ </span>}{p.ten}</Button>)}
    </div>
    <label htmlFor={o} className="mt-3 block text-sm font-semibold">Ghi chú</label>
    <textarea id={o} rows={3} maxLength={TOI_DA} value={chu} disabled={dangGui} onChange={(e) => setChu(e.target.value)}
      className="min-h-20 w-full rounded-md border bg-background p-3 text-base focus-visible:outline-2 focus-visible:outline-ring" />
    <p className="text-sm text-muted-foreground">{chu.length}/{TOI_DA} ký tự. Ghi rồi thì không sửa được; chủ quán và người đứng quầy đọc được.</p>
    {loi && <p role="alert" className="text-sm">{loi}</p>}
  </NganDay>;
}
