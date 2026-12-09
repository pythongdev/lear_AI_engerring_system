"use client";
// TQ-10: người làm và hiệu quả của tổng kết theo kỳ. Thứ tự người theo backend (person_id); không điểm, không hạng, không
// tô ai (ADR-149 điểm 5, shop-facts §8.6). Hiệu quả là số backend trả; null ⇒ chưa tính được.

import Link from "next/link";
import type { components } from "@/lib/api/schema";

import { dinhDangTien, duongSoNgay, khoiCanChuY, KhoiKy, ngayBanKy } from "./khoi-doanh-thu-ky";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@/components/ui/table";

type TongKet = components["schemas"]["OwnerPeriodSummary"];

// Chuỗi thập phân backend ("2.5") chỉ đổi dấu chấm sang dấu phẩy, không đổi thành số.
function soThapPhan(chuoi: string) { return chuoi.replace(".", ","); }

export function KhoiNguoiLamKy({ data }: { data: TongKet }) {
  const nay = data.current;
  return <div className="grid gap-4 md:grid-cols-2">
    <KhoiKy id="ky-nguoi-lam" ten="Người làm trong kỳ" canChuY={khoiCanChuY(data).has("ky-nguoi-lam")}>
      <p>{nay.people} người · {nay.work_days} ngày công</p>
      <p className="text-sm text-muted-foreground">Một người đi làm một ngày là 1 ngày công.</p>
      {nay.staff.length === 0 ? <p>Chưa có ai trong kỳ.</p> : <Table className="min-w-[36rem] [&_td]:px-2 [&_td]:py-1 [&_th]:px-2 [&_th]:py-1">
          <TableHeader><TableRow className="text-left">
            <TableHead scope="col">Người</TableHead><TableHead scope="col">Ngày công</TableHead><TableHead scope="col">Đơn ở quầy</TableHead>
            <TableHead scope="col">Lần giao</TableHead><TableHead scope="col">Lần huỷ</TableHead><TableHead scope="col">Lần hoàn</TableHead>
          </TableRow></TableHeader>
          <TableBody>{nay.staff.map((n) => <TableRow key={n.person_id}>
            <TableHead scope="row" className="text-left font-normal">{n.display_name}</TableHead>
            <TableCell>{n.work_days}</TableCell><TableCell>{n.counter_orders}</TableCell><TableCell>{n.deliveries}</TableCell>
            <TableCell>{n.cancellations}</TableCell><TableCell>{n.refunds}</TableCell>
          </TableRow>)}</TableBody>
        </Table>}
      <BangTungNgay data={data} />
    </KhoiKy>
    <KhoiKy id="ky-hieu-qua" ten="Hiệu quả công việc">
      <p>Doanh thu / ngày công: {nay.revenue_per_work_day_vnd === null ? "Chưa tính được" : dinhDangTien(nay.revenue_per_work_day_vnd)}</p>
      <p>Đơn / người: {nay.orders_per_person === null ? "Chưa tính được" : soThapPhan(nay.orders_per_person)}</p>
      <p className="text-sm text-muted-foreground">Cách tính đề xuất, chờ chủ quán chốt.</p>
    </KhoiKy>
  </div>;
}

// TQ-14 (ADR-149 Sửa đổi 2026-12-04): căn cứ của R4 · R5. Số là nguyên số backend (cùng nguồn với hai luật); cột *Đề xuất* chỉ
// đọc ngày trong `proposals`, FE không tự so số khai với số tối thiểu.
function BangTungNgay({ data }: { data: TongKet }) {
  if (data.staffing_days.length === 0) return null;
  const ngayCua = (ma: "R4" | "R5") => new Set(data.proposals.filter((p) => p.rule_code === ma).flatMap((p) => p.params.dates));
  const r4 = ngayCua("R4");
  const r5 = ngayCua("R5");
  return <Table className="caption-top min-w-[28rem] [&_td]:px-2 [&_td]:py-1 [&_th]:px-2 [&_th]:py-1">
    <TableCaption className="mt-1 text-left font-medium text-foreground">Số người từng ngày</TableCaption>
    <TableHeader><TableRow className="text-left">
      <TableHead scope="col">Ngày</TableHead><TableHead scope="col">Số tối thiểu</TableHead><TableHead scope="col">Số người POS khai</TableHead><TableHead scope="col">Đề xuất</TableHead>
    </TableRow></TableHeader>
    <TableBody>{data.staffing_days.map((d) => <TableRow key={d.sale_date}>
      <TableHead scope="row" className="text-left font-normal"><Link href={duongSoNgay(d.sale_date)} className="underline">{ngayBanKy(d.sale_date)}</Link></TableHead>
      <TableCell>{d.minimum_workers ?? "Chưa đặt"}</TableCell>
      <TableCell>{d.declared_workers ?? "Chưa khai"}</TableCell>
      <TableCell className={r4.has(d.sale_date) || r5.has(d.sale_date) ? "font-medium text-destructive" : undefined}>{[r4.has(d.sale_date) && "Khai ít hơn số tối thiểu", r5.has(d.sale_date) && "Chưa đặt số tối thiểu"].filter(Boolean).join(" · ")}</TableCell>
    </TableRow>)}</TableBody>
  </Table>;
}
