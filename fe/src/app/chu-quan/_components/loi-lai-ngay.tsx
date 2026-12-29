"use client";
// TQ3-23 A2–A4 (ADR-182 điểm 8–13): khối *Lời lãi trong ngày* — lãi hay lỗ bằng chữ, từng khoản kèm phần trăm trên tiền bán, khoản nào tạm
// tính hay còn thiếu thì nói. Không cộng, không tính phần trăm ở đây: mọi số là số `GET /sale-days/{sale_date}/profit` trả.

import Link from "next/link";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "cn";

import { BoChonLocCham } from "@/components/shared/bo-chon-loc-cham";
import { NganDay } from "@/components/shared/ngan-day";
import { Button } from "@/components/ui/button";

import { useNgayBan } from "./an-hien";
import { dinhDangTien as tien } from "./khoi-doanh-thu-ky";
import { chuNgay, loiDocHomNay, phaCuaNgay } from "./du-lieu-hom-nay";
import { cuoiThangTruoc, dongCua, soThang, useKhoanThang, useLoiLai, type DongLoiLai, type LoiLai } from "./du-lieu-loi-lai";
import { useTongQuan } from "./du-lieu-tong-quan";
import { DongSo, gioPhut, KhoiNgay, leTrong, LoiNguon, ngayDu, NhanKhoi, TheKhoi } from "./khoi-ngay";
import { MuaChuaGan } from "./tien-nguyen-lieu";

export const KHOI_LOI_LAI = "loi-lai";
type Ma = DongLoiLai["code"];
// Màu như v3: hai khoản lớn mang màu thương hiệu, khoản còn lại là độ đậm của màu chữ; tên và phần trăm luôn đi kèm ở danh sách.
const mau: Record<Ma, string> = { supplies: "bg-brand", wages: "bg-brand/60", monthly_expenses: "bg-foreground/70",
  other_expenses: "bg-foreground/40", holiday_bonuses: "bg-foreground/20" };
const chuThieu: Record<Ma, string> = { supplies: "giá hoặc lượng dùng của", wages: "giờ làm hoặc mức giờ của", monthly_expenses: "hoá đơn của",
  other_expenses: "số tiền của", holiday_bonuses: "số tiền của" };

function tenKhoan(x: LoiLai, ma: Ma): string {
  switch (ma) {
    case "supplies": return "Nguyên liệu dùng cả ngày";
    case "wages": return x.wages.length > 0 ? `Tiền công ${x.wages.length} người` : "Tiền công";
    case "monthly_expenses": return "Khoản trả theo tháng";
    case "other_expenses": return [...new Set(x.other_expenses.map((k) => k.category_name))].join(", ") || "Chi khác";
    case "holiday_bonuses": return "Tiền thưởng";
  }
}
// Quán mới chưa ghi giá thì thiếu tới vài chục thứ: bày ba tên và số còn lại, tên đủ ở ngăn của khoản ấy.
const tenGon = (ds: string[]) => ds.length <= 4 ? ds.join(", ") : `${ds.slice(0, 3).join(", ")} và ${ds.length - 3} tên khác`;
const phuKhoan = (d: DongLoiLai) => [d.amount_vnd === null ? "Chưa tính được" : tien(d.amount_vnd),
  d.status === "provisional" && "tạm tính", d.status === "missing" && "còn thiếu số"].filter(Boolean).join(", ");

