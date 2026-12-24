"use client";
// TQ3-02 (ADR-175): tiền của ngày bán — *Doanh thu hôm nay* khi đang bán, *Tổng kết ngày* từ 11:00. Tổng, kênh và hôm qua đọc cùng một
// nguồn GET /owner-period-summary?period=day (tiền theo hoá đơn); *Tiền bán tạm tính* của GET /owner-overview đứng dòng riêng trong ngăn.
// Màn không cộng tiền; phần trăm đi qua phanTramDoi (ADR-149 điểm 3).

import Link from "next/link";
import { useState } from "react";

import { NganDay } from "@/components/shared/ngan-day";

import { loiTongKetKy, useTongKetKy, type TongKetKyData } from "./du-lieu-tong-ket-ky";
import { usePha, useTongQuan } from "./du-lieu-tong-quan";
import type { Pha } from "./du-lieu-hom-nay";
import { DongSo, KhoiNgay, LoiNguon, ngayDu, NhanKhoi, NutMoNgan, TheKhoi } from "./khoi-ngay";
import { cauDeXuat } from "./khoi-de-xuat-ky";
import { dinhDangTien, duongSoNgay, tenKenh } from "./khoi-doanh-thu-ky";
import { leChu } from "./khung-trang";
import { chuPhanTram, phanTramDoi } from "./phan-tram-doi";

function soHomQua(d: TongKetKyData, pha: Pha | null): string {
  const nay = d.current.revenue.total_vnd;
  const qua = d.previous.revenue.total_vnd;
  if (pha !== "cuoi") return `Hôm qua cả ngày bán ${dinhDangTien(qua)}.`;
  if (phanTramDoi(nay, qua) === null) return "Hôm qua không có doanh thu để so.";
  return `Tiền ${chuPhanTram(nay, qua)} so với hôm qua (${dinhDangTien(qua)}).`;
}

/** Kênh bán giảm nhiều so với hôm qua: luật R2 của backend, màn không đặt ngưỡng. Hôm qua là cả ngày bán nên ngoài ngăn chỉ nói từ 11:00. */
function KenhGiam({ d, pha }: { d: TongKetKyData; pha: Pha | null }) {
  const r2 = d.proposals.find((p) => p.rule_code === "R2");
  if (!r2) return null;
  const cau = cauDeXuat(r2, d);
  return <p className="text-sm">{pha === "cuoi" ? "So với hôm qua" : "So với cả ngày hôm qua"}, {cau.charAt(0).toLowerCase()}{cau.slice(1)}</p>;
}

function NhanTien({ d, pha }: { d: TongKetKyData; pha: Pha | null }) {
  if (pha === null) return null;
  if (pha !== "cuoi") return <NhanKhoi kieu="info">Tạm tính</NhanKhoi>;
  return d.unreconciled_dates.length === 0 ? <NhanKhoi kieu="ok">Đã đối soát</NhanKhoi> : <NhanKhoi kieu="info">Chưa đối soát</NhanKhoi>;
}

function BanNhieuNhat({ d }: { d: TongKetKyData }) {
  const ds = d.current.best_sellers.items.slice(0, 3);
  if (ds.length === 0) return d.current.best_sellers.combos.length === 0
    ? <p className="p-3 text-sm text-muted-foreground">Chưa có món nào bán trong ngày.</p> : null;
  // Bề dài thanh chỉ là hình: so với dòng nhiều nhất đang bày.
  const max = Math.max(1, ...ds.map((m) => m.quantity));
  return <ul aria-label="Bán nhiều nhất" className="divide-y px-3">{ds.map((m) => <DongSo key={m.menu_item_id} so={<b>{m.quantity}</b>}
    ten={<>{m.name}<span aria-hidden="true" className="mt-1 block h-1 rounded-full bg-brand" style={{ width: `${Math.round(m.quantity * 100 / max)}%` }} /></>} />)}</ul>;
}

