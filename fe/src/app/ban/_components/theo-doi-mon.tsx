"use client";

import { useId } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calculator, ChevronDown, ChevronLeft, CircleAlert, Hourglass, QrCode, Users } from "lucide-react";
import { AnhSanPham } from "@/app/chu-quan/_components/anh-san-pham";
import { cotVanHanh, type ThuVanHanh } from "@/app/chu-quan/_components/cot-van-hanh";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import type { ApiFailure } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { SITE_NAME } from "@/lib/seo";
import { useTheoDoi, type TienDoBan } from "@/lib/khach/tien-do-ban";
import { demGio, type SoThanhPhan } from "./dem-thanh-phan";
import "./thuc-don-khach.css";
import "./theo-doi-mon.css";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

// Cùng luật nhãn với phieu-khach.tsx: nhãn chỉ có số thì đọc "Bàn N".
const nhanBan = (nhan: string) => /^\d+$/.test(nhan.trim()) ? `Bàn ${nhan.trim()}` : nhan;
const cacCot = ["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"] as const;
type Cot = typeof cacCot[number];
type So = "ordered" | "served" | "missing";
const tong = (items: ThuVanHanh[], field: So) => items.reduce((n, item) => n + item[field], 0);
const thuCot = (items: ThuVanHanh[], cot: Cot) => items.filter((item) => {
  const viTri = cotVanHanh(item);
  return cot === "Giò" ? viTri.cot === "Khác" && viTri.dong === "Giò" : viTri.cot === cot;
});

function SoBanh({ items, cot, field }: { items: ThuVanHanh[]; cot: Cot; field: So }) {
  const thu = thuCot(items, cot);
  const dong = cot === "Trứng" ? [...new Set(thu.map((item) => cotVanHanh(item).dong))] : [""];
  if (!dong.length) return <span className="td-khong">0</span>;
  return <>{dong.map((ten) => {
    const so = tong(thu.filter((item) => cot === "Giò" || cotVanHanh(item).dong === ten), field);
    return <div key={ten} className={so === 0 ? "td-khong" : undefined}>{so}{ten && ` ${ten}`}</div>;
  })}</>;
}

type DongGia = components["schemas"]["PriceLine"];
type NhomMon = { ten: string; combo: boolean; so: number; bienThe: { nhan: string; so: number }[] };
const tenLuaChon = (d: DongGia) => d.options.map((o) => o.option_name).join(" · ");

// T-488: gom các dòng cùng tên trong một khối — số lượng cộng lại, dưới tên là biến thể cộng số: lựa chọn của món lẻ,
// suất (tên · lựa chọn) của combo. Không cộng tiền ở FE (01-khung-fe §6 hàng Số tiền) nên hàng đã gom không có giá.
function gomMon(lines: DongGia[]): NhomMon[] {
  const nhom = new Map<string, { combo: boolean; so: number; bienThe: Map<string, number> }>();
  for (const d of lines) {
    const n = nhom.get(d.item_name) ?? { combo: d.menu_combo_id !== undefined, so: 0, bienThe: new Map<string, number>() };
    n.so += d.quantity;
    const them = (nhan: string, so: number) => n.bienThe.set(nhan, (n.bienThe.get(nhan) ?? 0) + so);
    if (d.portions?.length) {
      if (d.options.length) them(tenLuaChon(d), d.quantity);
      for (const p of d.portions) them(tenLuaChon(p) ? `${p.item_name} · ${tenLuaChon(p)}` : p.item_name, p.quantity);
    } else them(tenLuaChon(d), d.quantity);
    nhom.set(d.item_name, n);
  }
  return [...nhom].map(([ten, n]) => ({ ten, combo: n.combo, so: n.so,
    bienThe: [...n.bienThe].filter(([nhan]) => nhan).map(([nhan, so]) => ({ nhan, so })) }));
}