function NganKhoanThang({ ngay, dong }: { ngay: string; dong: () => void }) {
  const truoc = cuoiThangTruoc(ngay);
  const [xem, setXem] = useState(ngay);
  const q = useKhoanThang(xem);
  const x = q.data, m = soThang(xem);
  const nhan = { billed: "đã ghi hoá đơn", previous_month: `tạm theo tháng ${soThang(cuoiThangTruoc(xem))}`, missing: "chưa có số" } as const;
  return <NganDay open onOpenChange={(o) => { if (!o) dong(); }} tieuDe="Khoản trả theo tháng" moTa="Chia đều cho từng ngày của tháng." className="sm:max-w-lg">
    <BoChonLocCham nhan="Chọn tháng" dangChon={xem} chon={setXem} cacMuc={[ngay, truoc].map((n) => ({ ma: n, ten: `Tháng ${soThang(n)}` }))} className="grid grid-cols-2 gap-1" />
    {!x && (q.isError ? <p role="alert">Chưa đọc được khoản trả theo tháng. {loiDocHomNay(q.error)}</p> : <p role="status">Đang đọc tháng {m}…</p>)}
    {x && q.isError && <p role="alert">Không đọc được bản mới. Đang hiện bản đọc trước.</p>}
    {x && (x.items.length === 0 ? <p>Chưa có mục chi nào trả theo tháng. Bật <b>Trả theo tháng</b> cho từng mục ở Khoản chi.</p> : <>
      <table className="w-full text-left tabular-nums"><caption className="sr-only">Khoản trả theo tháng {m}</caption>
        <thead className="text-sm text-muted-foreground"><tr><th scope="col" className="py-1 font-medium">Khoản</th><th scope="col" className="py-1 text-right font-medium">Mỗi ngày</th>
          <th scope="col" className="py-1 text-right font-medium">Cả tháng</th></tr></thead>
        <tbody>{x.items.map((k) => <tr key={k.expense_category_id} className="border-t align-top">
          <th scope="row" className="py-2 pr-2 font-medium [overflow-wrap:anywhere]">{k.name}<span className="block text-sm font-normal text-muted-foreground">{nhan[k.status]}</span></th>
          <td className="py-2 text-right">{k.day_vnd === null ? "–" : tien(k.day_vnd)}</td><td className="py-2 text-right">{k.month_vnd === null ? "–" : tien(k.month_vnd)}</td></tr>)}</tbody>
        <tfoot><tr className="border-t font-semibold"><th scope="row" className="py-2">Tổng</th><td className="py-2 text-right">{x.day_total_vnd === null ? "–" : tien(x.day_total_vnd)}</td>
          <td className="py-2 text-right">{x.month_total_vnd === null ? "–" : tien(x.month_total_vnd)}</td></tr></tfoot></table>
      {x.missing_count > 0 && <p className="text-sm">Tổng chưa gồm {x.missing_count} khoản chưa có số.</p>}
      <p className="text-sm text-muted-foreground">Tháng {m} có {x.days_in_month} ngày.{x.items.some((k) => k.status !== "billed") && ` Ghi hoá đơn tháng ${m} thì mọi ngày trong tháng tính lại theo số thật.`}</p>
    </>)}
    <Link href="/chu-quan/khoan-chi" className="inline-flex min-h-11 items-center underline underline-offset-4">Ghi hoá đơn ở Khoản chi</Link>
  </NganDay>;
}

function NganChiKhac({ x, dong }: { x: LoiLai; dong: () => void }) {
  const phu = (k: { total_vnd: number; paid_date: string; spread_days: number }) =>
    k.spread_days > 1 ? `phần ${chuNgay(x)} của ${tien(k.total_vnd)}, trả ngày ${ngayDu(k.paid_date)}, chia ${k.spread_days} ngày` : undefined;
  return <NganDay open onOpenChange={(o) => { if (!o) dong(); }} tieuDe="Chi khác và tiền thưởng" moTa={`Từng khoản trừ vào lãi ${chuNgay(x)}.`} className="sm:max-w-lg">
    <ul aria-label="Chi khác và tiền thưởng" className="divide-y">
      {x.other_expenses.map((k) => <DongSo key={`c${k.expense_id}`} ten={k.item_name ? `${k.category_name}: ${k.item_name}` : k.category_name} phu={phu(k)} so={tien(k.amount_vnd)} />)}
      {x.holiday_bonuses.map((k) => <DongSo key={`t${k.holiday_bonus_id}`} ten={`Thưởng ${k.worker_name}`} phu={phu(k)} so={tien(k.amount_vnd)} />)}
    </ul>
    <Link href="/chu-quan/khoan-chi" className="inline-flex min-h-11 items-center underline underline-offset-4">Mở Khoản chi</Link>
  </NganDay>;
}

