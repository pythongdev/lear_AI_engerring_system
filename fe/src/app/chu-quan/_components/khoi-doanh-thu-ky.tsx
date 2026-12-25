"use client";
// TQ-10, bày lại ở TQ3-05: tiền, ba con số, kênh, món bán chạy và ngày chưa đối soát của *Tuần này, tháng này* — các mục của một thẻ, bày
// thẳng, không gập. Mọi số là số backend trả (ADR-086, ADR-149); trình duyệt chỉ định dạng, riêng phần trăm thay đổi đi qua phanTramDoi
// (ADR-149 điểm 3). Chữ *đã đối soát* chỉ hiện khi unreconciled_dates rỗng (ADR-149 điểm 4).

import Link from "next/link";
import { useId, type ReactNode } from "react";

import type { components } from "@/lib/api/schema";

import type { TongKetKyData } from "./du-lieu-tong-ket-ky";
import { DongSo, gioPhut, NhanKhoi } from "./khoi-ngay";
import { chuPhanTram, phanTramDoi } from "./phan-tram-doi";

type MaKenh = components["schemas"]["ChannelRevenue"]["group_code"];
type MaLuat = TongKetKyData["proposals"][number]["rule_code"];

/** Neo của khối *Nguyên liệu* một ngày (nguyen-lieu-ngay.tsx): đích của R3 và của trang Tổng kết. */
export const KHOI_NGUYEN_LIEU = "nguyen-lieu";
// Khối chứa con số căn cứ của từng luật đề xuất (TQ-12) — một chỗ cho cả liên kết đề xuất lẫn làm nổi khối.
export const khoiCuaLuat: Record<MaLuat, string> = {
  R1: "ky-doanh-thu", R2: "ky-kenh", R3: KHOI_NGUYEN_LIEU, R4: "ky-nguoi-lam", R5: "ky-nguoi-lam", R6: "ky-doi-soat",
};
// T-408: mục nào đang có cờ backend — mục căn cứ của mỗi đề xuất, mục đối soát khi còn ngày chưa đối soát. Chỉ đọc danh sách
// backend trả; FE không đặt ngưỡng.
export function khoiCanChuY(data: TongKetKyData): Set<string> {
  const ra = new Set(data.proposals.map((d) => khoiCuaLuat[d.rule_code]));
  if (data.unreconciled_dates.length > 0) ra.add("ky-doi-soat");
  return ra;
}

const so = new Intl.NumberFormat("vi-VN");
/** Số đếm có dấu chấm hàng nghìn. */
export function dinhDangSo(n: number) { return so.format(n); }
export function dinhDangTien(vnd: number) { return `${so.format(vnd)} đ`; }
export function ngayBanKy(ngay: string) { return ngay.split("-").reverse().join("/"); }
// T-407: mỗi ngày bán trong kỳ dẫn sang sổ một ngày; ngày đi nguyên chuỗi backend trả.
export function duongSoNgay(ngay: string) { return `/chu-quan/tong-ket?ngay=${ngay}`; }

export const tenKenh: Record<MaKenh, string> = {
  table_session: "Tại bàn (quét QR và nhân viên đặt hộ)",
  delivery: "Web giao hàng",
  pickup: "Web đến lấy",
  phone_preorder: "Đặt trước qua điện thoại",
};

/** Chuỗi thập phân backend ("2.5") chỉ đổi dấu chấm sang dấu phẩy, không đổi thành số. */
export function soThapPhan(chuoi: string) { return chuoi.replace(".", ","); }

/** Một mục của thẻ kỳ: một vùng có id riêng (neo của đề xuất) và tên riêng. `an` là tên chỉ cho trình đọc màn hình. */
export function MucKy({ id, ten, an = false, canChuY = false, children }: { id: string; ten: string; an?: boolean; canChuY?: boolean; children: ReactNode }) {
  const tieuDe = useId();
  return <section id={id} aria-labelledby={tieuDe} data-can-chu-y={canChuY || undefined} className="min-w-0 scroll-mt-4 p-3">
    <div className={an && !canChuY ? undefined : "flex flex-wrap items-center gap-2 pb-1"}><h3 id={tieuDe} className={an ? "sr-only" : "text-base font-semibold"}>{ten}</h3>
      {canChuY && <NhanKhoi kieu="danger">Cần chú ý</NhanKhoi>}</div>
    {children}
  </section>;
}
export const dsKy = "divide-y";

export function BaSo({ ten, so: giaTri, phu }: { ten: string; so: ReactNode; phu?: ReactNode }) {
  return <li className="flex min-w-0 flex-col p-3"><span className="text-sm text-muted-foreground">{ten}</span>
    <strong className="text-base font-bold tabular-nums [overflow-wrap:anywhere]">{giaTri}</strong>
    {phu && <span className="text-sm text-muted-foreground">{phu}</span>}</li>;
}

/** Suất hay món lẻ theo cờ backend trả; thứ tự trong mỗi nhóm giữ của backend, nhóm rỗng thì bỏ. */
export function nhomBan({ items, combos }: TongKetKyData["current"]["best_sellers"]) {
  const mon = (suat: boolean) => items.filter((m) => m.is_portion === suat).map((m) => ({ ma: m.menu_item_id, ten: m.name, so: m.quantity }));
  return [
    { ten: "Suất", ds: mon(true) }, { ten: "Món lẻ", ds: mon(false) },
    { ten: "Combo", ds: combos.map((m) => ({ ma: m.menu_combo_id, ten: m.name, so: m.quantity })) },
  ].filter((n) => n.ds.length > 0);
}