const tieuDeNho = "pt-3 text-base font-semibold";
function NganDaBan({ d, dong }: { d: TongKetKyData; dong: () => void }) {
  const tongQuan = useTongQuan().data;
  const pha = usePha();
  const { items, combos } = d.current.best_sellers;
  return <NganDay open onOpenChange={(o) => { if (!o) dong(); }} tieuDe="Đã bán hôm nay" className="sm:max-w-lg"
    moTa={`${dinhDangTien(d.current.revenue.total_vnd)}, ${d.current.order_count} đơn, ngày ${ngayDu(d.period.to)}.`}>
    <h3 className={tieuDeNho}>Theo kênh bán</h3>
    <ul aria-label="Theo kênh bán" className="divide-y">{d.current.by_channel.map((k) => <DongSo key={k.group_code} ten={tenKenh[k.group_code]} so={dinhDangTien(k.total_vnd)} />)}</ul>
    <KenhGiam d={d} pha={pha} />
    <p className="text-sm text-muted-foreground">Đơn ở đây là hoá đơn: một phiên bàn là một hoá đơn, bàn đang ăn chưa thu tiền thì chưa có. Tiền là số sau hoàn.</p>
    {tongQuan ? <ul aria-label="Tiền tạm tính" className="divide-y border-t"><DongSo ten={tongQuan.provisional_sales.name}
      phu="Cộng các suất đã ra hết, chưa đối soát" so={dinhDangTien(tongQuan.provisional_sales.amount_vnd)} /></ul>
      : <p className="text-sm">Chưa đọc được tiền bán tạm tính.</p>}
    <h3 className={tieuDeNho}>Món</h3>
    {items.length === 0 ? <p className="text-sm text-muted-foreground">Chưa có món nào bán trong ngày.</p>
      : <ul aria-label="Món" className="divide-y">{items.map((m) => <DongSo key={m.menu_item_id} ten={m.name} so={m.quantity} />)}</ul>}
    {combos.length > 0 && <><h3 className={tieuDeNho}>Combo</h3>
      <ul aria-label="Combo" className="divide-y">{combos.map((m) => <DongSo key={m.menu_combo_id} ten={m.name} so={m.quantity} />)}</ul></>}
    <Link href={duongSoNgay(d.period.to)} className="inline-flex min-h-11 items-center underline underline-offset-4">Mở sổ ngày</Link>
  </NganDay>;
}

export function DoanhThuNgay() {
  const q = useTongKetKy("day");
  const pha = usePha();
  const [mo, setMo] = useState(false);
  const d = q.data;
  return <KhoiNgay id="tien-ngay" ma="DoanhThuNgay" ten={pha === "cuoi" ? "Tổng kết ngày" : "Doanh thu hôm nay"} nhan={d && <NhanTien d={d} pha={pha} />}>
    <div className="space-y-3">
      {q.isPending && <p role="status" className={leChu}>Đang đọc tiền bán của ngày…</p>}
      {q.isError && <LoiNguon>{d ? `Không đọc được bản mới. Đang hiện bản đọc trước của ngày ${ngayDu(d.period.to)}.`
        : "Chưa đọc được tiền bán của ngày."} {loiTongKetKy(q.error)}</LoiNguon>}
      {d && <TheKhoi>
        <div className="p-3">
          <p className="text-3xl font-bold tabular-nums tracking-tight [overflow-wrap:anywhere]">{dinhDangTien(d.current.revenue.total_vnd)}</p>
          <p className="text-sm text-muted-foreground">{d.current.order_count} đơn. {soHomQua(d, pha)}</p>
          {pha === "cuoi" && <KenhGiam d={d} pha={pha} />}
        </div>
        <BanNhieuNhat d={d} />
        <NutMoNgan onClick={() => setMo(true)}>Từng món và từng kênh bán</NutMoNgan>
      </TheKhoi>}
    </div>
    {d && mo && <NganDaBan d={d} dong={() => setMo(false)} />}
  </KhoiNgay>;
}