/** Có bán mà không ai được tick công: backend trả tiền công còn thiếu mà không nêu tên ai (ADR-182 điểm 9). */
export const chuaTickCong = (x: LoiLai) => x.wages.length === 0 && dongCua(x, "wages")?.status === "missing";

export function NhanLoiLai({ x }: { x: LoiLai }) {
  return x.status === "missing" ? <NhanKhoi kieu="danger">Còn thiếu số</NhanKhoi>
    : <NhanKhoi kieu={x.status === "final" ? "ok" : "info"}>{x.status === "final" ? "Đủ số" : "Tạm tính"}</NhanKhoi>;
}

type Ngan = "monthly_expenses" | "khac";
/** Hai khoản đã có chỗ xem và làm ở khối khác thì dẫn tới đó, không mở ngăn bày lại (HNG-06). */
const LOI_XEM: Partial<Record<Ma, string>> = { supplies: "#nl-tien", wages: "#ng-cong" };
export function LoiLaiNgay() {
  const tongQuan = useTongQuan(), ngay = useNgayBan();
  const q = useLoiLai(ngay);
  const [ngan, setNgan] = useState<Ngan | null>(null);
  const x = q.data;
  const dong = () => setNgan(null);
  return <KhoiNgay id={KHOI_LOI_LAI} ma="LoiLaiNgay" ten="Lời lãi trong ngày" nhan={x && <NhanLoiLai x={x} />}>
    <div className="space-y-3">
      {!x && !q.isError && (ngay || !tongQuan.isError) && <p role="status" className={leTrong}>Đang đọc lời lãi…</p>}
      {!ngay && tongQuan.isError && <LoiNguon>Chưa đọc được ngày bán, nên chưa biết lời lãi.</LoiNguon>}
      {q.isError && <LoiNguon>{x ? "Không đọc được bản mới. Đang hiện bản đọc trước." : "Chưa đọc được lời lãi."} {loiDocHomNay(q.error)}</LoiNguon>}
      {x && <The x={x} mo={setNgan} />}
    </div>
    {ngay && ngan === "monthly_expenses" && <NganKhoanThang ngay={ngay} dong={dong} />}
    {x && ngan === "khac" && <NganChiKhac x={x} dong={dong} />}
  </KhoiNgay>;
}

