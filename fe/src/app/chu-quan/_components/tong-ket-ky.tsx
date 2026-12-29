"use client";
// TKY-16 (ADR-186 điểm 10, shop-facts §8.6 điểm 22): Quản lý hôm nay chỉ còn một dòng về tuần, chi tiết và tháng ở trang Tổng kết. Tiền và phần trăm
// đọc cùng cửa với khối *Nhìn chung* của trang ấy nên hai trang không nói hai số; cờ đọc `/owner-period-summary`. Không gập, nên cờ luôn thấy.

import Link from "next/link";
import { useId } from "react";

import { useNgayTrang } from "./an-hien";
import { phaTu } from "./du-lieu-hom-nay";
import { duongKy, soKyTruoc, useNhinChungKy, type NhinChungKy } from "./du-lieu-tong-ket-dai";
import { useTongKetKy } from "./du-lieu-tong-ket-ky";
import { dinhDangTien } from "./khoi-doanh-thu-ky";
import { gioPhut } from "./khoi-ngay";

const TUAN = duongKy("tuan", undefined), THANG = duongKy("thang", undefined);
const nut = "inline-flex min-h-11 items-center justify-center rounded-lg border px-3 text-sm font-semibold hover:bg-muted";
const co = "inline-flex min-h-11 items-center font-medium underline underline-offset-4";

function cauTien(d: NhinChungKy) {
  if (d.period.sale_days === 0) return "Tuần này chưa có hoá đơn nào.";
  const { ve } = soKyTruoc(d), dangBan = d.period.to === d.period.today && phaTu(d.read_at) === "dang";
  return `Tuần này ${dinhDangTien(d.current.revenue.total_vnd)}${ve ? `, ${ve}` : ""}.${dangBan ? ` Hôm nay mới tính tới ${gioPhut(d.read_at)}.` : ""}`;
}

export function TongKetKy() {
  const id = useId(), { ngay } = useNgayTrang(), tien = useNhinChungKy("week", ngay), q = useTongKetKy("week"), x = q.data;
  const chua = x?.unreconciled_dates.length ?? 0, dx = x?.proposals.length ?? 0;
  return <section id="ky" data-component="TongKetKy" aria-labelledby={id} className="min-w-0 scroll-mt-2 border-y bg-card p-3 text-card-foreground sm:rounded-xl sm:border-x">
    <h2 id={id} className="text-xl font-semibold">Tuần này, tháng này</h2>
    <p className="tabular-nums text-muted-foreground [overflow-wrap:anywhere]">{tien.data ? cauTien(tien.data) : tien.isError ? "Chưa đọc được tiền bán tuần này." : "Đang đọc tiền bán tuần này…"}</p>
    {!x && q.isError && <p data-co className="font-medium">Chưa đọc được đề xuất và ngày chưa đối soát của tuần.</p>}
    {(chua > 0 || dx > 0) && <div className="flex flex-wrap gap-x-4">
      {chua > 0 && <Link data-co href={`${TUAN}#kt-ket`} className={co}>{chua} ngày chưa đối soát</Link>}
      {dx > 0 && <Link data-co href={`${TUAN}#nhin-dx`} className={co}>{dx} đề xuất</Link>}
    </div>}
    <div className="mt-2 grid grid-cols-2 gap-2"><Link href={TUAN} className={nut}>Mở Tổng kết tuần</Link><Link href={THANG} className={nut}>Mở Tổng kết tháng</Link></div>
  </section>;
}