// T-495: combo quá SUAT_THAY dòng suất thì gập phần còn lại — hàng không kéo dài cả màn, không bỏ dòng nào.
const SUAT_THAY = 3;
const dongBienThe = (b: { nhan: string; so: number }) =>
  <p key={b.nhan}><span>{b.nhan}</span><span className="td-bien-the__so">×{b.so}</span></p>;

// T-486: dòng món theo dòng giỏ của ngăn Xem lại — ảnh 56 px, tên, biến thể, số lượng bên phải.
// T-493: ảnh và ô số neo đầu hàng; mỗi biến thể một dòng, tên trái, ×số phải — combo nhiều suất không đẩy ảnh xuống giữa.
function DongMon({ mon }: { mon: NhomMon }) {
  const motBienThe = !mon.combo && mon.bienThe.length === 1 && mon.bienThe[0].so === mon.so;
  const gap = mon.combo && mon.bienThe.length > SUAT_THAY;
  return <li className="td-dong">
    <AnhSanPham ten={mon.ten} combo={mon.combo} anhMenu={mon.combo ? "/images/san-pham/combo-menu.png" : undefined} className="td-dong__anh" />
    <div className="td-dong__chu"><strong>{mon.ten}</strong>
      {motBienThe ? <p>{mon.bienThe[0].nhan}</p>
        : mon.bienThe.length > 0 && <div className="td-bien-the">{(gap ? mon.bienThe.slice(0, SUAT_THAY) : mon.bienThe).map(dongBienThe)}
          {gap && <details className="td-them"><summary><span className="td-them__mo">Xem thêm {mon.bienThe.length - SUAT_THAY} suất</span><span className="td-them__dong">Thu gọn</span></summary>
            <div className="td-bien-the">{mon.bienThe.slice(SUAT_THAY).map(dongBienThe)}</div></details>}</div>}
    </div>
    <span className="td-dong__so">×{mon.so}</span>
  </li>;
}

// T-494: ô gập đếm bánh, trứng, giò như ngăn Xem lại (phieu-khach.tsx) — đếm từ components của dòng backend, không đụng tiền.
const tachDem = (d: SoThanhPhan) => ([[d.banh, "bánh cuốn"], [d.trung, "trứng"], [d.gio, "giò"]] as const)
  .filter(([n]) => n).map(([n, t]) => `${n} ${t}`).join(" · ") || "Không có bánh, trứng, giò";

function DemThanhPhan({ lines, nhom }: { lines: DongGia[]; nhom: NhomMon[] }) {
  const dem = demGio(lines);
  return <details className="xem-lai__dem td-dem" data-component="DemThanhPhan">
    <summary><span className="xem-lai__dem-ic" aria-hidden="true"><Calculator size={18} /></span>
      <span className="xem-lai__dem-chu"><b>Xem tổng số bánh, giò, trứng</b><small>{dem.banh} bánh cuốn · {dem.trung} trứng · {dem.gio} giò</small></span>
      <ChevronDown aria-hidden="true" size={16} className="xem-lai__dem-mui" /></summary>
    <div className="xem-lai__dem-than">
      <ul className="xem-lai__dem-o">{([[dem.banh, "Bánh cuốn"], [dem.trung, "Trứng"], [dem.gio, "Giò"]] as const).map(([n, t]) => <li key={t} aria-label={`${t}: ${n}`}><b>{n}</b><small>{t}</small></li>)}</ul>
      {dem.trung > 0 && <p aria-label="Trứng theo loại">Trứng: {Object.entries(dem.trungTheoLoai).map(([loai, n]) => `${n} ${loai}`).join(" · ")}</p>}
      <p>Canh: {dem.canh} bát</p>
      <ul className="xem-lai__dem-dong">{nhom.map((m) => <li key={m.ten} aria-label={`Quy đổi ${m.ten}`}><span>{m.ten} ×{m.so}</span>
        <span>{tachDem(demGio(lines.filter((l) => l.item_name === m.ten)))}</span></li>)}</ul>
    </div>
  </details>;
}