function The({ x, mo }: { x: LoiLai; mo: (n: Ngan) => void }) {
  const pha = phaCuaNgay(x), nay = chuNgay(x), lo = x.profit_vnd < 0;
  // Khoản thưởng hiếm khi có: không có khoản nào thì không bày dòng 0 đồng.
  const cac = x.lines.filter((d) => d.code !== "holiday_bonuses" || x.holiday_bonuses.length > 0);
  const thieu = x.lines.filter((d) => d.status === "missing");
  const noiMo = (ma: Ma): Ngan | null => ma === "monthly_expenses" ? ma
    : x.other_expenses.length + x.holiday_bonuses.length > 0 ? "khac" : null;
  const cau = lo ? `Bán ${tien(x.revenue_vnd)}, chi ${tien(x.expense_total_vnd)}. Cần bán thêm ${tien(Math.abs(x.profit_vnd))} mới đủ tiền chi.`
    : pha === "cuoi" ? `Bán ${tien(x.revenue_vnd)}, chi ${tien(x.expense_total_vnd)}.`
      : `Đã bán ${tien(x.revenue_vnd)}, đủ bù ${tien(x.expense_total_vnd)} tiền chi của cả ngày.`;
  return <TheKhoi>
    <div className="space-y-2 p-3">
      <div><p className="text-sm text-muted-foreground">{lo ? (pha === "cuoi" ? `Lỗ ${nay}` : "Đang lỗ") : pha === "cuoi" ? `Lãi ${nay}` : `Lãi tới ${gioPhut(x.read_at)}`}</p>
        <p className={cn("text-3xl font-semibold tabular-nums", lo && "text-destructive")}>{tien(Math.abs(x.profit_vnd))}</p>
        <p className="text-sm text-muted-foreground">{cau}</p></div>
      <div aria-hidden="true" className="flex h-3 gap-px overflow-hidden rounded-full bg-muted">
        {cac.filter((d) => d.amount_vnd).map((d) => <span key={d.code} className={mau[d.code]} style={{ flex: `${d.amount_vnd} 1 0` }} />)}
        {x.profit_vnd > 0 && <span className="bg-success" style={{ flex: `${x.profit_vnd} 1 0` }} />}
      </div>
    </div>
    {thieu.length > 0 && <div role="note" className="p-3 text-sm"><b>{lo ? "Lỗ thật còn nhiều hơn số này" : "Lãi này đang cao hơn thật"}</b>, vì chưa trừ được:
      <ul className="list-disc pl-5">{thieu.map((d) => <li key={d.code}>{d.code === "wages" && chuaTickCong(x) ? "tiền công, vì chưa tick công cho ai" : `${chuThieu[d.code]} ${tenGon(d.missing_names)}`}</li>)}</ul></div>}
    <MuaChuaGan x={x} className="p-3 text-sm" />
    <ul aria-label="Mỗi khoản chiếm bao nhiêu phần trăm tiền bán" className="divide-y tabular-nums">
      {cac.map((d) => {
        const than = <Than mau={mau[d.code]} ten={tenKhoan(x, d.code)} phu={d.code === "wages" && chuaTickCong(x) ? "Chưa tick công cho ai" : phuKhoan(d)} pt={d.revenue_percent} />, n = noiMo(d.code), xem = LOI_XEM[d.code];
        return <li key={d.code}>{xem ? <a href={xem} className="flex min-h-14 items-center gap-3 px-3 py-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">{than}<span className="w-8 text-right text-sm font-semibold underline underline-offset-4">Xem</span></a> : n ? <Button type="button" variant="ghost" aria-haspopup="dialog" onClick={() => mo(n)}
          className="h-auto min-h-14 w-full justify-start gap-3 rounded-none px-3 py-2 text-left text-base font-normal whitespace-normal">{than}<span className="flex w-8 justify-end"><ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" /></span></Button>
          : <div className="flex min-h-14 items-center gap-3 px-3 py-2">{than}<span className="w-8" /></div>}</li>;
      })}
      {!lo && <li className="flex min-h-14 items-center gap-3 px-3 py-2"><Than mau="bg-success" ten="Lãi" phu={tien(x.profit_vnd)} pt={x.profit_percent} /><span className="w-8" /></li>}
    </ul>
    <p className="p-3 text-sm text-muted-foreground">{x.profit_percent === null ? "Chưa có tiền bán nên chưa tính phần trăm." : "Phần trăm tính trên tiền bán."}
      {dongCua(x, "supplies")?.status !== "final" && x.supplies.items.some((t) => t.used_source === "estimated") && " Nguyên liệu dự tính theo trung bình tối đa 7 ngày có ghi, tới khi ghi lượng đã dùng của ngày."}
      {dongCua(x, "wages")?.status === "provisional" && " Tiền công chưa điền thì lấy số máy gợi ý."}
      {dongCua(x, "monthly_expenses")?.status === "provisional" && ` Khoản tháng chưa có hoá đơn thì tạm theo tháng ${soThang(cuoiThangTruoc(x.sale_date))}.`}</p>
    {pha === "cuoi" && nay === "hôm nay" && <Link href="/chu-quan/khoan-chi" className="flex min-h-11 items-center justify-between px-3 py-2 font-semibold hover:bg-muted">Ghi lượng đã dùng hôm nay<ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" /></Link>}
  </TheKhoi>;
}

function Than({ mau, ten, phu, pt }: { mau: string; ten: string; phu: string; pt: number | null }) {
  return <><span aria-hidden="true" className={cn("size-3 shrink-0 rounded-xs", mau)} />
    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><span className="block font-medium">{ten}</span><span className="block text-sm text-muted-foreground">{phu}</span></span>
    <span className="shrink-0 text-right font-semibold">{pt === null ? "–" : `${pt}%`}</span></>;
}
