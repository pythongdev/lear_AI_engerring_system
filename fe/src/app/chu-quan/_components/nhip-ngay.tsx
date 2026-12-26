"use client";
// QLN-15, bày lại ở TQ3-13 (ADR-175): phần *Đông nhất* của khối *Bán hàng* — đơn của chính ngày bán chồng lên mức thường cùng thứ, và ngăn bảng số hôm nay ·
// ngày mai. Số mỗi ô, *Đông nhất* và *Vắng từ* (của ngày thường lẫn của hôm nay) do backend tính theo ADR-165; ở đây chỉ bày, không tự tìm giờ
// đông. *Nhận ship* theo giờ nhận ship của quán (shop-facts §1, hằng `SHOP_DELIVERY_HOURS`).

import { useState } from "react";

import { BoChonLocCham } from "@/components/shared/bo-chon-loc-cham";
import { congNgay } from "@/components/shared/du-lieu-bao-nghi";
import { NganDay } from "@/components/shared/ngan-day";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SHOP_DELIVERY_HOURS } from "@/lib/seo";

import { useNgayBan } from "./an-hien";
import { chuNgay, hoaDau, loiDocHomNay, ngayCuaMoc, phaCuaNgay, thuCua, useNhipNgay, type NhipNgay } from "./du-lieu-hom-nay";
import { gioPhut, KhoiNgay, leTrong, LoiNguon, ngayDu, NhanKhoi, NutMoNgan, TheKhoi } from "./khoi-ngay";

type O = NhipNgay["slots"][number];
// Chuỗi thập phân backend ("26.0") chỉ đổi dấu chấm sang dấu phẩy.
const so = (chuoi: string) => chuoi.replace(".", ",");
const THU = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
const tenThuCua = (ngay: string) => THU[thuCua(ngay)];
/** Ô nửa giờ chứa một mốc, theo giờ Việt Nam: "07:42" → "07:30". */
const oCua = (moc: string) => { const [h, m] = gioPhut(moc).split(":"); return `${h}:${m < "30" ? "00" : "30"}`; };
const cuoiO = (start: string) => start.endsWith(":00") ? `${start.slice(0, 2)}:30` : `${String(Number(start.slice(0, 2)) + 1).padStart(2, "0")}:00`;
const nhanShip = (o: O) => o.start < SHOP_DELIVERY_HOURS.truoc || o.start >= SHOP_DELIVERY_HOURS.sau;

type Moc = { tu: string | null; den: string | null; vang: string | null };
const mocThuong = (d: NhipNgay): Moc => ({ tu: d.peak_from, den: d.peak_to, vang: d.quiet_from });
const mocHomNay = (d: NhipNgay): Moc => ({ tu: d.day_peak_from, den: d.day_peak_to, vang: d.day_quiet_from });
const laDong = (o: O, m: Moc) => m.tu !== null && m.den !== null && o.start >= m.tu && o.start < m.den;
const laVang = (o: O, m: Moc) => m.vang !== null && o.start >= m.vang;

const chuaCoMau = (d: NhipNgay) => `Chưa có đơn nào ở ${d.sample_dates.length} ${tenThuCua(d.sale_date)} gần nhất để so.`;

/** Giờ đông lên tiêu đề phần, giờ vắng ở tóm tắt; chưa có mốc nào thì giữ tên thường (HNG-05). */
function tenPhanGio(d: NhipNgay | undefined): { ten: string; tom: string } {
  const cuoi = d ? phaCuaNgay(d) === "cuoi" : false, m = d && (cuoi ? mocHomNay(d) : mocThuong(d));
  if (!d || !m || m.tu === null || m.den === null) return { ten: "Giờ có khách", tom: d && !cuoi ? "Chưa có ngày để so" : "Số đơn mỗi nửa giờ" };
  return { ten: `Đông nhất ${m.tu}–${m.den}`, tom: cuoi ? `Theo đơn thật ${chuNgay(d)}` : m.vang === null ? `Theo ${tenThuCua(d.sale_date)} thường ngày` : `${tenThuCua(d.sale_date)} thường vắng từ ${m.vang}` };
}
function CauGio({ d, cuoi }: { d: NhipNgay; cuoi: boolean }) {
  const m = cuoi ? mocHomNay(d) : mocThuong(d);
  const dau = cuoi ? `${hoaDau(chuNgay(d))} đông nhất` : `${tenThuCua(d.sale_date)} thường đông nhất`;
  return <>
    {m.tu !== null && m.den !== null ? <p><b>{dau} {m.tu}–{m.den}</b>{m.vang !== null && `, vắng từ ${m.vang}`}.</p>
      : cuoi && <p>{hoaDau(chuNgay(d))} chưa có đơn nào trong giờ bán.</p>}
    {d.days_counted === 0 && <p className="text-sm text-muted-foreground">{chuaCoMau(d)}</p>}
  </>;
}

