"use client";
// TQ3-02, chia lại ở HNG-05 (ADR-184): phần *Đã bán* của khối *Bán hàng*. Tổng, kênh và hôm qua đọc cùng một nguồn
// GET /owner-period-summary?period=day (tiền theo hoá đơn); tiến độ so số tối thiểu và *Tiền bán tạm tính* đọc GET /owner-overview, tiền tạm
// tính đứng dòng riêng trong ngăn. Màn không cộng tiền; phần trăm đi qua phanTramDoi (ADR-149 điểm 3).

import Link from "next/link";
import { useState } from "react";

import { NganDay } from "@/components/shared/ngan-day";

import { cotVanHanh } from "./cot-van-hanh";
import { loiTongKetKy, useTongKetKy, type TongKetKyData } from "./du-lieu-tong-ket-ky";
import { lyDoChuaCo, usePha, useTongQuan, type TongQuan } from "./du-lieu-tong-quan";
import type { Pha } from "./du-lieu-hom-nay";
import { FormToiThieu } from "./form-toi-thieu";
import { DongMoNgan, DongSo, gioPhut, KhoiNgay, leTrong, LoiNguon, ngayDu, NhanKhoi, NutMoNgan, TheKhoi } from "./khoi-ngay";
import { cauDeXuat } from "./khoi-de-xuat-ky";
import { dinhDangSo, dinhDangTien, duongSoNgay, nhomBan, tenKenh } from "./khoi-doanh-thu-ky";
import { chuPhanTram, phanTramDoi } from "./phan-tram-doi";

function soHomQua(d: TongKetKyData, pha: Pha | null): string {
  const nay = d.current.revenue.total_vnd;
  const qua = d.previous.revenue.total_vnd;
  if (pha !== "cuoi") return `Hôm qua cả ngày bán ${dinhDangTien(qua)}.`;
  if (phanTramDoi(nay, qua) === null) return "Hôm qua không có doanh thu để so.";
  return `Tiền ${chuPhanTram(nay, qua)} so với hôm qua (${dinhDangTien(qua)}).`;
}

/** Kênh bán giảm nhiều so với hôm qua: luật R2 của backend, màn không đặt ngưỡng. Hôm qua là cả ngày bán nên ngoài ngăn chỉ nói từ 11:00. */
export function cauKenhGiam(d: TongKetKyData, pha: Pha | null): string | null {
  const r2 = d.proposals.find((p) => p.rule_code === "R2");
  if (!r2) return null;
  const cau = cauDeXuat(r2, d);
  return `${pha === "cuoi" ? "So với hôm qua" : "So với cả ngày hôm qua"}, ${cau.charAt(0).toLowerCase()}${cau.slice(1)}`;
}
function KenhGiam({ d, pha }: { d: TongKetKyData; pha: Pha | null }) {
  const cau = cauKenhGiam(d, pha);
  return cau && <p className="text-sm">{cau}</p>;
}

function NhanTien({ d, pha }: { d: TongKetKyData; pha: Pha | null }) {
  if (pha === null) return null;
  if (pha !== "cuoi") return <NhanKhoi kieu="info">Tạm tính</NhanKhoi>;
  if (d.unreconciled_dates.length > 0) return <NhanKhoi kieu="info">Chưa đối soát</NhanKhoi>;
  // Ngày đóng không đếm két không bao giờ được gọi là đã đối soát (ADR-187 điểm 3).
  return d.uncounted_dates.length > 0 ? <NhanKhoi kieu="info">Không đếm két</NhanKhoi> : <NhanKhoi kieu="ok">Đã đối soát</NhanKhoi>;
}

