"use client";
// TQ3-14 (ADR-175): khối *Chuẩn bị ngày mai* — sáu dòng, mỗi dòng mở ngăn của nó. Ngày mai là `sale_date` cộng một. Mỗi dòng nói đúng nguồn
// của mình khi đang đọc hay đọc lỗi; số tiền, số trung bình là của backend. Không gợi ý tên ai đứng thay (shop-facts §8.12 lượt bốn điểm 2).

import Link from "next/link";
import { CalendarClock, ClipboardCheck, ShoppingCart, Soup, Target, Users } from "lucide-react";
import { useState, type ReactNode } from "react";

import { congNgay } from "@/components/shared/du-lieu-bao-nghi";
import { NganDay } from "@/components/shared/ngan-day";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { loaiBan, type LoaiBan } from "./doanh-thu-ngay";
import { phaTu, tenThu, tinSong, useBaoNghiSapToi, useNhipNgay, useTinGioDen, viecHomNay, type ViecNgay } from "./du-lieu-hom-nay";
import { useViec } from "./du-lieu-giao-viec";
import { useHoSoNhanVien } from "./du-lieu-nhan-vien";
import { useTongKetKy, type TongKetKyData } from "./du-lieu-tong-ket-ky";
import { useMonNgayMai, useToiThieuNgay, type useTongQuan } from "./du-lieu-tong-quan";
import { FormToiThieu } from "./form-toi-thieu";
import { dinhDangSo } from "./khoi-doanh-thu-ky";
import { DongMoNgan, DongSo, gioPhut, KhoiNgay, LoiNguon, ngayDu, NhanKhoi, TheKhoi } from "./khoi-ngay";
import { leChu } from "./khung-trang";
import { NganGio } from "./nhip-ngay";
import { chuTienMua, NganNguyenLieu, type LocNguyenLieu } from "./nguyen-lieu-ngay";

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

export type MaNganMai = "mua" | "nguoi" | "mon" | "gio" | "viec" | "toiThieu";
const bieuTuong: Record<MaNganMai, ReactNode> = {
  mua: <ShoppingCart className="size-5" />, nguoi: <Users className="size-5" />, mon: <Soup className="size-5" />,
  gio: <CalendarClock className="size-5" />, viec: <ClipboardCheck className="size-5" />, toiThieu: <Target className="size-5" />,
};

/** `tongQuan` do trang truyền: khối dựng cùng nhịp với trang nên các nguồn chung chỉ một lượt đọc.
 * `mo`: ngăn đang mở do trang giữ, vì đề xuất N1 cũng mở ngăn *Người làm ngày mai* (TQ3-15). */
