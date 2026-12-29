"use client";
// TKY-20 (ADR-187 điểm 6, ADR-184 điểm 5): phần *Việc định kỳ* của khối *Cuối buổi, ngày mai*, chỗ duy nhất đánh dấu các việc này.
// Ngày hẹn, tới hẹn hay quá hẹn do backend trả. Không việc nào có sẵn, trang không nói việc nào là nghĩa vụ theo luật.

import { useId, useRef, useState } from "react";
import { cn } from "cn";

import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { ApiResult } from "@/lib/api/client";

import { useNgayTrang } from "./an-hien";
import { loiDocHomNay } from "./du-lieu-hom-nay";
import { loiViecDinhKy, useSuaViecDinhKy, useViecDinhKy, type ViecDinhKy } from "./du-lieu-viec-dinh-ky";
import { KhoiNgay, ngayDu, NhanKhoi, type KieuNhan } from "./khoi-ngay";

const phu = "text-sm text-muted-foreground";
const cachNgay = (n: number) => n === 1 ? "Mỗi ngày" : `${n} ngày một lần`;

export function trangThai(v: ViecDinhKy): { nhan: string; kieu: KieuNhan } {
  switch (v.status) {
    case "never_done": return { nhan: "Chưa hẹn", kieu: "info" };
    case "overdue": return { nhan: `Quá hẹn ${v.days_overdue} ngày`, kieu: "danger" };
    case "due": return { nhan: "Đến hẹn", kieu: "danger" };
    case "upcoming": return { nhan: `Hẹn ${ngayDu(v.due_date!)}`, kieu: "info" };
  }
}
export const lanCuoi = (v: ViecDinhKy) => v.last_done_date ? `Lần trước ${ngayDu(v.last_done_date)}` : "Chưa ghi lần gần nhất";
const toiHen = (v: ViecDinhKy) => v.status === "due" || v.status === "overdue";

/** Một khoá ghi cho cả phần: một lần bấm một lời gọi. */
function useGhi() {
  const sua = useSuaViecDinhKy(), chot = useRef(false);
  const [dang, setDang] = useState(false), [bao, setBao] = useState<{ o: string; chu: string; loi: boolean } | null>(null);
  async function lam(o: string, chu: string, viec: (s: typeof sua) => Promise<ApiResult<unknown>>) {
    if (chot.current) return false;
    chot.current = true; setDang(true); setBao(null);
    try {
      const r = await viec(sua);
      setBao({ o, chu: r.ok ? chu : loiViecDinhKy(r.failure), loi: !r.ok });
      return r.ok;
    } finally { chot.current = false; setDang(false); }
  }
  return { lam, dang, bao, xoaBao: () => setBao(null), datLoi: (o: string, chu: string) => setBao({ o, chu, loi: true }) };
}
type Ghi = ReturnType<typeof useGhi>;
const Bao = ({ g, o }: { g: Ghi; o: string }) => g.bao?.o !== o ? null : <p role={g.bao.loi ? "alert" : "status"} className={cn("text-sm", g.bao.loi && "text-destructive")}>{g.bao.chu}</p>;

export function ViecDinhKyNgay() {
  const { laChuQuan } = useNgayTrang(), q = useViecDinhKy(laChuQuan), g = useGhi(), [dang, setDang] = useState<DangXem>("the");
  if (!laChuQuan) return null;
  const d = q.data, ds = d?.tasks ?? [], hen = ds.filter(toiHen), ke = ds.find((v) => v.status === "upcoming");
  return <KhoiNgay id="cuoi-dinhky" ma="ViecDinhKyNgay" ten="Việc định kỳ" nhan={hen.length > 0 && <NhanKhoi kieu="danger">{hen.length} việc tới hẹn</NhanKhoi>}
    tom={!d ? (q.isError ? "Chưa đọc được việc định kỳ" : "Đang đọc việc định kỳ…") : ds.length === 0 ? "Chưa ghi việc nào" : hen.length > 0 ? hen.map((v) => v.name).join(", ") : ke ? `Tiếp theo: ${ke.name}, ${ngayDu(ke.due_date!)}` : "Chưa việc nào có ngày hẹn"}>
    <div className="space-y-3 px-3 pb-3 tabular-nums">
      <KhoiTrangThaiDoc dangTaiLanDau={!d && !q.isError} chuTai="Đang đọc việc định kỳ…"
        loi={q.isError ? `${d ? "Không đọc được bản mới. Đang hiện bản đọc trước." : "Chưa đọc được việc định kỳ."} ${loiDocHomNay(q.error)}` : undefined}
        docLai={() => void q.refetch()} chuDocLai="Đọc lại" dangDocLai={q.isFetching} />
      {d && ds.length === 0 && <p>Thêm việc quán làm lặp lại, ví dụ rửa máy hút khói 14 ngày một lần. Tới hẹn thì máy nhắc ở đây.</p>}
      {ds.length > 0 && <><ChuyenDangXem nhan="Dạng hiển thị việc định kỳ" dangChon={dang} chon={setDang} />
        <ul aria-label="Việc định kỳ" className={dang === "the" ? "space-y-2" : "divide-y"}>{ds.map((v) => <Dong key={v.recurring_task_id} v={v} dang={dang} g={g} homNay={ngayViet(d!.read_at)} />)}</ul></>}
      <Bao g={g} o="ds" />
      {d && <FormThem g={g} />}
    </div>
  </KhoiNgay>;
}