export type LoaiBan = "banh" | "trung" | "gio" | "khac";
/** Loại của một thành phần đã bán, xếp bằng đúng `cotVanHanh`. Số đã bán không kèm nhân, nên bánh cuốn về cột *Khác* với tên của nó. */
export function loaiBan(component_name: string): LoaiBan {
  const { cot, dong } = cotVanHanh({ component_name, options: [] });
  if (cot === "Trứng") return "trung";
  if (cot !== "Khác") return "khac";
  return dong === "Bánh cuốn" ? "banh" : dong === "Giò" ? "gio" : "khac";
}
function BaO({ d }: { d: TongKetKyData }) {
  const dem: Record<LoaiBan, number> = { banh: 0, trung: 0, gio: 0, khac: 0 };
  for (const t of d.current.sold_components) dem[loaiBan(t.name)] += t.quantity;
  return <ul aria-label="Bánh, trứng, giò đã bán" className="grid grid-cols-3 divide-x">{([["Bánh cuốn", dem.banh], ["Trứng", dem.trung], ["Giò", dem.gio]] as const)
    .map(([ten, n]) => <li key={ten} className="flex flex-col p-3"><span className="text-sm text-muted-foreground">{ten}</span>
      <strong className="text-xl font-bold tabular-nums">{dinhDangSo(n)}</strong></li>)}</ul>;
}

function SuatNhieuNhat({ d }: { d: TongKetKyData }) {
  const { items, combos } = d.current.best_sellers;
  const ds = items.filter((m) => m.is_portion).slice(0, 3);
  if (ds.length === 0) return <p className="p-3 text-sm text-muted-foreground">{items.length + combos.length === 0 ? "Chưa có món nào bán trong ngày." : "Chưa có suất nào bán trong ngày."}</p>;
  // Bề dài thanh chỉ là hình: so với dòng nhiều nhất đang bày.
  const max = Math.max(1, ...ds.map((m) => m.quantity));
  return <ul aria-label="Suất bán nhiều nhất" className="divide-y px-3">{ds.map((m) => <DongSo key={m.menu_item_id} so={<b>{dinhDangSo(m.quantity)} suất</b>}
    ten={<>{m.name}<span aria-hidden="true" className="mt-1 block h-1 rounded-full bg-brand" style={{ width: `${Math.round(m.quantity * 100 / max)}%` }} /></>} />)}</ul>;
}

const tieuDeNho = "pt-3 text-base font-semibold";
function NganDaBan({ d, dong }: { d: TongKetKyData; dong: () => void }) {
  const tongQuan = useTongQuan().data;
  const pha = usePha();
  const nhom = nhomBan(d.current.best_sellers);
  const khac = d.current.sold_components.filter((t) => loaiBan(t.name) === "khac");
  return <NganDay open onOpenChange={(o) => { if (!o) dong(); }} tieuDe="Đã bán hôm nay" className="sm:max-w-lg"
    moTa={`${dinhDangTien(d.current.revenue.total_vnd)}, ${dinhDangSo(d.current.order_count)} đơn, ngày ${ngayDu(d.period.to)}.`}>
    {pha !== "cuoi" && <KenhGiam d={d} pha={pha} />}
    <p className="text-sm text-muted-foreground">Đơn ở đây là hoá đơn: một phiên bàn là một hoá đơn, bàn đang ăn chưa thu tiền thì chưa có. Tiền là số sau hoàn.</p>
    {tongQuan ? <ul aria-label="Tiền tạm tính" className="divide-y border-t"><DongSo ten={tongQuan.provisional_sales.name}
      phu="Cộng các suất đã ra hết, chưa đối soát" so={dinhDangTien(tongQuan.provisional_sales.amount_vnd)} /></ul>
      : <p className="text-sm">Chưa đọc được tiền bán tạm tính.</p>}
    {nhom.length === 0 && <p className="text-sm text-muted-foreground">Chưa có món nào bán trong ngày.</p>}
    {nhom.map((n) => <div key={n.ten}><h3 className={tieuDeNho}>{n.ten}</h3>
      <ul aria-label={n.ten} className="divide-y">{n.ds.map((m) => <DongSo key={m.ma} ten={m.ten} so={dinhDangSo(m.so)} />)}</ul></div>)}
    {khac.length > 0 && <div><h3 className={tieuDeNho}>Thành phần khác đã bán</h3>
      <ul aria-label="Thành phần khác đã bán" className="divide-y">{khac.map((t) => <DongSo key={t.menu_component_id} ten={t.name} so={dinhDangSo(t.quantity)} />)}</ul></div>}
    <Link href={duongSoNgay(d.period.to)} className="inline-flex min-h-11 items-center underline underline-offset-4">Mở sổ ngày</Link>
  </NganDay>;
}

