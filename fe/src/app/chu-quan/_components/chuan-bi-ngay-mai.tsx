"use client";
// TQ3-14, HNG-07 (ADR-184): phần *Chuẩn bị ngày mai*, làm từ trên xuống ngay tại chỗ — năm dòng cần biết, báo nghỉ sắp tới, thời tiết, số tối thiểu, giờ
// đến. Ngày mai là `sale_date` cộng một. Mỗi dòng nói đúng nguồn của mình khi đang đọc hay đọc lỗi; số tiền, số trung bình là của backend. Chỉ *món*,
// *giờ đông*, *việc giao* còn mở ngăn vì có danh sách dài. Không gợi ý tên ai đứng thay (shop-facts §8.12 lượt bốn điểm 2).

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";

import { congNgay } from "@/components/shared/du-lieu-bao-nghi";
import { NganDay } from "@/components/shared/ngan-day";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { useNgayBan, useNgayTrang } from "./an-hien";
import { BaoNghiSapToi } from "./bao-nghi-sap-toi";
import { loaiBan, type LoaiBan } from "./doanh-thu-ngay";
import { nguoiDiLam, phaTu, tenThu, useBaoNghiSapToi, useNhipNgay, useTinGioDen, viecHomNay, type ViecNgay } from "./du-lieu-hom-nay";
import { useViec } from "./du-lieu-giao-viec";
import { useHoSoNhanVien } from "./du-lieu-nhan-vien";
import { useTongKetKy, type TongKetKyData } from "./du-lieu-tong-ket-ky";
import { useMonNgayMai, useToiThieuNgay, useTongQuan } from "./du-lieu-tong-quan";
import { FormToiThieu } from "./form-toi-thieu";
import { GioDenNgayMai } from "./gio-den";
import { useDeXuatNgay } from "./hieu-qua-ngay";
import { dinhDangSo } from "./khoi-doanh-thu-ky";
import { DongMoNgan, DongSo, gioPhut, KhoiNgay, leTrong, LoiNguon, ngayDu } from "./khoi-ngay";
import { NganGio } from "./nhip-ngay";
import { chuTienMua } from "./nguyen-lieu-ngay";
import { ThoiTietNgayMai } from "./thoi-tiet";
import { useViecNgayMai } from "./viec-ngay-mai";

type Mon = NonNullable<ReturnType<typeof useMonNgayMai>["data"]>;
type Nguon = { data?: unknown; isError: boolean };
/** Chữ thay cho một dòng khi chưa có số; có bản đọc trước mà đọc lại lỗi thì vẫn bày bản ấy và nói rõ. */
const chuaCo = (ten: string, ...q: Nguon[]) => q.some((x) => !x.data && x.isError) ? { chinh: `Chưa đọc được ${ten}` } : { chinh: `Đang đọc ${ten}…` };
const banCu = (...q: Nguon[]) => q.some((x) => x.data && x.isError) ? "đang hiện bản đọc trước" : null;
const noi = (...x: (string | null | false | undefined)[]) => x.filter(Boolean).join(", ") || undefined;

/** Số trung bình của bánh, trứng, giò: cộng số backend trả cho từng thành phần cùng loại; chưa có ngày để tính thì null. */
function tongLoai(m: Mon): Record<LoaiBan, number> | null {
  if (m.days_counted === 0) return null;
  const ra: Record<LoaiBan, number> = { banh: 0, trung: 0, gio: 0, khac: 0 };
  for (const c of m.components) ra[loaiBan(c.name)] += c.average_quantity ?? 0;
  return ra;
}

/** Tên phần: *Chuẩn bị thứ Bảy 26/12*; chưa biết ngày bán thì *Chuẩn bị ngày mai*. */
const tenPhan = (mai: string) => { const t = tenThu(mai), [, thang, ngay] = mai.split("-"); return `Chuẩn bị ${t[0].toLowerCase()}${t.slice(1)} ${ngay}/${thang}`; };
const Muc = ({ ten, children }: { ten: string; children: ReactNode }) => {
  const id = useId();
  return <section aria-labelledby={id} className="space-y-2 px-3 py-3"><h4 id={id} className="font-semibold">{ten}</h4>{children}</section>;
};
const Chu = ({ chinh, phu }: { chinh: ReactNode; phu?: ReactNode }) => <span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><span className="block font-semibold">{chinh}</span>
  {phu && <span className="block text-sm text-muted-foreground tabular-nums">{phu}</span>}</span>;

