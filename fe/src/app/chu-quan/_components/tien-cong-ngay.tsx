"use client";
// HNG-04 (ADR-184): phần *Tiền công* của khối *Người và việc*, gộp phần điền của QLN-14 và số gợi ý của TQ3-22 về một chỗ. Tiền công là sổ chủ quán
// tự điền (ADR-166, I-051): máy gợi ý từ giờ làm ở bên cạnh, ô luôn trống tới khi chủ quán gõ, không cộng, chỉ hiện nguyên số backend; kỳ do cửa
// quyết theo nhịp trả. Ghi xong chỉ làm mất hiệu lực rồi đọc lại (ADR-102 điểm 2).

import { useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ApiResult } from "@/lib/api/client";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { congNgay } from "@/components/shared/du-lieu-bao-nghi";

import {
  chuaDienCong, coODienHomNay, dongCuaNguoi, loiDocHomNay, loiTienCong, thuCua, useSuaTienCong, useSoTienCong,
  type DongTienCong, type NguoiTraCong, type SoTienCong,
} from "./du-lieu-hom-nay";
import { chuThieu, thoiLuong, useGioCongNgay, type CongNguoi } from "./du-lieu-cong-ngay";
import { NganGioLam } from "./gio-lam-nguoi";
import { KhoiNgay, NutMoNgan } from "./khoi-ngay";
import { NutDatMuc } from "./muc-gio";
import { ngayHien } from "./nhan-vien-hien-thi";

/** Chữ người gõ → số đồng nguyên dương; dấu chấm, khoảng trắng phân nhóm được bỏ. Không hợp lệ ⇒ null. */
function soDong(chu: string): number | null {
  const gon = chu.replace(/[.\s]/g, "");
  if (!/^\d+$/.test(gon)) return null;
  const so = Number(gon);
  return Number.isSafeInteger(so) && so > 0 ? so : null;
}

/** Một khoá ghi chung cho cả phần tiền công: một lần bấm một lời gọi. */
function useLamMot() {
  const s = useSuaTienCong();
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState("");
  const [loi, setLoi] = useState("");
  const chot = useRef(false);
  async function lam(viec: (x: typeof s) => Promise<ApiResult<unknown>>, chu: string, xong?: () => void) {
    if (chot.current) return;
    chot.current = true; setDang(true); setBao(""); setLoi("");
    try {
      const r = await viec(s);
      if (r.ok) { xong?.(); setBao(chu); } else setLoi(loiTienCong(r.failure));
    } finally { chot.current = false; setDang(false); }
  }
  return { lam, dang, bao, setBao, loi, setLoi };
}
type LamMot = ReturnType<typeof useLamMot>;

/** Phần *Tiền công* — chỉ khi phiên là chủ quán (người gọi quyết; backend vẫn chặn cửa bằng owner_only). `moO`: ô điền mở sẵn, từ 11:00. */
export function TienCongNgay({ ngay, moO }: { ngay: string; moO: boolean }) {
  const q = useSoTienCong(ngay, true);
  const chua = q.data && chuaDienCong(q.data, ngay).length;
  return <KhoiNgay id="ng-cong" ma="TienCongNgay" ten="Tiền công" tom={chua === undefined ? (q.isError ? "Chưa đọc được sổ tiền công" : "Đang đọc sổ tiền công…")
    : chua > 0 ? `Còn ${chua} người chưa điền` : "Hôm nay không còn ai phải điền"}><ThanTienCong ngay={ngay} moO={moO} /></KhoiNgay>;
}

