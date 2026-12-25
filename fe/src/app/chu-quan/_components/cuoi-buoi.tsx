"use client";
// QLN-14 (work/backlog_done/backlog-quan-ly-ngay.md): khối *Cuối buổi* — các bước đóng ngày (`ThuTuDongNgay`) và tiền công (`TraLuong`)
// theo bản thiết kế docs/product/4-fe/thiet_ke/styke/quan-ly-ngay-ui-ux-pro-max.html. Dấu *xong* chỉ ở bước có số backend;
// bước chưa có cửa đọc chỉ dẫn tới màn làm. Tiền công là sổ chủ quán tự điền (ADR-166): máy gợi ý từ giờ làm ở bên cạnh (TQ3-22), không tự điền, không cộng, chỉ hiện
// nguyên số đã ghi; kỳ do cửa quyết theo nhịp trả. Ghi xong chỉ làm mất hiệu lực rồi đọc lại (ADR-102 điểm 2).

import Link from "next/link";
import { useId, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ApiResult } from "@/lib/api/client";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { congNgay } from "@/components/shared/du-lieu-bao-nghi";

import {
  coODienHomNay, dongCuaNguoi, loiDocHomNay, loiTienCong, thuCua, useSuaTienCong, useSoTienCong,
  type DongTienCong, type NguoiTraCong, type SoTienCong,
} from "./du-lieu-hom-nay";
import { chuThieu, thoiLuong, useGioCongNgay, type CongNguoi } from "./du-lieu-cong-ngay";
import { NutDatMuc } from "./muc-gio";
import { ngayHien } from "./nhan-vien-hien-thi";

export type BuocDong = { ma: string; nd: string; sub: string; den: string; xong: boolean | null };

/** Chín bước theo thứ tự của bản thiết kế; `xong` = null là bước máy chưa có số để biết. */
export function ThuTuDongNgay({ buoc }: { buoc: BuocDong[] }) {
  const tieuDe = useId();
  const coDau = buoc.filter((b) => b.xong !== null);
  const daXong = coDau.filter((b) => b.xong).length;
  return <div className="space-y-2">
    <h3 id={tieuDe} className="text-base font-semibold">Các bước đóng ngày</h3>
    <p className="text-sm text-muted-foreground">
      <span>{daXong}/{coDau.length} bước có dấu đã xong</span> · bước không dấu chủ quán tự xem ở màn làm.
    </p>
    <ol aria-labelledby={tieuDe} className="divide-y">{buoc.map((b, i) => {
      const lam = b.xong ? "Xem" : b.xong === false ? "Làm" : "Mở";
      const lop = "inline-flex min-h-11 min-w-11 items-center justify-end underline";
      return <li key={b.ma} className="flex min-h-11 items-center justify-between gap-3 py-2">
        <div className="min-w-0 space-y-0.5">
          <p className="font-medium">{i + 1}. {b.nd}</p>
          <p className="text-sm text-muted-foreground">
            {b.sub}{b.xong !== null && <>{b.sub && " · "}<Badge variant={b.xong ? "secondary" : "outline"} className="text-sm">{b.xong ? "Đã xong" : "Chưa xong"}</Badge></>}
          </p>
        </div>
        {b.den.startsWith("#") ? <a href={b.den} className={lop} aria-label={`${lam}: ${b.nd}`}>{lam}</a>
          : <Link href={b.den} className={lop} aria-label={`${lam}: ${b.nd}`}>{lam}</Link>}
      </li>;
    })}</ol>
  </div>;
}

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

/** Phần tiền công — chỉ khi phiên là chủ quán (người gọi quyết `laChuQuan`; backend vẫn chặn cửa bằng owner_only). */
export function TraLuong({ ngayBan, laChuQuan }: { ngayBan: string; laChuQuan: boolean }) {
  const q = useSoTienCong(ngayBan, laChuQuan);
  const gio = useGioCongNgay(ngayBan, laChuQuan);
  const l = useLamMot();
  const tieuDe = useId();
  if (!laChuQuan) return null;
  return <div role="group" aria-labelledby={tieuDe} data-component="TraLuong" className="space-y-2 pt-2">
    <h3 id={tieuDe} className="text-base font-semibold">Tiền công — chủ quán tự điền</h3>
    <p className="text-sm text-muted-foreground">Máy gợi ý từ giờ làm, chủ quán điền số. Máy không tự điền.</p>
    {l.loi && <p role="alert" className="text-sm text-destructive">{l.loi}</p>}
    {l.bao && <p role="status" className="text-sm">{l.bao}</p>}
    {q.isPending && q.fetchStatus !== "idle" && <p role="status" className="text-sm text-muted-foreground">Đang đọc sổ tiền công…</p>}
    {q.isError && <p role="alert" className="text-sm">Chưa đọc được sổ tiền công. {loiDocHomNay(q.error)}</p>}
    {gio.isError && <p role="alert" className="text-sm">Chưa đọc được tiền công gợi ý. Vẫn điền số được.</p>}
    {q.data && (q.data.people.length === 0 ? <p>Chưa có người làm.</p>
      : <ul className="divide-y">{q.data.people.map((p) => <DongNguoi key={p.person_id} p={p} ngay={ngayBan} so={q.data} l={l} n={gio.data?.people.find((x) => x.worker_person_id === p.person_id)} coGio={!!gio.data} />)}</ul>)}
  </div>;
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

function DongNguoi({ p, ngay, so, l, n, coGio }: {
  p: NguoiTraCong; ngay: string; so: SoTienCong; l: LamMot; n: CongNguoi | undefined; coGio: boolean;
}) {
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
      : dong ? <DaGhi dong={dong} ten={ten} l={l} />
        : coODienHomNay(p.pay_rhythm, ngay) && <>{coGio && <GoiY p={p} n={n} ngay={ngay} l={l} />}<ODien p={p} ngay={ngay} l={l} /></>}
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