/** Câu đọc của một ô: số đơn hôm nay và mức thường; ô đang chạy nói rõ mức thường là của cả nửa giờ. */
function cauO(o: O, dangChay: boolean, coMau: boolean): { nay: string; thuong: string } {
  return {
    nay: o.day_orders === null ? `${o.start}–${cuoiO(o.start)}: chưa tới giờ.` : `${o.start}–${dangChay ? "bây giờ" : cuoiO(o.start)}: ${o.day_orders} đơn.`,
    thuong: coMau && o.average_orders !== null ? `Thường ${so(o.average_orders)} đơn${dangChay ? " cho cả nửa giờ" : ""}.` : "Chưa có ngày thường để so.",
  };
}

function BieuDo({ d }: { d: NhipNgay }) {
  const pha = phaCuaNgay(d);
  const cuoi = pha === "cuoi";
  const oNay = pha === "dang" ? oCua(d.read_at) : null;
  const moc = cuoi ? mocHomNay(d) : mocThuong(d);
  const [chon, setChon] = useState<string | null>(null);
  const start = chon ?? oNay ?? moc.tu ?? d.slots[0]?.start;
  const oChon = d.slots.find((o) => o.start === start) ?? d.slots[0];
  const coMau = d.days_counted > 0;
  // Chiều cao cột chỉ là hình: so với cột cao nhất đang bày.
  const tb = (o: O) => o.average_orders === null ? 0 : Number(o.average_orders);
  const max = Math.max(1, ...d.slots.map((o) => Math.max(tb(o), o.day_orders ?? 0)));
  const cao = (n: number) => ({ height: `${Math.round(n * 100 / max)}%` });
  if (!oChon) return null;
  const doc = cauO(oChon, oChon.start === oNay, coMau);
  const luoi = "grid grid-cols-10 text-center text-sm tabular-nums";
  return <div className="space-y-2 p-3">
    <CauGio d={d} cuoi={cuoi} />
    <p role="status" className="min-h-12 rounded-lg bg-muted px-2 py-1 text-sm"><b className="text-base">{doc.nay}</b><br />{doc.thuong}</p>
    <div>
      <div role="group" aria-label="Số đơn mỗi nửa giờ, chạm một cột để xem số" className="grid grid-cols-10">{d.slots.map((o) => {
        const c = cauO(o, o.start === oNay, coMau);
        return <button key={o.start} type="button" aria-pressed={o.start === oChon.start} aria-label={`${c.nay} ${c.thuong}`} onClick={() => setChon(o.start)}
          className="relative h-32 rounded-t-lg border-b border-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-muted">
          <span aria-hidden="true" className="absolute inset-x-0 top-2 bottom-0">
            <span data-cot="thuong" style={cao(tb(o))} className="absolute bottom-0 left-1/2 w-6 -translate-x-1/2 rounded-t bg-foreground/20 dark:bg-foreground/30" />
            {o.day_orders !== null && <span data-cot="nay" style={cao(o.day_orders)} className="absolute bottom-0 left-1/2 w-3 -translate-x-1/2 rounded-t bg-brand" />}
          </span>
        </button>;
      })}</div>
      <div aria-hidden="true">
        <div className={`${luoi} mt-1 font-semibold`}>{d.slots.map((o) => <span key={o.start}>{o.day_orders ?? ""}</span>)}</div>
        <div className={`${luoi} text-muted-foreground`}>{d.slots.map((o) => <span key={o.start}>{o.start.endsWith(":00") ? `${Number(o.start.slice(0, 2))}h` : ""}</span>)}</div>
        <div className="mt-1 grid grid-cols-10 gap-1 text-center text-sm font-semibold">
          <Dai o={d.slots} trung={(o) => laDong(o, moc)} chu="Đông" className="bg-brand-soft text-brand-soft-foreground" />
          <Dai o={d.slots} trung={(o) => laVang(o, moc)} chu="Vắng" className="bg-muted text-muted-foreground" />
        </div>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1"><i className="inline-block h-3 w-2 rounded-sm bg-brand" />Đơn {chuNgay(d)}, số dưới cột</span>
          <span className="inline-flex items-center gap-1"><i className="inline-block size-3 rounded-sm bg-foreground/20 dark:bg-foreground/30" />{tenThuCua(d.sale_date)} thường ngày</span>
        </p>
      </div>
    </div>
  </div>;
}
/** Dải nối các ô liền nhau của một khoảng backend nêu. */
function Dai({ o, trung, chu, className }: { o: O[]; trung: (o: O) => boolean; chu: string; className: string }) {
  const dau = o.findIndex(trung);
  if (dau < 0) return null;
  const n = o.filter(trung).length;
  return <span style={{ gridColumn: `${dau + 1} / span ${n}`, gridRow: 1 }} className={`w-max min-w-full justify-self-center rounded whitespace-nowrap ${className}`}>{chu}</span>;
}