/** Ngày Việt Nam của mốc backend: *hôm nay* của nút đánh dấu, không lấy đồng hồ máy. */
const ngayViet = (moc: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(moc));

function Dong({ v, dang, g, homNay }: { v: ViecDinhKy; dang: DangXem; g: Ghi; homNay: string }) {
  const t = trangThai(v), nhan = <NhanKhoi kieu={t.kieu}>{t.nhan}</NhanKhoi>, xong = v.last_done_date === homNay;
  const nut = xong
    ? <Button type="button" variant="outline" className="min-h-11 shrink-0" disabled={g.dang} aria-label={`Bỏ đánh dấu hôm nay: ${v.name}`}
      onClick={() => void g.lam("ds", `Đã bỏ đánh dấu ${v.name}.`, (s) => s.bo(v.recurring_task_id, v.last_completion_id!))}>Bỏ đánh dấu</Button>
    : <Button type="button" variant={toiHen(v) ? "default" : "outline"} className="min-h-11 shrink-0" disabled={g.dang} aria-label={`Đã làm hôm nay: ${v.name}`}
      onClick={() => void g.lam("ds", `Đã ghi ${v.name} làm ${ngayDu(homNay)}.`, (s) => s.daLam(v.recurring_task_id, homNay))}>Đã làm</Button>;
  if (dang === "gon") return <li className="flex min-h-11 items-center gap-3 py-2"><span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{v.name} {nhan}</span>{nut}</li>;
  if (dang === "danh-sach") return <li className="flex items-center gap-3 py-2">
    <div className="min-w-0 flex-1 [overflow-wrap:anywhere]"><p className="font-medium">{v.name}</p><p className={phu}>{nhan} {lanCuoi(v)}</p></div>{nut}</li>;
  return <li className="space-y-2 rounded-lg border p-3 [overflow-wrap:anywhere]">
    <p className="flex flex-wrap items-center gap-2 font-semibold"><span className="min-w-0">{v.name}</span>{nhan}</p>
    <p className={phu}>{cachNgay(v.interval_days)}. {lanCuoi(v)}.</p>
    <div className="flex flex-wrap gap-2">{nut}<SuaViec v={v} g={g} homNay={homNay} /></div>
  </li>;
}

/** Hai ô tên và số ngày, dùng cho cả thêm và sửa. */
function HaiO({ id, ten, setTen, ngay, setNgay, dang, sai }: { id: string; ten: string; setTen: (s: string) => void; ngay: string; setNgay: (s: string) => void; dang: boolean; sai: boolean }) {
  return <><div className="space-y-1"><label htmlFor={`${id}-ten`} className="block font-medium">Tên việc</label>
    <Input id={`${id}-ten`} className="min-h-11 text-base md:text-base" maxLength={100} value={ten} disabled={dang} aria-invalid={(sai && ten.trim() === "") || undefined} aria-describedby={sai ? `${id}-bao` : undefined} onChange={(e) => setTen(e.target.value)} /></div>
  <div className="space-y-1"><label htmlFor={`${id}-ngay`} className="block font-medium">Mấy ngày làm một lần</label>
    <Input id={`${id}-ngay`} className="min-h-11 text-base md:text-base" inputMode="numeric" value={ngay} disabled={dang} aria-invalid={(sai && !soNgay(ngay)) || undefined} aria-describedby={sai ? `${id}-bao` : undefined} onChange={(e) => setNgay(e.target.value)} /></div></>;
}
const soNgay = (s: string) => /^\d{1,4}$/.test(s.trim()) && Number(s) >= 1 && Number(s) <= 3660 ? Number(s) : undefined;
/** Câu báo khi hai ô chưa đúng; đúng thì trả thân gửi đi. */
function kiem(ten: string, ngay: string) {
  const n = soNgay(ngay);
  if (ten.trim() === "") return { loi: "Ghi tên việc trước khi lưu." };
  return n ? { than: { name: ten.trim(), interval_days: n } } : { loi: "Số ngày là số nguyên từ 1 tới 3660." };
}

