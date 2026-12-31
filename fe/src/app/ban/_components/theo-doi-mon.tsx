"use client";

import { KhungXuongDoc } from "@/components/shared/khung-tai";
import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calculator, ChevronDown, ChevronLeft, CircleAlert, Hourglass, Plus, QrCode, Users } from "lucide-react";
import { AnhSanPham } from "@/app/chu-quan/_components/anh-san-pham";
import { banhNhanLa, cotVanHanh, demBanh, type ThuVanHanh } from "@/app/chu-quan/_components/cot-van-hanh";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import type { ApiFailure } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { SITE_NAME } from "@/lib/seo";
import { useTheoDoi, type TienDoBan } from "@/lib/khach/tien-do-ban";
import { useNhapKhach, type DongNhap } from "@/lib/nhap-khach";
import { demGio, type SoThanhPhan } from "@/components/shared/dem-thanh-phan";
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
type DongSuat = { nhan: string; so: number };
type NhomMon = { khoa: string; ten: string; combo: boolean; so: number; phu: string; suat: DongSuat[]; lines: DongGia[] };
const tenLuaChon = (d: DongGia) => d.options.map((o) => o.option_name).join(" · ");

// T-501 (chủ repo 2026-12-16, thay cách gom tên của T-488): chỉ gom các dòng **hoàn toàn giống nhau** — món lẻ cùng tên và cùng
// lựa chọn; combo cùng tên, cùng lựa chọn và cùng suất trong một combo (tên · lựa chọn · số mỗi combo). Khác nhau dù chỉ lượng nhân
// là hàng riêng. Số suất mỗi combo = quantity của suất ÷ quantity của dòng (portions đã nhân số combo — dem-thanh-phan.ts); chia
// không hết thì dòng đứng riêng, giữ số cả dòng. Không cộng tiền ở FE (01-khung-fe §6 hàng Số tiền) nên hàng không có giá.
function suatMoiCombo(d: DongGia): DongSuat[] | null {
  const gop = new Map<string, number>();
  for (const p of d.portions ?? []) {
    if (p.quantity % d.quantity !== 0) return null;
    const nhan = tenLuaChon(p) ? `${p.item_name} · ${tenLuaChon(p)}` : p.item_name;
    gop.set(nhan, (gop.get(nhan) ?? 0) + p.quantity / d.quantity);
  }
  return [...gop].map(([nhan, so]) => ({ nhan, so }));
}

function gomMon(lines: DongGia[]): NhomMon[] {
  const nhom = new Map<string, NhomMon>();
  lines.forEach((d, i) => {
    const combo = d.menu_combo_id !== undefined || !!d.portions?.length;
    const suat = combo ? suatMoiCombo(d) : [];
    const rieng = combo && suat === null;
    const dsSuat = suat ?? (d.portions ?? []).map((p) => ({ nhan: tenLuaChon(p) ? `${p.item_name} · ${tenLuaChon(p)}` : p.item_name, so: p.quantity }));
    // Dòng phụ thấy ngay: lựa chọn của món; với combo thêm các kiểu nhân khác nhau của các suất — đủ để tách hai hàng cùng tên.
    const nhan = [...new Set(combo ? (d.portions ?? []).map(tenLuaChon).filter(Boolean) : [])];
    const phu = [tenLuaChon(d), nhan.join(" / ")].filter(Boolean).join(" · ");
    const khoa = rieng ? `${d.item_name}#${i}` : `${d.item_name}|${tenLuaChon(d)}|${dsSuat.map((x) => `${x.nhan}×${x.so}`).sort().join(";")}`;
    const n = nhom.get(khoa) ?? { khoa, ten: d.item_name, combo, so: 0, phu, suat: dsSuat, lines: [] };
    n.so += d.quantity;
    n.lines.push(d);
    nhom.set(khoa, n);
  });
  return xepMon([...nhom.values()]);
}