function BangSo({ d, homNay }: { d: NhipNgay; homNay: boolean }) {
  const cuoi = homNay && phaCuaNgay(d) === "cuoi";
  const moc = cuoi ? mocHomNay(d) : mocThuong(d);
  return <>
    <CauGio d={d} cuoi={cuoi} />
    <Table aria-label={homNay ? "Số đơn mỗi nửa giờ, hôm nay" : "Số đơn mỗi nửa giờ, ngày mai"} className="tabular-nums [&_td]:px-2 [&_th]:px-2">
      <TableHeader><TableRow><TableHead scope="col">Giờ</TableHead>{homNay && <TableHead scope="col">Hôm nay</TableHead>}<TableHead scope="col">Thường</TableHead></TableRow></TableHeader>
      <TableBody>{d.slots.map((o) => <TableRow key={o.start}>
        <TableHead scope="row" className="font-normal"><span className="flex flex-wrap items-center gap-1 py-1">{o.start}–{cuoiO(o.start)}
          {laDong(o, moc) && <NhanKhoi kieu="info">Đông</NhanKhoi>}{laVang(o, moc) && <NhanKhoi kieu="info">Vắng</NhanKhoi>}
          {nhanShip(o) && <NhanKhoi kieu="info">Nhận ship</NhanKhoi>}</span></TableHead>
        {homNay && <TableCell>{o.day_orders ?? "Chưa tới giờ"}</TableCell>}
        <TableCell>{o.average_orders === null ? "Chưa có" : so(o.average_orders)}</TableCell>
      </TableRow>)}</TableBody>
    </Table>
    <p className="text-sm text-muted-foreground">Giờ đông: giữ đủ các trạm, chưa cho ai đi giao. Giờ vắng: lúc cho một người đi giao và làm việc dọn dẹp.</p>
    <p className="text-sm text-muted-foreground">{d.days_counted > 0 && `Mức thường là trung bình ${d.days_counted} ngày có bán trong ${d.sample_dates.length} ${tenThuCua(d.sale_date)} gần nhất. `}Số đếm theo đơn khách gọi, không theo đầu người.</p>
  </>;
}

// `nay` là chính lượt đọc của khối: mở ngăn không đọc lại.
export function NganGio({ ngay, nay, dong, moTab = "nay" }: { ngay: string; nay: ReturnType<typeof useNhipNgay>; dong: () => void; moTab?: "nay" | "mai" }) {
  const [tab, setTab] = useState<"nay" | "mai">(moTab);
  const mai = congNgay(ngay, 1);
  // Ngày mai chỉ đọc khi mở tab ấy.
  const cuaMai = useNhipNgay(tab === "mai" ? mai : undefined);
  const q = tab === "nay" ? nay : cuaMai;
  return <NganDay open onOpenChange={(o) => { if (!o) dong(); }} tieuDe="Khách theo giờ" moTa="Số đơn mỗi nửa giờ." className="sm:max-w-lg">
    <BoChonLocCham nhan="Chọn ngày" className="grid grid-cols-2 gap-2" dangChon={tab} chon={(ma) => setTab(ma as "nay" | "mai")}
      cacMuc={[{ ma: "nay", ten: `Hôm nay, ${tenThuCua(ngay)}` }, { ma: "mai", ten: `Ngày mai, ${tenThuCua(mai)}` }]} />
    {q.isPending && <p role="status">Đang đọc nhịp ngày…</p>}
    {q.isError && <LoiNguon>{q.data ? "Chưa đọc lại được nhịp ngày. Đang hiện bản đọc trước." : "Chưa đọc được nhịp ngày."} {loiDocHomNay(q.error)}</LoiNguon>}
    {q.data && <BangSo d={q.data} homNay={tab === "nay"} />}
  </NganDay>;
}

export function GioCoKhach() {
  const ngay = useNgayBan();
  const q = useNhipNgay(ngay);
  const [mo, setMo] = useState(false);
  const d = q.data, phan = tenPhanGio(d);
  return <KhoiNgay id="ban-gio" ma="GioCoKhach" ten={phan.ten} tom={!d && q.isError ? "Chưa đọc được nhịp ngày" : phan.tom}>
    <div className="space-y-3">
      {ngay && q.isPending && <p role="status" className={leTrong}>Đang đọc nhịp ngày…</p>}
      {!ngay && <p className={`text-sm text-muted-foreground ${leTrong}`}>Chưa đọc được ngày bán.</p>}
      {q.isError && <LoiNguon>{d ? `Chưa đọc lại được nhịp ngày. Đang hiện bản lúc ${gioPhut(d.read_at)}, ngày ${ngayDu(d.sale_date)}.` : "Chưa đọc được nhịp ngày."} {loiDocHomNay(q.error)}</LoiNguon>}
      {d && <TheKhoi>
        <BieuDo d={d} />
        {/* Ngăn so hôm nay với ngày mai, nên sổ của ngày đã qua không mở nó. */}
        {ngay === ngayCuaMoc(d.read_at) && <NutMoNgan onClick={() => setMo(true)}>Bảng số từng nửa giờ</NutMoNgan>}
      </TheKhoi>}
    </div>
    {ngay && mo && <NganGio ngay={ngay} nay={q} dong={() => setMo(false)} />}
  </KhoiNgay>;
}
