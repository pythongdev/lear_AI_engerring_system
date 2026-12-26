"use client";
// TQ3-23 A1 (ADR-182 điểm 8, 12): tiền nguyên liệu của ngày — đã mua, dùng cả ngày, năm thứ tốn tiền nhất, và ngăn từng thứ hai tab.
// Tiền đã mua không vào lãi; lãi trừ theo lượng dùng.

import Link from "next/link";
import { useState } from "react";

import { BoChonLocCham } from "@/components/shared/bo-chon-loc-cham";
import { NganDay } from "@/components/shared/ngan-day";

import { chuNgay, hoaDau } from "./du-lieu-hom-nay";
import { dinhDangTien as tien } from "./khoi-doanh-thu-ky";
import { dongCua, useLoiLai, type LoiLai, type TienThu } from "./du-lieu-loi-lai";
import { DongSo, KhoiNgay, NutMoNgan, TheKhoi } from "./khoi-ngay";
import { luong } from "./khoi-nguyen-lieu-ky";

export type CachXemTien = "dung" | "mua";
const daMua = (x: LoiLai) => x.supplies.items.filter((t) => t.purchased_vnd > 0);
const coTien = (x: LoiLai) => x.supplies.items.filter((t) => t.cost_vnd !== null);
const muaNhieuTruoc = (a: TienThu, b: TienThu) => a.purchased_vnd === b.purchased_vnd ? 0 : a.purchased_vnd > b.purchased_vnd ? -1 : 1;
// Dòng nguyên liệu còn *tạm tính* vì khoản mua chưa ghi là thứ gì; chỉ gọi là dự tính khi có thứ lấy lượng trung bình.
const nhanDung = (x: LoiLai) => dongCua(x, "supplies")?.status === "missing" ? "chưa đủ số"
  : x.supplies.items.some((t) => t.used_source === "estimated") ? "dự tính" : "theo lượng đã ghi";
const vi = (ds: TienThu[]) => ds.map((t) => t.name).join(", ");

export function NganTienNguyenLieu({ x, dau, dong }: { x: LoiLai; dau: CachXemTien; dong: () => void }) {
  const [xem, setXem] = useState<CachXemTien>(dau);
  const dung = xem === "dung", d = dongCua(x, "supplies");
  // Backend xếp theo tiền dùng; tab đã mua xếp lại theo tiền mua để thứ mua nhiều tiền nhất đứng đầu.
  const ds = dung ? coTien(x) : daMua(x).sort(muaNhieuTruoc);
  const tong = dung ? d?.amount_vnd ?? null : x.supplies.purchased_total_vnd;
  const phan = dung ? d?.revenue_percent ?? null : x.supplies.purchased_revenue_percent;
  const thieuGia = x.supplies.items.filter((t) => t.missing === "price"), thieuLuong = x.supplies.items.filter((t) => t.missing === "usage");
  return <NganDay open onOpenChange={(o) => { if (!o) dong(); }} tieuDe="Tiền nguyên liệu" className="sm:max-w-lg" moTa="Mọi thứ có theo dõi lượng trong sổ nguyên liệu.">
    <BoChonLocCham nhan="Chọn cách xem tiền" dangChon={xem} chon={(ma) => setXem(ma as CachXemTien)}
      cacMuc={[{ ma: "dung", ten: "Dùng cả ngày" }, { ma: "mua", ten: `Đã mua ${chuNgay(x)}` }]} className="grid grid-cols-2 gap-1" />
    <p className="rounded-lg bg-muted px-3 py-2 text-sm"><b className="block text-base tabular-nums">{tong === null ? "Chưa tính được" : tien(tong)}</b>
      {phan === null ? "Chưa có tiền bán để so." : `Bằng ${phan}% tiền bán.`} {dung ? "Lượng dùng nhân giá mua gần nhất." : "Theo các khoản đã ghi ở Khoản chi, tính vào ngày hàng về. Tiền mua không trừ vào lãi; lãi trừ theo lượng dùng."}</p>
    {ds.length === 0 ? <p>{dung ? "Chưa thứ nào tính được tiền dùng." : x.supplies.unassigned_purchases.length > 0 ? "Chưa khoản mua nào ghi rõ là thứ gì." : `${hoaDau(chuNgay(x))} chưa ghi mua thứ nào.`}</p>
      : <table className="w-full text-left tabular-nums"><caption className="sr-only">{dung ? "Tiền dùng từng thứ" : "Tiền mua từng thứ"}</caption>
        <thead className="text-sm text-muted-foreground"><tr><th scope="col" className="py-1 font-medium">Nguyên liệu</th>
          <th scope="col" className="py-1 text-right font-medium">Tiền</th><th scope="col" className="w-20 py-1 text-right font-medium">Phần trăm</th></tr></thead>
        <tbody>{ds.map((t) => {
          const sl = dung ? t.used_quantity : t.purchased_quantity, pt = dung ? t.cost_percent : t.purchased_percent;
          return <tr key={t.supply_item_id} className="border-t align-top">
            <th scope="row" className="py-2 pr-2 font-medium [overflow-wrap:anywhere]">{t.name}
              <span className="block text-sm font-normal text-muted-foreground">{sl === null ? "chưa ghi lượng" : luong(sl, t.purchase_unit)}{dung && t.used_source === "estimated" && ", dự tính"}</span></th>
            <td className="py-2 text-right">{tien(dung ? t.cost_vnd! : t.purchased_vnd)}</td><td className="py-2 text-right">{pt === null ? "–" : `${pt}%`}</td>
          </tr>;
        })}</tbody></table>}
    {dung && thieuGia.length > 0 && <p className="text-sm">Chưa tính {vi(thieuGia)} vì chưa có giá mua.</p>}
    {dung && thieuLuong.length > 0 && <p className="text-sm">Chưa tính {vi(thieuLuong)} vì chưa ghi lượng dùng lần nào.</p>}
    {dung && ds.some((t) => t.used_source === "estimated") && <p className="text-sm text-muted-foreground">Dự tính là trung bình tối đa 7 ngày có ghi gần nhất, tới khi ghi lượng đã dùng của ngày.</p>}
    <MuaChuaGan x={x} className="rounded-lg border p-3 text-sm" />
    <Link href="/chu-quan/khoan-chi" className="inline-flex min-h-11 items-center underline underline-offset-4">Mở Khoản chi</Link>
  </NganDay>;
}