export function ChuanBiNgayMai() {
  const tongQuan = useTongQuan(), ngay = useNgayBan(), { laChuQuan } = useNgayTrang();
  const mai = ngay ? congNgay(ngay, 1) : undefined;
  const ky = useTongKetKy("day");
  const hoSo = useHoSoNhanVien();
  const baoNghi = useBaoNghiSapToi(ngay);
  const tinMai = useTinGioDen(mai), tinNay = useTinGioDen(ngay);
  const mon = useMonNgayMai();
  const nhipNay = useNhipNgay(ngay);
  const nhip = useNhipNgay(mai);
  const viec = useViec();
  const toiThieu = useToiThieuNgay(mai);
  const deXuat = useDeXuatNgay(!!ngay);
  const v = useViecNgayMai(ngay, laChuQuan);
  const [mo, setMo] = useState<"mon" | "gio" | "viec" | null>(null);
  const dong = () => setMo(null);

  const mua = ky.data?.purchase_total;
  const nguoi = hoSo.data?.staff_profiles;
  const nghiSong = baoNghi.data?.leave_notices.filter((b) => b.cancelled_at === null);
  const diLam = nguoi && nghiSong && mai ? nguoiDiLam(nguoi, nghiSong, mai) : undefined;
  const nghiMai = nguoi && diLam ? nguoi.filter((n) => !diLam.includes(n)) : [];
  const xepThay = deXuat.data?.proposals.find((x) => x.rule_code === "N1")?.params.people ?? [];
  const viecMai = viec.data && mai ? [...viecHomNay(viec.data.assigned_tasks, mai)].sort((a, b) => Date.parse(a.due_at!) - Date.parse(b.due_at!)) : undefined;
  const dat = toiThieu.data?.daily_minimum;
  const tb = mon.data && tongLoai(mon.data);
  const moTa = mai ? `${tenThu(mai)}, ${ngayDu(mai)}` : "";

  const cauMua = !mua ? chuaCo("thứ cần mua", ky)
    : { chinh: mua.item_count > 0 ? `Mua ${mua.item_count} thứ` : "Không phải mua thêm thứ nào", phu: noi(chuTienMua(mua), banCu(ky)) };
  const cauNguoi = !nguoi || !diLam ? chuaCo("người làm ngày mai", hoSo, baoNghi)
    : { chinh: `${diLam.length} trong ${nguoi.length} người đi làm`,
      phu: noi(nghiMai.length > 0 ? `${nghiMai.map((n) => n.display_name).join(", ")} báo nghỉ` : "Chưa ai báo nghỉ", banCu(hoSo, baoNghi)) };
  const cauMon = !mon.data ? chuaCo("món nên chuẩn bị", mon)
    : { chinh: tb ? `Khoảng ${dinhDangSo(tb.banh)} bánh, ${dinhDangSo(tb.trung)} trứng, ${dinhDangSo(tb.gio)} giò` : "Món nên chuẩn bị",
      phu: noi(tb ? `Theo ${mon.data.days_counted} ${tenThu(mon.data.sale_date)} gần nhất có bán` : "Chưa có ngày để tính", banCu(mon)) };
  const cauGio = !nhip.data ? chuaCo("giờ đông của ngày mai", nhip)
    : nhip.data.peak_from === null || nhip.data.peak_to === null ? { chinh: "Giờ đông, giờ vắng", phu: noi("Chưa có ngày để tính", banCu(nhip)) }
      : { chinh: `Thường đông nhất ${nhip.data.peak_from}–${nhip.data.peak_to}`, phu: noi(nhip.data.quiet_from !== null && `Vắng từ ${nhip.data.quiet_from}`, banCu(nhip)) };
  const cauViec = !viecMai ? chuaCo("việc giao", viec)
    : { chinh: viecMai.length > 0 ? `${viecMai.length} việc đã giao` : "Chưa giao việc nào hạn ngày mai",
      phu: noi(viecMai.length > 0 && `Việc sớm nhất phải xong lúc ${gioPhut(viecMai[0].due_at!)}`, banCu(viec)) };

  return <KhoiNgay id="cuoi-mai" ma="ChuanBiNgayMai" ten="Chuẩn bị ngày mai" tenPhan={mai && tenPhan(mai)} tom={ngay && v.chu}>
    {!ngay || !mai ? (tongQuan.isError ? <LoiNguon>Chưa đọc được ngày bán, nên chưa biết ngày mai là ngày nào.</LoiNguon>
      : <p role="status" className={leTrong}>Đang đọc ngày bán…</p>)
      : <div className="divide-y">
        {v.chu && <p data-con-viec className="px-3 pb-2 text-sm text-muted-foreground">{v.chu}{v.chu.endsWith(".") ? "" : "."}</p>}
        <ul aria-label="Cần biết cho ngày mai" className="divide-y">
          <li><a href="#nl-gap" className="flex min-h-14 items-center gap-3 px-3 py-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">
            <Chu {...cauMua} /><span className="text-sm font-semibold underline underline-offset-4">Xem</span></a></li>
          <li className="space-y-2 px-3 py-2"><Chu {...cauNguoi} />
            {xepThay.length > 0 && <p className="font-medium">Xếp người thay {xepThay.map((n) => n.display_name).join(", ")}. Ai đứng thay là chủ quán quyết.</p>}
            {nghiSong && nghiSong.length > 0 && <BaoNghiSapToi mai={mai} ds={nghiSong} />}</li>
          <li><DongMoNgan {...cauMon} disabled={!mon.data} onClick={() => setMo("mon")} /></li>
          <li><DongMoNgan {...cauGio} onClick={() => setMo("gio")} /></li>
          <li><DongMoNgan {...cauViec} disabled={!viecMai} onClick={() => setMo("viec")} /></li>
        </ul>
        <div className="px-3 py-3"><ThoiTietNgayMai key={mai} ngayBan={ngay} /></div>
        <Muc ten="Số tối thiểu ngày mai">
          {toiThieu.isError && <p role="alert" className="text-sm">{toiThieu.data ? "Chưa đọc lại được số tối thiểu, đang hiện bản đọc trước." : "Chưa đọc được số tối thiểu của ngày mai."}</p>}
          {toiThieu.data ? <FormToiThieu key={mai} ngay={mai} coSan={dat ?? {}} ten="Số tối thiểu ngày mai" /> : !toiThieu.isError && <p role="status" className="text-sm text-muted-foreground">Đang đọc số tối thiểu…</p>}
        </Muc>
        <Muc ten="Giờ đến ngày mai">
          {!diLam ? <p className="text-sm">{chuaCo("người làm ngày mai", hoSo, baoNghi).chinh}</p>
            : diLam.length === 0 ? <p>Không có ai đi làm ngày mai.</p> : <GioDenNgayMai key={mai} ngayBan={ngay} nguoi={diLam} tin={tinMai} nay={tinNay} />}
        </Muc>
      </div>}
    {mon.data && mo === "mon" && <NganMon mon={mon.data} ky={ky.data} docLuc={tongQuan.data?.read_at} dong={dong} />}
    {ngay && mo === "gio" && <NganGio ngay={ngay} nay={nhipNay} moTab="mai" dong={dong} />}
    {viecMai && mo === "viec" && <NganViec viec={viecMai} moTa={moTa} dong={dong} />}
  </KhoiNgay>;
}