/** tinhToi: giờ đọc backend khi kỳ còn gồm hôm nay và quán đang bán; null ⇒ không ghi. */
export function KhoiDoanhThuKy({ data, tinhToi = null }: { data: TongKetKyData; tinhToi?: string | null }) {
  const nay = data.current;
  const truoc = data.previous;
  const truocTheoKenh = new Map(truoc.by_channel.map((k) => [k.group_code, k.total_vnd]));
  const co = khoiCanChuY(data);
  const chua = data.unreconciled_dates;
  const coSoSanh = phanTramDoi(nay.revenue.total_vnd, truoc.revenue.total_vnd) !== null;
  const banChay = nhomBan(nay.best_sellers);
  return <>
    <MucKy id="ky-doanh-thu" ten="Tiền bán trong kỳ" an canChuY={co.has("ky-doanh-thu")}>
      <p className="text-3xl font-bold tabular-nums tracking-tight [overflow-wrap:anywhere]">{dinhDangTien(nay.revenue.total_vnd)}</p>
      <p className="text-sm text-muted-foreground">{coSoSanh
        ? `Tiền ${chuPhanTram(nay.revenue.total_vnd, truoc.revenue.total_vnd)} so với kỳ trước (${dinhDangTien(truoc.revenue.total_vnd)}).`
        : "Kỳ trước không có doanh thu để so."}{tinhToi && ` Hôm nay mới tính tới ${gioPhut(tinhToi)}.`}</p>
      <p className="text-sm text-muted-foreground">Tiền là số sau hoàn. Đơn là hoá đơn; một phiên bàn là một hoá đơn.</p>
      {chua.length > 0 && <a href="#ky-doi-soat" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">Doanh thu kỳ chưa chắc: {chua.length} ngày chưa đối soát.</a>}
    </MucKy>
    <ul aria-label="Đơn và ngày công trong kỳ" className="grid grid-cols-3 divide-x">
      <BaSo ten="Đơn" so={dinhDangSo(nay.order_count)} phu={`kỳ trước ${dinhDangSo(truoc.order_count)}`} />
      <BaSo ten="Ngày công" so={dinhDangSo(nay.work_days)} phu={`${nay.people} người`} />
      <BaSo ten="Tiền mỗi công" so={nay.revenue_per_work_day_vnd === null ? "Chưa tính được" : dinhDangTien(nay.revenue_per_work_day_vnd)} phu="tiền bán chia ngày công" />
    </ul>
    <MucKy id="ky-kenh" ten="Theo kênh bán" canChuY={co.has("ky-kenh")}>
      <ul aria-label="Theo kênh bán trong kỳ" className={dsKy}>{nay.by_channel.map((k) => {
        const kyTruoc = truocTheoKenh.get(k.group_code) ?? 0;
        const doi = phanTramDoi(k.total_vnd, kyTruoc) === null ? "không có tiền bán để so" : `${dinhDangTien(kyTruoc)}, ${chuPhanTram(k.total_vnd, kyTruoc)}`;
        return <DongSo key={k.group_code} ten={tenKenh[k.group_code]} phu={`Kỳ trước ${doi}`} so={<b className="whitespace-nowrap">{dinhDangTien(k.total_vnd)}</b>} />;
      })}</ul>
    </MucKy>
    {banChay.length === 0 && <MucKy id="ky-ban-chay" ten="Món bán chạy"><p className="text-sm text-muted-foreground">Chưa có món nào bán trong kỳ.</p></MucKy>}
    {banChay.map((n, i) => <MucKy key={n.ten} id={i === 0 ? "ky-ban-chay" : `ky-ban-chay-${i + 1}`} ten={`${n.ten} bán chạy`}>
      <ol aria-label={`${n.ten} bán chạy trong kỳ`} className={dsKy}>{n.ds.map((m) => <DongSo key={m.ma} ten={m.ten} so={<b>{dinhDangSo(m.so)}</b>} />)}</ol>
    </MucKy>)}
  </>;
}

/** Ngày chưa đối soát: mỗi ngày một lối tới sổ của đúng ngày ấy, ghi đủ năm (kỳ tuần có thể vắt qua năm mới). */
export function KhoiDoiSoatKy({ data }: { data: TongKetKyData }) {
  const ngay = data.unreconciled_dates;
  const ten = ngay.length === 0 ? "Đối soát" : `Chưa đối soát ${ngay.length} ngày${ngay.includes(data.period.to) ? `, tính cả ${ngayBanKy(data.period.to)}` : ""}`;
  return <MucKy id="ky-doi-soat" ten={ten} canChuY={ngay.length > 0}>
    {ngay.length === 0 ? <p className="text-sm">Đã đối soát mọi ngày trong kỳ.</p>
      : <ul aria-label="Ngày chưa đối soát" className="grid grid-cols-3 gap-2 sm:grid-cols-5">{ngay.map((d) => <li key={d}><Link href={duongSoNgay(d)}
        className="grid min-h-11 place-items-center rounded-lg border text-sm font-medium tabular-nums transition-colors hover:bg-muted">{ngayBanKy(d)}</Link></li>)}</ul>}
  </MucKy>;
}