/** Khoản mua thuộc mục có theo dõi lượng mà chưa ghi là thứ nào: nói không trừ, vì sao và sửa ở đâu (T-570). */
export function MuaChuaGan({ x, className }: { x: LoiLai; className?: string }) {
  const ds = x.supplies.unassigned_purchases;
  if (ds.length === 0) return null;
  return <div role="note" aria-label="Khoản mua chưa ghi là thứ gì" className={className}>
    <b>Có khoản mua chưa ghi là thứ gì:</b>
    <ul className="list-disc pl-5 tabular-nums">{ds.map((k) => <li key={k.expense_id}>{k.category_name} {tien(k.amount_vnd)}</li>)}</ul>
    Khoản này không trừ vào lãi, vì nguyên liệu chỉ trừ theo lượng đã dùng; tiền đã mua cũng chưa gồm nó. Ở Khoản chi, sửa khoản và chọn thứ đã mua; mục chưa có thứ nào thì thêm thứ trước.
  </div>;
}

/** *Tiền nguyên liệu hôm nay*: phần cuối của khối *Nguyên liệu*. */
export function TienNguyenLieu({ ngay }: { ngay: string | undefined }) {
  const q = useLoiLai(ngay);
  const [mo, setMo] = useState(false);
  const x = q.data, d = x && dongCua(x, "supplies");
  return <KhoiNgay id="nl-tien" ma="TienNguyenLieu" ten={`Tiền nguyên liệu ${x ? chuNgay(x) : "hôm nay"}`}
    tom={!x ? (q.isError ? "Chưa đọc được tiền nguyên liệu" : "Đang đọc tiền nguyên liệu…") : d?.amount_vnd == null ? "Chưa tính được tiền dùng cả ngày" : `Dùng cả ngày ${tien(d.amount_vnd)}, ${nhanDung(x)}`}><TheKhoi>
    {!x && (q.isError ? <p role="alert" className="p-3 text-sm">Chưa đọc được tiền nguyên liệu.</p> : <p role="status" className="p-3 text-sm">Đang đọc tiền nguyên liệu…</p>)}
    {x && q.isError && <p role="alert" className="p-3 text-sm">Không đọc được bản mới. Đang hiện bản đọc trước.</p>}
    {x && d && (x.supplies.items.length === 0 ? x.supplies.unassigned_purchases.length === 0 && <p className="p-3 text-sm text-muted-foreground">{hoaDau(chuNgay(x))} chưa có thứ nào mua hay dùng.</p> : <>
      <dl className="grid grid-cols-2 divide-x">
        <div className="px-3 py-2"><dt className="text-sm text-muted-foreground">Đã mua {daMua(x).length} thứ</dt><dd className="text-xl font-semibold tabular-nums">{tien(x.supplies.purchased_total_vnd)}</dd></div>
        <div className="px-3 py-2"><dt className="text-sm text-muted-foreground">Dùng cả ngày, {nhanDung(x)}</dt>
          <dd className="text-xl font-semibold tabular-nums">{d.amount_vnd === null ? "Chưa tính được" : tien(d.amount_vnd)}</dd></div>
      </dl>
      {coTien(x).length > 0 && <ul aria-label="Thứ tốn tiền nhất trong ngày" className="divide-y px-3">{coTien(x).slice(0, 5).map((t) => <DongSo key={t.supply_item_id}
        ten={<>{t.name}<span aria-hidden="true" className="mt-1 block h-1.5 rounded-full bg-brand" style={{ width: `${t.cost_percent ?? 0}%` }} /></>}
        so={<>{tien(t.cost_vnd!)}{t.cost_percent !== null && <span className="block text-sm text-muted-foreground">{t.cost_percent}% tiền nguyên liệu</span>}</>} />)}</ul>}
      <NutMoNgan onClick={() => setMo(true)}>Tiền và phần trăm từng thứ</NutMoNgan>
    </>)}
    {x && <MuaChuaGan x={x} className="p-3 text-sm" />}
    {x && mo && <NganTienNguyenLieu x={x} dau="dung" dong={() => setMo(false)} />}
  </TheKhoi></KhoiNgay>;
}