export function TheoDoiMon({ ma, initialData, initialFailure }: {
  ma: string; initialData?: TienDoBan; initialFailure?: ApiFailure;
}) {
  const query = useTheoDoi(ma, initialData);
  const id = useId();
  const data = query.data;
  const failure = query.error?.failure ?? (!data ? initialFailure : undefined);
  const maCu = failure?.kind === "rejected" && failure.code === "qr_code_not_current";
  const session = data?.session;
  const menu = `/ban/${encodeURIComponent(ma)}`;
  const chuaGoi = data && (!session || (!session.lines.length && !session.pending_lines.length));
  const banh = session?.items.filter((item) => cacCot.some((cot) => thuCot([item], cot).length > 0)) ?? [];
  const ordered = tong(banh, "ordered"), served = tong(banh, "served");
  const luot = session?.orders_ahead;
  const choDuyet = !!session?.pending_lines.length && session.items.length === 0;
  const duMon = !!session?.items.length && session.items.every((item) => item.missing === 0);
  const cauLuot = typeof luot === "number"
    ? luot === 0 ? "Không còn lượt nào gọi trước bạn" : <>Còn <strong className="td-queue-count">{luot}</strong> lượt gọi trước bạn đang chờ món</>
    : duMon ? "Bàn bạn đã nhận đủ món" : null; // T-497: chỉ chờ duyệt thì không có thẻ — khối Chờ quán xác nhận đã nói.

  const daDat = session ? gomMon(session.lines) : [];
  const choXacNhan = session ? gomMon(session.pending_lines) : [];
  const banDangXem = data ? (session?.tables.length ? session.tables : [data.table_label]).map(nhanBan).join(" + ") : null;
  const gioDoc = data && new Date(data.read_at).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

  // T-486: đầu trang theo PhieuKhachDau (ảnh quán, tên quán, h1 Bàn N dạng viên); dòng món theo ngăn Xem lại.
  return <main data-component="TheoDoiMon" className="khach-menu min-h-dvh bg-[var(--page)] text-[14px] leading-[1.45] text-[var(--text)]" aria-label="Theo dõi món"><div className="phone mx-auto max-w-[472px] bg-[var(--bg)] px-[15px] pb-4">
    {maCu ? <section className="td-card"><p role="status">Bạn vui lòng quét lại mã trên bàn.</p></section> : <>
      <header className="qr-dau td-dau">
        <div className="qr-dau__hang">
          <Link href={menu} aria-label="Về trang gọi món" className="qr-dau__nut"><ChevronLeft aria-hidden="true" size={22} /></Link>
          <span className="qr-dau__anh"><Image src="/images/gioi-thieu/banh-cuon-ba-thanh.png" alt="" width={1264} height={841} priority className="size-11 object-cover object-center" /></span>
          <div className="qr-dau__chu">
            <span className="qr-dau__ten">{SITE_NAME}</span>
            <h1 className="qr-dau__ban">{banDangXem ? <><QrCode aria-hidden="true" size={14} />{banDangXem}</> : "Theo dõi món"}</h1>
          </div>
        </div>
        {data && <p className="td-cap">Theo dõi món · Cập nhật lúc {gioDoc} · tự làm mới</p>}
      </header>
      {failure && <div className="td-loi" role="alert"><CircleAlert aria-hidden="true" size={18} /><div><p>Chưa đọc được tiến độ mới.{data && " Đang giữ số của lần cập nhật trên."} Bạn vui lòng thử lại.</p>
        <button className="td-button" onClick={() => void query.refetch()}>Đọc lại</button></div></div>}
      {!data && !failure && <p className="td-card" role="status">Đang đọc tiến độ món…</p>}
      {chuaGoi ? <section className="td-card td-trong"><p role="status">Bàn bạn chưa gọi món.</p><Link className="td-button" href={menu}>Xem thực đơn</Link></section> : session && <>
        {cauLuot && <section className="td-card td-luot" aria-label="Lượt gọi trước">
          <span className="td-luot__ic" aria-hidden="true"><Users size={20} /></span>
          <div className="td-luot__chu"><h2 aria-live="polite">{cauLuot}</h2>
            {typeof luot === "number" && <><p>Chỉ để tham khảo — quán phục vụ theo ai tới trước ăn trước, đôi khi ưu tiên khách vội.</p>
              <p>Tính chung lượt tại bàn, mang đi, giao hàng và đặt qua điện thoại.</p></>}</div>
        </section>}
        {session.items.length > 0 && <section className="td-card" aria-label="Số bánh quán đã nhận">
          <div className="td-tien-do"><h2>Số bánh quán đã nhận</h2>
            <label className="td-progress-label" htmlFor={`${id}-tien-do`}>{served} / {ordered} bánh đã ra</label></div>
          <progress id={`${id}-tien-do`} max={ordered || 1} value={served} />
          <Table aria-label="Số bánh quán đã nhận" aria-describedby={`${id}-ghi-chu`}>
            <colgroup><col className="td-status-col" /><col /><col /><col className="td-egg-col" /><col /><col /><col className="td-money-col" /></colgroup>
            <TableHeader><TableRow><TableHead scope="col">Tiến độ</TableHead>{cacCot.map((cot) => <TableHead scope="col" key={cot}>{cot}</TableHead>)}<TableHead scope="col" className="td-money-col">Tiền bánh đã ra</TableHead></TableRow></TableHeader>
            <TableBody>{([["ordered", "Đặt"], ["served", "Đã ra"], ["missing", "Còn thiếu"]] as const).map(([field, nhan], i) => <TableRow key={field} className={field === "missing" ? "td-missing" : undefined}>
              <TableHead scope="row">{nhan}</TableHead>{cacCot.map((cot) => <TableCell key={cot}><SoBanh items={session.items} cot={cot} field={field} /></TableCell>)}
              {i === 0 && <TableCell rowSpan={3} className="td-money-col td-money">{tien(session.served_amount_vnd)}</TableCell>}
            </TableRow>)}</TableBody>
          </Table>
          <p className="td-money-summary"><span>Tiền bánh đã ra</span><strong className="td-money">{tien(session.served_amount_vnd)}</strong></p>
          <p id={`${id}-ghi-chu`} className="td-note">Số bánh gồm bánh cuốn (cái), trứng (quả) và giò (chiếc), không đếm canh. Canh chỉ nằm trong đơn đã đặt.</p>
        </section>}
        {session.pending_lines.length > 0 && <section className="td-card td-pending" aria-label="Chờ quán xác nhận">
          <div className="td-muc"><Hourglass aria-hidden="true" size={16} /><h2>Chờ quán xác nhận</h2><span className="td-muc__phu">{choXacNhan.length} món</span></div>
          <p className="td-note">{choDuyet ? "Món vừa gửi đang chờ quán nhận. Tiến độ và tổng tiền sẽ hiện sau khi quán xác nhận." : "Món vừa gửi đang chờ quán nhận, chưa nằm trong tiến độ và tổng tiền bên dưới."}</p>
          <DemThanhPhan lines={session.pending_lines} nhom={choXacNhan} />
          <ul className="td-ds" aria-label="Món chờ quán xác nhận">{choXacNhan.map((mon) => <DongMon key={mon.ten} mon={mon} />)}</ul>
        </section>}
        {session.lines.length > 0 && <section className="td-card" aria-label="Đơn đã đặt">
          <div className="td-muc"><h2>Đơn đã đặt</h2><span className="td-muc__phu">{daDat.length} món · quán đã nhận</span></div>
          <ul className="td-ds" aria-label="Món quán đã nhận">{daDat.map((mon) => <DongMon key={mon.ten} mon={mon} />)}</ul>
          <p className="td-total"><span>Tổng tiền đơn</span><strong>{tien(session.lines_total_vnd)}</strong></p>
          <p className="td-note">Món chưa ra thì quầy chưa tính tiền.</p>
        </section>}
        <nav aria-label="Gọi món tại bàn"><Link className="td-goi-them" href={menu}>Gọi thêm món</Link></nav>
      </>}
    </>}
  </div></main>;
}
