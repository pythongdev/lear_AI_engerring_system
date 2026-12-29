"use client";
// TQ-10, TQ-14, dời sang khối *Con người* của Tổng kết ở TKY-16: phần *Số người từng ngày*, căn cứ của R4 · R5, và ba số của cả quán. Không tên ai (ADR-187
// điểm 8): số máy đếm của từng người theo tuần, tháng ở hồ sơ trên trang Nhân viên. Nguồn chỉ tính kỳ đang chạy nên kỳ cũ và năm không có phần này.

import Link from "next/link";

import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@/components/ui/table";

import { PhanGap } from "./an-hien";
import { thuNgay, type DauKy } from "./du-lieu-tong-ket-dai";
import { loiTongKetKy, useTongKetKy, type TongKetKyData } from "./du-lieu-tong-ket-ky";
import { dinhDangSo, dinhDangTien, duongSoNgay, soThapPhan } from "./khoi-doanh-thu-ky";
import { kyDangChay } from "./khoi-de-xuat-ky";
import { DongSo } from "./khoi-ngay";

/** Đếm ngày R4, R5 nêu; không tự so số khai với số tối thiểu. */
function tom(x: TongKetKyData) {
  const dem = (ma: "R4" | "R5") => x.proposals.find((p) => p.rule_code === ma)?.params.dates.length ?? 0, it = dem("R4"), chua = dem("R5");
  return [it > 0 && `${it} ngày khai ít hơn số tối thiểu`, chua > 0 && `${chua} ngày chưa đặt số tối thiểu`].filter(Boolean).join(", ") || "Không ngày nào khai ít hơn số tối thiểu";
}

export function SoNguoiTungNgay({ ky }: { ky: DauKy }) {
  const chay = kyDangChay(ky), q = useTongKetKy(ky.code === "month" ? "month" : "week", chay), x = q.data, n = x?.current;
  if (!chay) return null;
  return <PhanGap id="nk-ngay" ma="SoNguoiTungNgay" ten="Số người từng ngày" tom={x ? tom(x) : q.isError ? "Chưa đọc được số người từng ngày" : "Đang đọc số người từng ngày…"}><div className="space-y-2 px-3 pb-3 tabular-nums">
    <KhoiTrangThaiDoc dangTaiLanDau={q.isPending} chuTai="Đang đọc số người từng ngày…" loi={q.isError ? `${x ? "Không đọc được bản mới. Đang hiện bản đọc trước." : "Chưa đọc được số người từng ngày."} ${loiTongKetKy(q.error)}` : undefined}
      docLai={() => void q.refetch()} chuDocLai="Đọc lại" dangDocLai={q.isFetching} />
    {x && n && <>
      {x.staffing_days.length === 0 ? <p>Kỳ này chưa có ngày nào.</p> : <BangTungNgay data={x} />}
      <ul aria-label="Cả quán trong kỳ" className="divide-y border-t">
        <DongSo ten="Người đã đi làm" phu={`${dinhDangSo(n.work_days)} ngày công`} so={<b>{dinhDangSo(n.people)} người</b>} />
        <DongSo ten="Đơn mỗi người" so={<b>{n.orders_per_person === null ? "Chưa tính được" : soThapPhan(n.orders_per_person)}</b>} />
        <DongSo ten="Tiền mỗi ngày công" phu="Tiền bán chia ngày công" so={<b>{n.revenue_per_work_day_vnd === null ? "Chưa tính được" : dinhDangTien(n.revenue_per_work_day_vnd)}</b>} />
      </ul>
      <p className="text-sm text-muted-foreground">Số máy đếm của từng người ở hồ sơ. <Link href="/chu-quan/nhan-vien" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Mở Nhân viên</Link></p></>}
  </div></PhanGap>;
}

// TQ-14 (ADR-149 Sửa đổi 2026-12-04): số là nguyên số backend (cùng nguồn với hai luật); cột *Đề xuất* chỉ đọc ngày trong `proposals`,
// FE không tự so số khai với số tối thiểu.
function BangTungNgay({ data }: { data: TongKetKyData }) {
  const ngayCua = (ma: "R4" | "R5") => new Set(data.proposals.filter((p) => p.rule_code === ma).flatMap((p) => p.params.dates));
  const r4 = ngayCua("R4");
  const r5 = ngayCua("R5");
  return <Table className="caption-top text-sm [&_td]:whitespace-normal [&_th]:whitespace-normal [&_td]:px-2 [&_td]:py-1 [&_th]:px-2 [&_th]:py-1">
    <TableCaption className="sr-only">Số người từng ngày</TableCaption>
    <TableHeader><TableRow className="text-left">
      <TableHead scope="col">Ngày</TableHead><TableHead scope="col">Số tối thiểu</TableHead><TableHead scope="col">Số người quầy khai</TableHead><TableHead scope="col">Đề xuất</TableHead>
    </TableRow></TableHeader>
    <TableBody>{data.staffing_days.map((d) => <TableRow key={d.sale_date}>
      <TableHead scope="row" className="text-left font-normal"><Link href={duongSoNgay(d.sale_date)} className="inline-flex min-h-11 items-center underline">{thuNgay(d.sale_date)}</Link></TableHead>
      <TableCell>{d.minimum_workers ?? "Chưa đặt"}</TableCell>
      <TableCell>{d.declared_workers ?? "Chưa khai"}</TableCell>
      <TableCell className={r4.has(d.sale_date) || r5.has(d.sale_date) ? "font-medium text-destructive" : undefined}>{[r4.has(d.sale_date) && "Khai ít hơn số tối thiểu", r5.has(d.sale_date) && "Chưa đặt số tối thiểu"].filter(Boolean).join(" · ")}</TableCell>
    </TableRow>)}</TableBody>
  </Table>;
}