// T-503 (chủ repo 2026-12-16: *"cái gì nhiều tiền lên trước và để cùng loại với nhau"*): hàng cùng tên đứng liền nhau thành cụm; cụm có
// unit_price_vnd cao nhất đứng trước, bằng nhau giữ thứ tự xuất hiện. Trong cụm: unit_price_vnd, rồi line_total_vnd lớn nhất, rồi ×số.
// Chỉ so sánh số backend trả, không cộng hay nhân tiền (01-khung-fe §6 hàng Số tiền).
const lonNhat = (lines: DongGia[], f: "unit_price_vnd" | "line_total_vnd") => Math.max(...lines.map((d) => d[f]));
const giamDan = (x: number, y: number) => (x < y ? 1 : x > y ? -1 : 0);
function xepMon(ds: NhomMon[]): NhomMon[] {
  const cum = new Map<string, NhomMon[]>();
  ds.forEach((m) => cum.set(m.ten, [...(cum.get(m.ten) ?? []), m]));
  const giaCum = (c: NhomMon[]) => Math.max(...c.map((m) => lonNhat(m.lines, "unit_price_vnd")));
  const trongCum = (a: NhomMon, b: NhomMon) => giamDan(lonNhat(a.lines, "unit_price_vnd"), lonNhat(b.lines, "unit_price_vnd"))
    || giamDan(lonNhat(a.lines, "line_total_vnd"), lonNhat(b.lines, "line_total_vnd")) || giamDan(a.so, b.so);
  return [...cum.values()].sort((a, b) => giamDan(giaCum(a), giaCum(b))).flatMap((c) => [...c].sort(trongCum));
}

// T-504 (chủ repo 2026-12-16): nút + bỏ thêm MỘT phần y hệt hàng vào giỏ của bàn — món lẻ: món + lựa chọn; combo: một combo với
// đúng các suất của một combo. Không gửi gì: khách tự xem giỏ và bấm Gửi ở trang gọi món. Hàng không chia được theo combo ⇒ không có nút.
function motPhan(mon: NhomMon): DongNhap | null {
  const d = mon.lines[0];
  const ids = (x: DongGia) => x.options.map((o) => o.menu_option_id);
  if (d.menu_combo_id === undefined) return d.menu_item_id === undefined ? null : { menu_item_id: d.menu_item_id, quantity: 1, option_ids: ids(d) };
  const portions: { menu_item_id: number; option_ids: number[] }[] = [];
  for (const p of d.portions ?? []) {
    if (p.menu_item_id === undefined || p.quantity % d.quantity !== 0) return null;
    for (let k = p.quantity / d.quantity; k > 0; k--) portions.push({ menu_item_id: p.menu_item_id, option_ids: ids(p) });
  }
  return portions.length ? { menu_combo_id: d.menu_combo_id, quantity: 1, portions } : null;
}

// T-486/T-493: dòng món theo dòng giỏ của ngăn Xem lại — ảnh 56 px và ô ×số neo đầu hàng, tên, dòng phụ lựa chọn.
// T-501: combo có nút *Chi tiết* (vùng bấm 44 px) mở danh sách suất của một combo; mặc định gập.
function DongMon({ mon, menu, onThem, daThem = 0 }: { mon: NhomMon; menu?: string; onThem?: (d: DongNhap) => void; daThem?: number }) {
  const rieng = mon.khoa.includes("#");
  const phan = onThem ? motPhan(mon) : null;
  const tenDu = `${mon.ten}${mon.phu ? ` · ${mon.phu}` : ""}`;
  return <li className="td-dong">
    <AnhSanPham ten={mon.ten} combo={mon.combo} anhMenu={mon.combo ? "/images/san-pham/combo-menu.png" : undefined} className="td-dong__anh" />
    <div className="td-dong__chu"><strong>{mon.ten}</strong>
      {mon.phu && <p>{mon.phu}</p>}
      {mon.combo && mon.suat.length > 0 && <details className="td-chi-tiet">
        <summary aria-label={`Chi tiết ${mon.ten}${mon.phu ? ` · ${mon.phu}` : ""}`}><span className="td-chi-tiet__mo">Chi tiết</span><span className="td-chi-tiet__dong">Thu gọn</span>
          <ChevronDown aria-hidden="true" size={14} className="td-chi-tiet__mui" /></summary>
        <p className="td-chi-tiet__dau">{rieng ? "Cả dòng gồm" : "Mỗi suất gồm"}</p>
        <div className="td-bien-the">{mon.suat.map((b) =>
          <p key={b.nhan}><span>{b.nhan}</span><span className="td-bien-the__so">×{b.so}</span></p>)}</div>
      </details>}
      {daThem > 0 && <p className="td-da-them" role="status">Đã thêm {daThem} vào giỏ · {menu && <Link href={menu}>Xem giỏ để gửi</Link>}</p>}
    </div>
    <div className="td-dong__phai">
      <span className="td-dong__so">×{mon.so}</span>
      {phan && <button type="button" className="td-them" aria-label={`Thêm 1 ${tenDu} vào giỏ`} onClick={() => onThem?.(phan)}><Plus aria-hidden="true" size={18} /></button>}
    </div>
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
      <ul className="xem-lai__dem-dong">{nhom.map((m) => { const ten = m.phu ? `${m.ten} (${m.phu})` : m.ten;
        return <li key={m.khoa} aria-label={`Quy đổi ${ten}`}><span>{ten} ×{m.so}</span><span>{tachDem(demGio(m.lines))}</span></li>; })}</ul>
    </div>
  </details>;
}