/** Đã ra so với số tối thiểu của ngày; chạm để đặt số ấy cho hôm nay. */
function TienDo({ d }: { d: TongQuan }) {
  const [mo, setMo] = useState(false);
  const t = d.sales_progress;
  const co = t.status === "available";
  return <div>
    <DongMoNgan onClick={() => setMo(true)}
      chinh={co ? `Bánh và trứng đã ra: ${t.served_banh} / ${t.minimum_banh}` : t.name}
      phu={co ? "Số sau là số tối thiểu của ngày" : lyDoChuaCo[t.reason]}
      them={co && t.minimum_banh > 0 && <span role="img" aria-label={`Đã ra ${t.served_banh} trên ${t.minimum_banh} bánh và trứng`}
        className="mt-1 block h-2 overflow-hidden rounded-full bg-brand/20">
        <span className="block h-full rounded-full bg-brand" style={{ width: `${Math.min(100, Math.max(0, t.served_banh / t.minimum_banh * 100))}%` }} />
      </span>} />
    <NganDay open={mo} onOpenChange={setMo} tieuDe="Số tối thiểu" moTa={`Hôm nay, ${ngayDu(d.sale_date)}`}>
      <FormToiThieu key={d.sale_date} ngay={d.sale_date} coSan={{ minimum_banh: t.status === "available" ? t.minimum_banh : undefined, minimum_workers: d.shortages.workers.minimum_workers }} />
    </NganDay>
  </div>;
}

function TheoKenh({ d, pha }: { d: TongKetKyData; pha: Pha | null }) {
  return <div className="p-3">
    <h4 className="font-semibold">Theo kênh bán</h4>
    <ul aria-label="Theo kênh bán" className="divide-y">{d.current.by_channel.map((k) => <DongSo key={k.group_code} ten={tenKenh[k.group_code]} phu={`${dinhDangSo(k.order_count)} đơn`} so={dinhDangTien(k.total_vnd)} />)}</ul>
    {pha === "cuoi" && <KenhGiam d={d} pha={pha} />}
  </div>;
}

export function DoanhThuNgay() {
  const q = useTongKetKy("day");
  const tongQuan = useTongQuan(), t = tongQuan.data;
  const pha = usePha();
  const [mo, setMo] = useState(false);
  const d = q.data;
  const dong = d && `${dinhDangSo(d.current.order_count)} đơn. ${soHomQua(d, pha)}`;
  return <KhoiNgay id="ban-thu" ma="DoanhThuNgay" ten={d ? `Đã bán ${dinhDangTien(d.current.revenue.total_vnd)}` : "Đã bán hôm nay"} nhan={d && <NhanTien d={d} pha={pha} />}
    tom={dong ?? (q.isError ? "Chưa đọc được tiền bán của ngày" : "Đang đọc tiền bán của ngày…")}>
    <div className="space-y-3">
      {q.isPending && <p role="status" className={leTrong}>Đang đọc tiền bán của ngày…</p>}
      {q.isError && <LoiNguon>{d ? `Không đọc được bản mới. Đang hiện bản đọc trước của ngày ${ngayDu(d.period.to)}.`
        : "Chưa đọc được tiền bán của ngày."} {loiTongKetKy(q.error)}</LoiNguon>}
      {tongQuan.isError && <LoiNguon>{t ? `Không đọc được tiến độ mới. Đang hiện bản đọc lúc ${gioPhut(t.read_at)} của ngày bán ${ngayDu(t.sale_date)}.`
        : "Chưa đọc được tiến độ của ngày."}</LoiNguon>}
      <TheKhoi>
        {d && <p className="p-3 text-sm text-muted-foreground">{dong}</p>}
        {d && <BaO d={d} />}
        {t && <TienDo d={t} />}
        {d && <TheoKenh d={d} pha={pha} />}
        {d && <div><h4 className="px-3 pt-3 font-semibold">Suất bán nhiều nhất</h4><SuatNhieuNhat d={d} /></div>}
        {d && <NutMoNgan onClick={() => setMo(true)}>Từng món và tiền tạm tính</NutMoNgan>}
      </TheKhoi>
    </div>
    {d && mo && <NganDaBan d={d} dong={() => setMo(false)} />}
  </KhoiNgay>;
}