function ThanTienCong({ ngay, moO }: { ngay: string; moO: boolean }) {
  const q = useSoTienCong(ngay, true);
  const gio = useGioCongNgay(ngay);
  const l = useLamMot();
  const [moGio, setMoGio] = useState(false);
  const g = gio.data;
  return <>
    <div role="group" aria-label="Tiền công — chủ quán tự điền" data-component="TraLuong" className="space-y-2 px-3 pb-3">
      <p className="text-sm text-muted-foreground">Máy gợi ý từ giờ làm, chủ quán điền số. Máy không tự điền.{g?.people.some((n) => n.is_provisional) && " Người chưa về tạm tính tới giờ hẹn về."}</p>
      {l.loi && <p role="alert" className="text-sm text-destructive">{l.loi}</p>}
      {l.bao && <p role="status" className="text-sm">{l.bao}</p>}
      {q.isPending && q.fetchStatus !== "idle" && <p role="status" className="text-sm text-muted-foreground">Đang đọc sổ tiền công…</p>}
      {q.isError && <p role="alert" className="text-sm">Chưa đọc được sổ tiền công. {loiDocHomNay(q.error)}</p>}
      {gio.isError && <p role="alert" className="text-sm">{g ? "Chưa đọc lại được tiền công gợi ý. Đang hiện bản đọc trước." : "Chưa đọc được tiền công gợi ý. Vẫn điền số được."}</p>}
      {q.data && (q.data.people.length === 0 ? <p>Chưa có người làm.</p>
        : <ul aria-label="Tiền công từng người" className="divide-y">{q.data.people.map((p) => <DongNguoi key={p.person_id} p={p} ngay={ngay} so={q.data} l={l} moO={moO}
          n={g?.people.find((x) => x.worker_person_id === p.person_id)} coGio={!!g} />)}</ul>)}
      {g && g.people.some((n) => n.attendance_day_id !== null) && <p data-tong className="flex items-start justify-between gap-3 border-t pt-2">
        <span><b>Tổng gợi ý hôm nay</b>{g.uncounted_count > 0 && g.suggested_total_vnd !== null && <span className="block text-sm text-muted-foreground">chưa gồm {g.uncounted_count} người chưa tính được</span>}</span>
        <b className="shrink-0 tabular-nums">{g.suggested_total_vnd === null ? "Chưa tính được" : tien(g.suggested_total_vnd)}</b></p>}
    </div>
    <div className="border-t"><NutMoNgan onClick={() => setMoGio(true)}>Giờ làm và việc của từng người</NutMoNgan></div>
    {moGio && <NganGioLam ngay={ngay} dong={() => setMoGio(false)} />}
  </>;
}

/** Số máy gợi ý đứng cạnh ô điền; ô luôn trống tới khi chủ quán gõ (I-051). */
function GoiY({ p, n, ngay, l }: { p: NguoiTraCong; n: CongNguoi | undefined; ngay: string; l: LamMot }) {
  const tuan = p.pay_rhythm === "theo_thang";
  return <div className="space-y-2">
    {!n || n.attendance_day_id === null ? <p className="text-sm text-muted-foreground">Chưa tick có đi làm hôm nay, nên chưa có số gợi ý.</p>
      : n.suggested_wage_vnd === null ? <p className="text-sm">Chưa gợi ý được: {chuThieu(n)}.</p>
        : <p className="text-sm">{tuan ? "Gợi ý riêng hôm nay" : "Gợi ý"} <b className="tabular-nums">{tien(n.suggested_wage_vnd)}</b>
          <span className="text-muted-foreground"> · {thoiLuong(n.worked_minutes!)}, mỗi giờ {tien(n.hourly_rate_vnd!)}{n.is_provisional && ", tạm tính tới giờ hẹn về"}</span></p>}
    {n && n.attendance_day_id !== null && n.hourly_rate_vnd === null && <NutDatMuc nguoi={p.person_id} ten={p.display_name} ngay={ngay} bao={l.setBao} />}
  </div>;
}

function DongNguoi({ p, ngay, so, l, n, coGio, moO }: {
  p: NguoiTraCong; ngay: string; so: SoTienCong; l: LamMot; n: CongNguoi | undefined; coGio: boolean; moO: boolean;
}) {
  const [bamDien, setBamDien] = useState(false);
  const dong = dongCuaNguoi(so, p.person_id, ngay);
  const ten = p.display_name;
  let mo: string;
  if (p.pay_rhythm === null) mo = "chưa đặt nhịp trả";
  else if (p.pay_rhythm === "theo_ngay") mo = "trả theo ngày";
  else mo = thuCua(ngay) === 6 ? "trả theo tháng · hôm nay thứ Bảy, điền số của tuần"
    : `trả theo tháng · thứ Bảy điền số của tuần · lần tới ${ngayHien(congNgay(ngay, 6 - thuCua(ngay))).slice(0, 5)}`;
  return <li className="space-y-2 py-2">
    <div className="space-y-0.5">
      <p className="font-medium">{ten}</p>
      <p className="text-sm text-muted-foreground">{mo}</p>
    </div>
    {p.pay_rhythm === null ? <div className="flex flex-wrap gap-2">
      <Button variant="outline" className="min-h-11" disabled={l.dang} aria-label={`${ten} trả theo ngày`}
        onClick={() => void l.lam((s) => s.datNhip(p.person_id, "theo_ngay"), `Đã đặt ${ten} trả theo ngày.`)}>Trả theo ngày</Button>
      <Button variant="outline" className="min-h-11" disabled={l.dang} aria-label={`${ten} trả theo tháng`}
        onClick={() => void l.lam((s) => s.datNhip(p.person_id, "theo_thang"), `Đã đặt ${ten} trả theo tháng.`)}>Trả theo tháng</Button>
    </div>
      : dong && <DaGhi dong={dong} ten={ten} l={l} />}
    {/* Số đã điền thắng số gợi ý: đã có số thì không bày gợi ý nữa. */}
    {!dong && (n?.recorded_wage ? <p>Đã điền {n.recorded_wage.period_kind === "ngay" ? "" : "cả tuần "}<b className="tabular-nums">{tien(n.recorded_wage.amount_vnd)}</b></p>
      : coGio && <GoiY p={p} n={n} ngay={ngay} l={l} />)}
    {!dong && p.pay_rhythm !== null && coODienHomNay(p.pay_rhythm, ngay) && (moO || bamDien ? <ODien p={p} ngay={ngay} l={l} />
      : <Button variant="outline" className="min-h-11" aria-label={`Điền tiền công của ${ten}`} onClick={() => setBamDien(true)}>Điền</Button>)}
  </li>;
}