export function TheoDoiMon({ ma, initialData, initialFailure }: {
  ma: string; initialData?: TienDoBan; initialFailure?: ApiFailure;
}) {
  const query = useTheoDoi(ma, initialData);
  const id = useId();
  const themVaoGio = useNhapKhach((s) => s.them);
  const [daThem, setDaThem] = useState<Record<string, number>>({});
  const them = (khoa: string) => (d: DongNhap) => { themVaoGio(`qr:${ma}`, d); setDaThem((x) => ({ ...x, [khoa]: (x[khoa] ?? 0) + 1 })); };
  const data = query.data;
  const failure = query.error?.failure ?? (!data ? initialFailure : undefined);
  const maCu = failure?.kind === "rejected" && failure.code === "qr_code_not_current";
  const session = data?.session;
  const menu = `/ban/${encodeURIComponent(ma)}`;
  const chuaGoi = data && (!session || (!session.lines.length && !session.pending_lines.length));
  const banh = session?.items ?? [];
  const ordered = demBanh(banh, "ordered"), served = demBanh(banh, "served"), nhanLa = banhNhanLa(banh);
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
      {!data && !failure && <KhungXuongDoc className="td-card" chu="Đang đọc tiến độ món…" />}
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
          {nhanLa.length > 0 && <p className="td-note">Khác: {nhanLa.map((i) => `${cotVanHanh(i).dong} đặt ${i.ordered}, đã ra ${i.served}`).join(" · ")}</p>}
          <p id={`${id}-ghi-chu`} className="td-note">Số bánh gồm bánh cuốn (cái), trứng (quả) và giò (chiếc), không đếm canh. Canh chỉ nằm trong đơn đã đặt.</p>
        </section>}
        {session.pending_lines.length > 0 && <section className="td-card td-pending" aria-label="Chờ quán xác nhận">
          <div className="td-muc"><Hourglass aria-hidden="true" size={16} /><h2>Chờ quán xác nhận</h2><span className="td-muc__phu">{choXacNhan.length} món</span></div>
          <p className="td-note">{choDuyet ? "Món vừa gửi đang chờ quán nhận. Tiến độ và tổng tiền sẽ hiện sau khi quán xác nhận." : "Món vừa gửi đang chờ quán nhận, chưa nằm trong tiến độ và tổng tiền bên dưới."}</p>
          <DemThanhPhan lines={session.pending_lines} nhom={choXacNhan} />
          <ul className="td-ds" aria-label="Món chờ quán xác nhận">{choXacNhan.map((mon) => <DongMon key={mon.khoa} mon={mon} menu={menu} onThem={them(`cho:${mon.khoa}`)} daThem={daThem[`cho:${mon.khoa}`]} />)}</ul>
        </section>}
        {session.lines.length > 0 && <section className="td-card" aria-label="Đơn đã đặt">
          <div className="td-muc"><h2>Đơn đã đặt</h2><span className="td-muc__phu">{daDat.length} món · quán đã nhận</span></div>
          <ul className="td-ds" aria-label="Món quán đã nhận">{daDat.map((mon) => <DongMon key={mon.khoa} mon={mon} menu={menu} onThem={them(`dat:${mon.khoa}`)} daThem={daThem[`dat:${mon.khoa}`]} />)}</ul>
          <p className="td-total"><span>Tổng tiền đơn</span><strong>{tien(session.lines_total_vnd)}</strong></p>
          <p className="td-note">Món chưa ra thì quầy chưa tính tiền.</p>
        </section>}
        <nav aria-label="Gọi món tại bàn"><Link className="td-goi-them" href={menu}>Gọi thêm món</Link></nav>
      </>}
    </>}
  </div></main>;
}