function FormThem({ g }: { g: Ghi }) {
  const id = useId(), [ten, setTen] = useState(""), [ngay, setNgay] = useState("");
  async function gui() {
    const k = kiem(ten, ngay);
    if (!k.than) { g.datLoi("them", k.loi); document.getElementById(`${id}-${ten.trim() === "" ? "ten" : "ngay"}`)?.focus(); return; }
    if (await g.lam("them", `Đã thêm ${k.than.name}.`, (s) => s.them(k.than))) { setTen(""); setNgay(""); }
  }
  return <form aria-label="Thêm việc định kỳ" noValidate className="space-y-3 border-t pt-3" onSubmit={(e) => { e.preventDefault(); void gui(); }}>
    <HaiO id={id} {...{ ten, setTen, ngay, setNgay }} dang={g.dang} sai={g.bao?.o === "them" && g.bao.loi} />
    <div id={`${id}-bao`}><Bao g={g} o="them" /></div>
    <Button type="submit" variant="outline" className="min-h-11 w-full" disabled={g.dang}>{g.dang ? "Đang lưu…" : "Thêm việc"}</Button>
  </form>;
}

/** Sửa tên, khoảng cách; ghi bù một ngày đã qua; bỏ lần đánh dấu gần nhất; ẩn. Lỗi hiện trong hộp để chữ đang gõ không mất. */
function SuaViec({ v, g, homNay }: { v: ViecDinhKy; g: Ghi; homNay: string }) {
  const id = useId(), [mo, setMo] = useState(false), [ten, setTen] = useState(v.name), [ngay, setNgay] = useState(String(v.interval_days)), [lam, setLam] = useState(""), [hoiAn, setHoiAn] = useState(false);
  const o = `sua-${v.recurring_task_id}`;
  function doi(m: boolean) { if (g.dang) return; if (m) { setTen(v.name); setNgay(String(v.interval_days)); setLam(""); setHoiAn(false); } g.xoaBao(); setMo(m); }
  async function xong(chu: string, viec: Parameters<Ghi["lam"]>[2]) { if (await g.lam(o, chu, viec)) { setMo(false); } }
  function luu() { const k = kiem(ten, ngay); if (k.than) void xong("", (s) => s.sua(v.recurring_task_id, k.than)); else g.datLoi(o, k.loi); }
  return <Dialog open={mo} onOpenChange={doi}>
    <DialogTrigger asChild><Button type="button" variant="ghost" className="min-h-11" disabled={g.dang} aria-label={`Sửa: ${v.name}`}>Sửa</Button></DialogTrigger>
    <DialogContent className="max-sm:max-h-[calc(100dvh-2rem)] max-sm:overflow-y-auto"><DialogTitle>Sửa việc định kỳ</DialogTitle>
      <DialogDescription className="[overflow-wrap:anywhere]">{v.name}. {lanCuoi(v)}.</DialogDescription>
      <form aria-label="Sửa việc định kỳ" noValidate className="space-y-3" onSubmit={(e) => { e.preventDefault(); luu(); }}>
        <HaiO id={id} {...{ ten, setTen, ngay, setNgay }} dang={g.dang} sai={g.bao?.o === o && g.bao.loi} />
        <Button type="submit" className="min-h-11 w-full" disabled={g.dang}>Lưu tên và số ngày</Button></form>
      <div className="space-y-2 border-t pt-3"><label htmlFor={`${id}-lam`} className="block font-medium">Đã làm vào ngày khác</label>
        <div className="flex flex-wrap gap-2"><Input id={`${id}-lam`} type="date" max={homNay} className="min-h-11 min-w-0 flex-1 basis-40 text-base md:text-base" value={lam} disabled={g.dang} onChange={(e) => setLam(e.target.value)} />
          <Button type="button" variant="outline" className="min-h-11" disabled={g.dang || lam === ""} onClick={() => void xong("", (s) => s.daLam(v.recurring_task_id, lam))}>Ghi ngày này</Button></div>
        {v.last_completion_id !== null && <Button type="button" variant="outline" className="h-auto min-h-11 w-full whitespace-normal" disabled={g.dang}
          onClick={() => void xong("", (s) => s.bo(v.recurring_task_id, v.last_completion_id!))}>Bỏ lần đánh dấu {ngayDu(v.last_done_date!)}</Button>}</div>
      <div id={`${id}-bao`}><Bao g={g} o={o} /></div>
      <DialogFooter>{hoiAn ? <><Button type="button" variant="outline" className="min-h-11" disabled={g.dang} onClick={() => setHoiAn(false)}>Giữ lại</Button>
        <Button type="button" variant="destructive" className="min-h-11" disabled={g.dang} onClick={() => void xong("", (s) => s.an(v.recurring_task_id))}>Ẩn hẳn, không nhắc nữa</Button></>
        : <Button type="button" variant="outline" className="min-h-11" disabled={g.dang} onClick={() => setHoiAn(true)}>Ẩn việc này</Button>}</DialogFooter>
    </DialogContent>
  </Dialog>;
}