export function ChuanBiNgayMai({ tongQuan, mo, doiMo }: { tongQuan: ReturnType<typeof useTongQuan>; mo: MaNganMai | null; doiMo: (ma: MaNganMai | null) => void }) {
  const ngay = tongQuan.data?.sale_date;
  const mai = ngay ? congNgay(ngay, 1) : undefined;
  const ky = useTongKetKy("day");
  const hoSo = useHoSoNhanVien();
  const baoNghi = useBaoNghiSapToi(ngay);
  const gioDen = useTinGioDen(mai);
  const mon = useMonNgayMai();
  const nhipNay = useNhipNgay(ngay);
  const nhip = useNhipNgay(mai);
  const viec = useViec();
  const toiThieu = useToiThieuNgay(mai);
  const [loc, setLoc] = useState<LocNguyenLieu>("mua");
  const dong = () => doiMo(null);

  const mua = ky.data?.purchase_total;
  const nguoi = hoSo.data?.staff_profiles;
  const nghi = baoNghi.data?.leave_notices.filter((b) => b.cancelled_at === null && b.leave_date === mai);
  const nghiTrongDs = nguoi && nghi && nguoi.filter((n) => nghi.some((b) => b.person_id === n.person_id));
  const viecMai = viec.data && mai ? [...viecHomNay(viec.data.assigned_tasks, mai)].sort((a, b) => Date.parse(a.due_at!) - Date.parse(b.due_at!)) : undefined;
  const dat = toiThieu.data?.daily_minimum;
  const tb = mon.data && tongLoai(mon.data);

  // Đúng ba thứ (A2): còn thứ cần mua, có người báo nghỉ, chưa đặt số tối thiểu. null là chưa biết; chưa biết thì không ghi *Đã xong*.
  const ba = [mua ? mua.item_count > 0 : null, nghiTrongDs ? nghiTrongDs.length > 0 : null, toiThieu.data ? dat === null : null];
  const con = ba.filter((x) => x === true).length;
  const duNguon = ba.every((x) => x !== null) && !ky.isError && !hoSo.isError && !baoNghi.isError && !toiThieu.isError;
  const nhan = con > 0 ? <NhanKhoi kieu="danger">{duNguon ? "Còn" : "Còn ít nhất"} {con} việc</NhanKhoi>
    : duNguon ? <NhanKhoi kieu="ok">Đã xong</NhanKhoi>
      : [ky, hoSo, baoNghi, toiThieu].some((q) => q.isError) ? <NhanKhoi kieu="info">Chưa đọc đủ</NhanKhoi> : null;

  const hang: Record<MaNganMai, { chinh: ReactNode; phu?: ReactNode }> = {
    mua: !mua ? chuaCo("thứ cần mua", ky)
      : { chinh: mua.item_count > 0 ? `Mua ${mua.item_count} thứ` : "Không phải mua thêm thứ nào", phu: noi(chuTienMua(mua), banCu(ky)) },
    nguoi: !nguoi || !nghiTrongDs ? chuaCo("người làm ngày mai", hoSo, baoNghi)
      : { chinh: `${nguoi.length - nghiTrongDs.length} trong ${nguoi.length} người đi làm`,
        phu: noi(nghiTrongDs.length > 0 ? `${nghiTrongDs.map((n) => n.display_name).join(", ")} báo nghỉ` : "Chưa ai báo nghỉ", banCu(hoSo, baoNghi)) },
    mon: !mon.data ? chuaCo("món nên chuẩn bị", mon)
      : { chinh: tb ? `Khoảng ${dinhDangSo(tb.banh)} bánh, ${dinhDangSo(tb.trung)} trứng, ${dinhDangSo(tb.gio)} giò` : "Món nên chuẩn bị",
        phu: noi(tb ? `Theo ${mon.data.days_counted} ${tenThu(mon.data.sale_date)} gần nhất có bán` : "Chưa có ngày để tính", banCu(mon)) },
    gio: !nhip.data ? chuaCo("giờ đông của ngày mai", nhip)
      : nhip.data.peak_from === null || nhip.data.peak_to === null ? { chinh: "Giờ đông, giờ vắng", phu: noi("Chưa có ngày để tính", banCu(nhip)) }
        : { chinh: `Thường đông nhất ${nhip.data.peak_from}–${nhip.data.peak_to}`, phu: noi(nhip.data.quiet_from !== null && `Vắng từ ${nhip.data.quiet_from}`, banCu(nhip)) },
    viec: !viecMai ? chuaCo("việc giao", viec)
      : { chinh: viecMai.length > 0 ? `${viecMai.length} việc đã giao` : "Chưa giao việc nào hạn ngày mai",
        phu: noi(viecMai.length > 0 && `Việc sớm nhất phải xong lúc ${gioPhut(viecMai[0].due_at!)}`, banCu(viec)) },
    toiThieu: !toiThieu.data ? chuaCo("số tối thiểu của ngày mai", toiThieu)
      : { chinh: "Số tối thiểu", phu: noi(dat ? `${dinhDangSo(dat.minimum_banh)} bánh và trứng, ${dat.minimum_workers} người` : "Chưa đặt cho ngày mai", banCu(toiThieu)) },
  };
  // Dòng chỉ mở được khi ngăn của nó có gì để bày.
  const moDuoc: Record<MaNganMai, boolean> = { mua: !!ky.data, nguoi: !!nguoi && !!nghiTrongDs, mon: !!mon.data, gio: !!ngay, viec: !!viecMai, toiThieu: !!toiThieu.data };
  const moTa = mai ? `${tenThu(mai)}, ${ngayDu(mai)}` : "";

  return <KhoiNgay id="chuan-bi-ngay-mai" ma="ChuanBiNgayMai" ten="Chuẩn bị ngày mai" nhan={ngay && nhan}>
    {!ngay ? (tongQuan.isError ? <LoiNguon>Chưa đọc được ngày bán, nên chưa biết ngày mai là ngày nào.</LoiNguon>
      : <p role="status" className={leChu}>Đang đọc ngày bán…</p>)
      : <TheKhoi>{(["mua", "nguoi", "mon", "gio", "viec", "toiThieu"] as const).map((ma) => <DongMoNgan key={ma} icon={bieuTuong[ma]} {...hang[ma]}
        disabled={!moDuoc[ma]} onClick={() => { if (ma === "mua") setLoc("mua"); doiMo(ma); }} />)}</TheKhoi>}
    {ky.data && mo === "mua" && <NganNguyenLieu supply={ky.data.supply} mua={ky.data.purchase_total} loc={loc} doiLoc={setLoc} dong={dong} />}
    {(!nguoi || !nghiTrongDs) && mo === "nguoi" && <NganDay open onOpenChange={dong} tieuDe="Người làm ngày mai" moTa={moTa}><p role="alert">{chuaCo("người làm ngày mai", hoSo, baoNghi).chinh}</p></NganDay>}
    {nguoi && nghiTrongDs && mo === "nguoi" && <NganDay open onOpenChange={dong} tieuDe="Người làm ngày mai" className="sm:max-w-lg"
      moTa={`${nguoi.length - nghiTrongDs.length} trong ${nguoi.length} người, ${moTa}`}>
      <ul aria-label="Người làm ngày mai" className="divide-y">{nguoi.map((n) => {
        const tin = tinSong(gioDen.data?.arrival_notices ?? []).get(n.person_id);
        return <DongSo key={n.person_id} ten={n.display_name} so={nghiTrongDs.includes(n) ? <NhanKhoi kieu="danger">Báo nghỉ</NhanKhoi>
          : tin ? `Hẹn ${gioPhut(tin.arrive_at)}` : gioDen.data ? "Chưa hẹn giờ" : "Chưa đọc được giờ hẹn"} />;
      })}</ul>
      {nghiTrongDs.length > 0 && <p className="text-sm text-muted-foreground">Ai đứng thay là chủ quán quyết.</p>}
      <Link href="#con-nguoi" onClick={dong} className="inline-flex min-h-11 items-center underline underline-offset-4">Gửi giờ đến ở khối Con người</Link>
    </NganDay>}
    {mon.data && mo === "mon" && <NganMon mon={mon.data} ky={ky.data} docLuc={tongQuan.data?.read_at} dong={dong} />}
    {ngay && mo === "gio" && <NganGio ngay={ngay} nay={nhipNay} moTab="mai" dong={dong} />}
    {viecMai && mo === "viec" && <NganViec viec={viecMai} moTa={moTa} dong={dong} />}
    {mai && toiThieu.data && mo === "toiThieu" && <NganDay open onOpenChange={dong} tieuDe="Số tối thiểu" moTa={`Ngày mai, ${moTa}`}>
      <FormToiThieu key={mai} ngay={mai} coSan={dat ?? {}} />
    </NganDay>}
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