function ODien({ p, ngay, l }: { p: NguoiTraCong; ngay: string; l: LamMot }) {
  const [chu, setChu] = useState("");
  const id = useId();
  const ten = p.display_name;
  const ky = p.pay_rhythm === "theo_ngay" ? "hôm nay" : "tuần này";
  return <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => {
    e.preventDefault();
    const so = soDong(chu);
    if (so === null) { l.setLoi("Nhập số tiền là số nguyên lớn hơn 0."); return; }
    void l.lam((s) => s.ghi({ worker_person_id: p.person_id, period_date: ngay, amount_vnd: so }),
      `Đã ghi tiền công ${ky} của ${ten}.`, () => setChu(""));
  }}>
    <label htmlFor={id} className="sr-only">Tiền công {ky} của {ten}, đồng</label>
    <Input id={id} inputMode="numeric" autoComplete="off" placeholder="Số tiền" value={chu} onChange={(e) => setChu(e.target.value)}
      className="min-h-11 w-40" />
    <span aria-hidden="true">đ</span>
    <Button type="submit" className="min-h-11" disabled={l.dang} aria-label={`Lưu tiền công của ${ten}`}>Lưu</Button>
  </form>;
}

function DaGhi({ dong, ten, l }: { dong: DongTienCong; ten: string; l: LamMot }) {
  const [sua, setSua] = useState(false);
  const [chu, setChu] = useState(String(dong.amount_vnd));
  const [lyDo, setLyDo] = useState("");
  const id = useId();
  const canLyDo = () => { if (!lyDo.trim()) { l.setLoi("Nhập lý do, tối đa 500 ký tự."); return false; } return true; };
  if (!sua) return <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
    <span>Đã ghi {tien(dong.amount_vnd)}</span>
    <Button variant="outline" className="min-h-11" disabled={l.dang} aria-label={`Sửa tiền công của ${ten}`}
      onClick={() => { setChu(String(dong.amount_vnd)); setLyDo(""); setSua(true); }}>Sửa</Button>
  </div>;
  return <div className="space-y-2 rounded-lg border p-3">
    <p className="text-sm">Đang ghi {tien(dong.amount_vnd)}. Sửa hay bỏ đều cần lý do, giữ trong vết.</p>
    <div className="flex flex-wrap items-center gap-2">
      <label htmlFor={`${id}-so`} className="sr-only">Số mới của {ten}, đồng</label>
      <Input id={`${id}-so`} inputMode="numeric" autoComplete="off" value={chu} onChange={(e) => setChu(e.target.value)} className="min-h-11 w-40" />
      <span aria-hidden="true">đ</span>
    </div>
    <label htmlFor={`${id}-ly-do`} className="block text-sm">Lý do sửa tiền công của {ten}</label>
    <Input id={`${id}-ly-do`} maxLength={500} value={lyDo} onChange={(e) => setLyDo(e.target.value)} className="min-h-11" />
    <div className="flex flex-wrap gap-2">
      <Button className="min-h-11" disabled={l.dang} aria-label={`Lưu sửa tiền công của ${ten}`} onClick={() => {
        const so = soDong(chu);
        if (so === null) { l.setLoi("Nhập số tiền là số nguyên lớn hơn 0."); return; }
        if (!canLyDo()) return;
        void l.lam((s) => s.sua(dong.wage_entry_id, so, lyDo.trim()), `Đã sửa tiền công của ${ten}.`, () => setSua(false));
      }}>Lưu sửa</Button>
      <Button variant="outline" className="min-h-11" disabled={l.dang} aria-label={`Bỏ dòng tiền công của ${ten}`} onClick={() => {
        if (!canLyDo()) return;
        void l.lam((s) => s.bo(dong.wage_entry_id, lyDo.trim()), `Đã bỏ dòng tiền công của ${ten}.`, () => setSua(false));
      }}>Bỏ dòng này</Button>
      <Button variant="ghost" className="min-h-11" disabled={l.dang} onClick={() => setSua(false)}>Huỷ</Button>
    </div>
  </div>;
}
