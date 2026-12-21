"use client";
// QLN-13 (work/backlog_done/backlog-quan-ly-ngay.md): *Nhắc nhanh cho cả quán* (`NhacNhanh`) trong khối Việc giao. Sổ câu do chủ quán
// soạn, máy không sinh câu (shop-facts §8.12 điểm 4 (a)). Bấm một câu gửi một lượt tới mọi người làm (ADR-163 điểm 4):
// một lần bấm một lời gọi; chưa rõ kết quả thì giữ dấu để *Gửi lại* đúng lượt ấy, backend không tạo tin trùng.

import { useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { loiCauNhac, loiDocHomNay, useCauNhac, useGuiCauNhac, useSuaCauNhac, type CauNhac } from "./du-lieu-hom-nay";
import { gioVietNam } from "./nhan-vien-hien-thi";

type ChuaRo = { cau: CauNhac; dau: string };

export function NhacNhanh() {
  const q = useCauNhac();
  const gui = useGuiCauNhac();
  const [sua, setSua] = useState(false);
  const [bao, setBao] = useState("");
  const [loi, setLoi] = useState("");
  const [chuaRo, setChuaRo] = useState<ChuaRo | null>(null);
  const [dangGui, setDangGui] = useState(false);
  // Chặn bấm lặp ngay trong cùng lượt sự kiện: state chỉ đổi sau lần vẽ lại.
  const chot = useRef(false);
  const tieuDe = useId();

  async function guiCau(cau: CauNhac, dauCu?: string) {
    if (chot.current) return;
    chot.current = true; setDangGui(true); setBao(""); setLoi("");
    const dau = dauCu ?? crypto.randomUUID();
    try {
      const r = await gui(cau.quick_reminder_id, dau);
      if (r.ok) {
        setChuaRo(null);
        setBao(`Đã gửi “${cau.body}” tới ${r.data.messages.length} người lúc ${gioVietNam(r.data.sent_at)}.`);
      } else if (r.failure.kind !== "rejected") {
        setChuaRo({ cau, dau }); setLoi(loiCauNhac(r.failure, "gui"));
      } else {
        setChuaRo(null); setLoi(loiCauNhac(r.failure, "gui"));
      }
    } finally { chot.current = false; setDangGui(false); }
  }

  const cau = q.data?.reminders ?? [];
  return <div role="group" aria-labelledby={tieuDe} data-component="NhacNhanh" className="space-y-3 border-t pt-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 id={tieuDe} className="text-base font-semibold">Nhắc nhanh cho cả quán</h3>
      <Button variant="outline" className="min-h-11" aria-pressed={sua} onClick={() => { setSua(!sua); setBao(""); setLoi(""); }}>
        {sua ? "Xong sửa" : "Sửa danh sách"}</Button>
    </div>
    {q.isPending && q.fetchStatus !== "idle" && <p role="status" className="text-sm text-muted-foreground">Đang đọc câu nhắc…</p>}
    {q.isError && <p role="alert" className="text-sm">Chưa đọc được câu nhắc. {loiDocHomNay(q.error)}</p>}
    {sua ? <SuaDanhSach cau={cau} />
      : q.data && (cau.length === 0 ? <p>Chưa có câu nhắc nào. Bấm Sửa danh sách để soạn câu.</p>
        : <ul className="flex flex-wrap gap-2">{cau.map((c) => <li key={c.quick_reminder_id}>
          <Button variant="outline" className="h-auto min-h-11 whitespace-normal text-left" disabled={dangGui}
            aria-label={`Gửi câu nhắc: ${c.body}`} onClick={() => void guiCau(c)}>{c.body}</Button>
        </li>)}</ul>)}
    {loi && <div role="alert" className="space-y-2 text-sm text-destructive">
      <p>{loi}</p>
      {chuaRo && <Button variant="outline" className="min-h-11" disabled={dangGui}
        onClick={() => void guiCau(chuaRo.cau, chuaRo.dau)}>Gửi lại</Button>}
    </div>}
    {bao && <p role="status" className="text-sm">{bao}</p>}
    <p className="text-sm text-muted-foreground">Danh sách do chủ quán soạn; máy không tự sinh câu. Bấm một câu để gửi vào hộp tin của mọi người làm, kể cả người hôm nay nghỉ.</p>
  </div>;
}

/** Chế độ *Sửa danh sách*: sửa chữ, ẩn, thêm câu. Mỗi nút một lời gọi, khoá chung chặn bấm lặp; xong thì đọc lại. */
function SuaDanhSach({ cau }: { cau: CauNhac[] }) {
  const s = useSuaCauNhac();
  const [nhap, setNhap] = useState<Record<number, string>>({});
  const [moi, setMoi] = useState("");
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState("");
  const [loi, setLoi] = useState("");
  const chot = useRef(false);
  const id = useId();

  async function lam(viec: () => ReturnType<typeof s.them>, xong: () => void, chu: string) {
    if (chot.current) return;
    chot.current = true; setDang(true); setBao(""); setLoi("");
    try {
      const r = await viec();
      if (r.ok) { xong(); setBao(chu); } else setLoi(loiCauNhac(r.failure, "ghi"));
    } finally { chot.current = false; setDang(false); }
  }

  return <div className="space-y-3">
    {cau.length > 0 && <ul className="divide-y">{cau.map((c) => {
      const chu = nhap[c.quick_reminder_id] ?? c.body;
      return <li key={c.quick_reminder_id} className="flex flex-wrap items-center gap-2 py-2">
        <label htmlFor={`${id}-${c.quick_reminder_id}`} className="sr-only">Sửa câu nhắc: {c.body}</label>
        <Input id={`${id}-${c.quick_reminder_id}`} className="min-h-11 min-w-0 flex-1" maxLength={500} value={chu} disabled={dang}
          onChange={(e) => setNhap({ ...nhap, [c.quick_reminder_id]: e.target.value })} />
        <Button variant="outline" className="min-h-11" disabled={dang || chu === c.body} aria-label={`Lưu câu nhắc: ${c.body}`}
          onClick={() => void lam(() => s.sua(c.quick_reminder_id, chu), () => setNhap(({ [c.quick_reminder_id]: _, ...con }) => con), "Đã lưu câu nhắc.")}>Lưu</Button>
        <Button variant="outline" className="min-h-11" disabled={dang} aria-label={`Ẩn câu nhắc: ${c.body}`}
          onClick={() => void lam(() => s.an(c.quick_reminder_id), () => undefined, "Đã ẩn câu nhắc.")}>Ẩn</Button>
      </li>;
    })}</ul>}
    <form aria-label="Thêm câu nhắc" className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => { e.preventDefault(); void lam(() => s.them(moi), () => setMoi(""), "Đã thêm câu nhắc."); }}>
      <label htmlFor={`${id}-moi`} className="min-w-0 flex-1 space-y-1"><span className="text-sm">Câu nhắc mới</span>
        <Input id={`${id}-moi`} className="min-h-11" maxLength={500} value={moi} disabled={dang} placeholder="Soạn câu nhắc mới"
          onChange={(e) => setMoi(e.target.value)} />
      </label>
      <Button type="submit" variant="outline" className="min-h-11" disabled={dang || moi.trim() === ""}>Thêm</Button>
    </form>
    {loi && <p role="alert" className="text-sm text-destructive">{loi}</p>}
    {bao && <p role="status" className="text-sm">{bao}</p>}
  </div>;
}