function NganViec({ viec, moTa, dong }: { viec: ViecNgay[]; moTa: string; dong: () => void }) {
  return <NganDay open onOpenChange={dong} tieuDe="Việc giao ngày mai" moTa={moTa} className="sm:max-w-lg">
    {viec.length === 0 ? <p>Chưa giao việc nào hạn ngày mai.</p>
      : <ul aria-label="Việc giao ngày mai" className="divide-y">{viec.map((v) => <DongSo key={v.assigned_task_id} ten={v.content}
        phu={noi(v.assignee_name, v.done && "đã xong")} so={`trước ${gioPhut(v.due_at!)}`} />)}</ul>}
    <Link href="/chu-quan/giao-viec" className="inline-flex min-h-11 items-center underline underline-offset-4">Mở Giao việc</Link>
  </NganDay>;
}

type HangMon = { ma: string; ten: string; nay: number | null; mai: number | null };
/** `nay` null là chưa đọc được tổng kết ngày; đọc được mà không có dòng thì hôm nay bán 0. */
function BangMon({ ten, cot, ds }: { ten: string; cot: string; ds: HangMon[] }) {
  return <Table aria-label={ten} className="tabular-nums [&_td]:px-2 [&_td]:whitespace-normal [&_th]:px-2 [&_th]:whitespace-normal">
    <TableHeader><TableRow><TableHead scope="col">{ten}</TableHead><TableHead scope="col">{cot}</TableHead><TableHead scope="col">Mai</TableHead></TableRow></TableHeader>
    <TableBody>{ds.map((h) => <TableRow key={h.ma}><TableHead scope="row" className="py-2 font-normal">{h.ten}</TableHead>
      <TableCell>{h.nay === null ? "Chưa đọc được" : dinhDangSo(h.nay)}</TableCell>
      <TableCell className="font-semibold">{h.mai === null ? "Chưa có ngày để tính" : dinhDangSo(h.mai)}</TableCell></TableRow>)}</TableBody>
  </Table>;
}
function NganMon({ mon, ky, docLuc, dong }: { mon: Mon; ky: TongKetKyData | undefined; docLuc: string | undefined; dong: () => void }) {
  const cot = docLuc && phaTu(docLuc) !== "cuoi" ? `Tới ${gioPhut(docLuc)}` : "Hôm nay";
  const nay = ky?.current;
  const dem = <T,>(ds: T[] | undefined, dung: (x: T) => boolean, so: (x: T) => number) => { if (!ds) return null; const x = ds.find(dung); return x ? so(x) : 0; };
  const bep = mon.components.map((c) => ({ ma: `c${c.menu_component_id}`, ten: c.name, mai: c.average_quantity,
    nay: dem(nay?.sold_components, (x) => x.menu_component_id === c.menu_component_id, (x) => x.quantity) }));
  const khach = [
    ...mon.items.map((m) => ({ ma: `m${m.menu_item_id}`, ten: m.name, mai: m.average_quantity, nay: dem(nay?.best_sellers.items, (x) => x.menu_item_id === m.menu_item_id, (x) => x.quantity) })),
    ...mon.combos.map((m) => ({ ma: `b${m.menu_combo_id}`, ten: m.name, mai: m.average_quantity, nay: dem(nay?.best_sellers.combos, (x) => x.menu_combo_id === m.menu_combo_id, (x) => x.quantity) })),
  ];
  return <NganDay open onOpenChange={dong} tieuDe="Món nên chuẩn bị" moTa={`Ngày mai, ${tenThu(mon.sale_date)}, ${ngayDu(mon.sale_date)}`} className="sm:max-w-lg">
    <p className="text-sm">{mon.days_counted > 0 ? `Trung bình ${mon.days_counted} ngày có bán trong ${mon.sample_dates.length} ${tenThu(mon.sale_date)} gần nhất. ` : ""}Gợi ý, chủ quán quyết.</p>
    {bep.length + khach.length === 0 && <p>Chưa có món nào đang bán.</p>}
    {bep.length > 0 && <BangMon ten="Bếp làm" cot={cot} ds={bep} />}
    {khach.length > 0 && <BangMon ten="Khách gọi" cot={cot} ds={khach} />}
  </NganDay>;
}
