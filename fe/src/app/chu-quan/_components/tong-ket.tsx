"use client";
// Trang Tổng kết của chủ quán (P4A-03, shop-facts §8.6). Ngày xem đi trên URL, mặc định là sale_date backend trả —
// không dựng từ đồng hồ máy; mọi số là số backend trả, không cộng trừ (ADR-086); món và người giữ thứ tự backend.
// T-407 (chủ repo 2026-12-07): không bày supply_reminders — đó là số của lúc này, không của ngày đang xem; thay bằng
// dòng dẫn sang khối Nguyên liệu ở Quản lý hôm nay, và có lối về trang ấy (T-555: trang Tổng quan cũ đã bỏ).

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

import { KhungAnHien, NutCaSauKhoi, type BoKhoi } from "./an-hien";
import { ChonLienDoan } from "./chon-lien-doan";
import { DaiSo } from "./dai-nam-so";
import { useDinhDau } from "./dinh-dau";
import { tenThu } from "./du-lieu-hom-nay";
import { CAC_KY, duongKy, kyTuUrl, laNgaySai, maKyDai, ngayGon, ngayKe, tenKyDai, useNhinChungKy, type MaKy, type MaKyDai } from "./du-lieu-tong-ket-dai";
import { useLoiLai } from "./du-lieu-loi-lai";
import { useTongQuan } from "./du-lieu-tong-quan";
import { KHOI_NGUYEN_LIEU } from "./khoi-doanh-thu-ky";
import { KhoiBaiHoc } from "./khoi-bai-hoc";
import { ngayDu } from "./khoi-ngay";
import { KhoiKhachKy, oSao, useKhachKy } from "./khoi-khach-ky";
import { KhoiConNguoiKy } from "./khoi-con-nguoi-ky";
import { KhoiSauGoc } from "./khoi-sau-goc";
import { KhoiTaiChinhKy } from "./khoi-tai-chinh-ky";
import { KhoiKeToanKy } from "./khoi-ke-toan-ky";
import { KhoiMoRong } from "./khoi-mo-rong";
import { KhoiMonThich } from "./khoi-mon-ky";
import { KhoiNhinChungKy, oNhinChung } from "./khoi-nhin-chung-ky";
import { KhoiNhipKy } from "./khoi-nhip-ky";
import { KhoiNguyenLieuDung } from "./khoi-nguyen-lieu-dung";
import { KhoiVanHanhKy, oCho, useVanHanhKy } from "./khoi-van-hanh-ky";
import { leChu, voTrang } from "./khung-trang";
import { DanNguyenLieu, KhoiChuyenNgay, KhoiLaiNgay, KhoiNguoiLam, KhoiTienBan, oBan, oLai, oNguoi, useSoNgay } from "./so-mot-ngay";

/** Bốn kỳ trên một trang (TKY-03, ADR-186 điểm 1): `?ky=` thiếu là kỳ ngày, giữ nguyên sổ một ngày đang có. Khung Ẩn/Hiện bọc ngoài cả bốn kỳ nên
 * đổi kỳ thì khối đang mở vẫn mở. Khối mới của lane TKY thêm vào `BO_KY`. */
const BO_KY: BoKhoi = { khoi: ["nhin", "goc", "mon", "kh", "tt", "nl", "vh", "nk", "tc", "kt", "bh", "mr"], phan: { nhin: ["nhin-nhip", "nhin-kenh", "nhin-lai", "nhin-dx"], mon: ["mon-ban", "mon-doi", "mon-ngon"], kh: ["kh-nhom", "kh-can", "kh-quen", "kh-sao", "kh-hoi"],
  tt: ["tt-troi", "tt-thu", "tt-gio"], nl: ["nl-dung", "nl-gia", "nl-mua"], vh: ["vh-vuong", "vh-khau", "vh-ban", "vh-giao", "vh-may", "vh-so", "vh-nep"], nk: ["nk-cong", "nk-suat", "nk-den", "nk-thay", "nk-viec", "nk-ngay"], tc: ["tc-hv", "tc-chi", "tc-nhip", "tc-dong", "tc-du", "tc-thu"], kt: ["kt-du", "kt-ket", "kt-tra", "kt-chi", "kt-no", "kt-thue"], bh: ["bh-sua", "bh-rui", "bh-bai", "bh-ghi"],
  mr: ["mr-dk", "mr-giao", "mr-mon", "mr-gio", "mr-hai"] } };
const BO_NGAY: BoKhoi = { khoi: ["ban", "lai", "ng", "ch"], phan: { ban: ["ban-mon", "ban-gio"], ng: ["ng-cong"], lai: ["nl-tien"], ch: ["ch-troi", "ch-sao", "ch-ghi"] } };
const MO_SAN = ["nhin", "nhin-nhip", "goc", "ban", "ban-mon", "lai", "ng", "ch", "ch-troi"];

export function TrangTongKet() {
  const router = useRouter(), thamSo = useSearchParams(), tongQuan = useTongQuan();
  const ky = kyTuUrl(thamSo.get("ky")), dai = maKyDai(ky);
  // Ngày mặc định chỉ đến từ backend; tham số có mặt được gửi nguyên để backend kiểm tra.
  const ngay = thamSo.get("ngay") ?? tongQuan.data?.sale_date;
  const chuaCoNgay = ngay === undefined && tongQuan.isError;
  return <div className={`${voTrang} max-w-6xl space-y-4`}>
    <KhungAnHien bo={dai ? BO_KY : BO_NGAY} moSan={MO_SAN} daDoc={ngay !== undefined || tongQuan.isError} ngay={ngay} laChuQuan={undefined}>
      {dai ? <DauKyDai ky={ky} period={dai} ngay={ngay} loiNgay={chuaCoNgay} /> : <DauKyNgay ngay={ngay} homNay={tongQuan.data?.sale_date} />}
      <div className={leChu}><ChonLienDoan nhan="Chọn kỳ" cacMuc={CAC_KY} dangChon={ky} chon={(moi) => router.push(duongKy(moi, ngay))} /></div>
      {!dai ? <SoMotNgay ngay={ngay} loiNgayBan={chuaCoNgay} /> : chuaCoNgay
        ? <Alert role="alert"><AlertDescription>Không đọc được ngày bán hiện tại. Hãy thử lại.
          <Button type="button" variant="outline" className="min-h-11" disabled={tongQuan.isFetching} onClick={() => void tongQuan.refetch()}>Đọc lại</Button></AlertDescription></Alert>
        : <><DongKyDai period={dai} ngay={ngay} /><MuoiHaiKhoi period={dai} ngay={ngay} /></>}
    </KhungAnHien>
  </div>;
}

type KhoiCuaKy = (p: { period: MaKyDai; ngay: string | undefined }) => ReactNode;
const KHOI: Record<string, KhoiCuaKy> = { nhin: KhoiNhinChungKy, goc: KhoiSauGoc, mon: KhoiMonThich, kh: KhoiKhachKy, tt: KhoiNhipKy, nl: KhoiNguyenLieuDung, vh: KhoiVanHanhKy, nk: KhoiConNguoiKy, tc: KhoiTaiChinhKy, kt: KhoiKeToanKy, bh: KhoiBaiHoc, mr: KhoiMoRong };
/** Hai cột của bản mẫu khi rộng; hẹp hơn thì một cột theo thứ tự đọc của `BO_KY`. */
const COT = [["nhin", "mon", "kh", "tt", "nl", "bh"], ["goc", "vh", "nk", "tc", "kt", "mr"]];
/** Thứ tự một cột không phải cột trái nối cột phải, nên CSS không xếp được mà giữ đúng thứ tự bàn phím và máy đọc: đo bề ngang rồi dựng một cách. */
function MuoiHaiKhoi(p: { period: MaKyDai; ngay: string | undefined }) {
  const o = useRef<HTMLDivElement>(null), [rong, setRong] = useState(false);
  useLayoutEffect(() => {
    const do_ = () => setRong(o.current!.getBoundingClientRect().width >= 800);
    do_();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(do_);
    ro.observe(o.current!);
    return () => ro.disconnect();
  }, []);
  const cot = (ds: readonly string[]) => <div className="min-w-0 space-y-2 sm:space-y-4">{ds.map((ma) => { const Khoi = KHOI[ma]; return <Khoi key={ma} {...p} />; })}</div>;
  return <div ref={o} className={rong ? "grid grid-cols-2 items-start gap-4" : undefined}>{rong ? <>{cot(COT[0])}{cot(COT[1])}</> : cot(BO_KY.khoi)}</div>;
}

const TEN_KY: Record<MaKy, string> = { ngay: "Ngày", tuan: "Tuần", thang: "Tháng", nam: "Năm" };
/** Đầu trang dính: tên trang, kỳ đang xem, nút kỳ trước, kỳ sau; `null` là không sang được, hoặc chưa biết vì đang đọc. Nút khoá bằng `aria-disabled` chứ
 * không `disabled`, để bàn phím không mất chỗ khi vừa bấm sang kỳ khác. `dai` là dải số ngay dưới. */
function DauTrangKy({ ky, chu, truoc, sau, dai }: { ky: MaKy; chu: ReactNode; truoc: string | null; sau: string | null; dai?: ReactNode }) {
  const router = useRouter(), dinh = useDinhDau();
  const nut = (nhan: string, toi: string | null, Hinh: typeof ChevronLeft) => <Button type="button" variant="outline" size="icon" className="min-h-11 min-w-11 shrink-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
    aria-label={`${TEN_KY[ky]} ${nhan}`} aria-disabled={toi === null} onClick={() => { if (toi !== null) router.push(duongKy(ky, toi), { scroll: false }); }}><Hinh aria-hidden="true" className="size-5" /></Button>;
  return <div ref={dinh} className="sticky top-0 z-20 border-b bg-background max-sm:-mt-4 sm:-mx-2 sm:px-2">
    <header data-component="DauTrangKy" className={`flex items-center gap-2 py-2 ${leChu}`}>
      <div className="min-w-0 flex-1"><h1 className="text-2xl font-semibold">Tổng kết</h1><p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">{chu}</p></div>
      {nut("trước", truoc, ChevronLeft)}{nut("sau", sau, ChevronRight)}
    </header>
    {dai}
  </div>;
}
function DauKyNgay({ ngay, homNay }: { ngay: string | undefined; homNay: string | undefined }) {
  const truoc = ngay ? ngayKe(ngay, -1) : null, q = useSoNgay(ngay), hong = laNgayHong(q), d = hong ? undefined : q.data, lai = useLoiLai(!hong && (d || q.isError) ? ngay : undefined).data;
  const cacO = [...(d && ngay ? [oBan(ngay, d)] : []), ...(lai ? [oLai(lai)] : []), ...(d ? [oNguoi(d)] : [])];
  return <DauTrangKy ky="ngay" dai={cacO.length > 0 && <DaiSo nhan="Số chính của ngày, chạm để tới khối" ma="DaiSoNgay" cacO={cacO} />} chu={truoc && ngay ? `${tenThu(ngay)} ${ngayDu(ngay)}` : "Sổ một ngày"} truoc={truoc} sau={truoc && ngay && homNay && ngay < homNay ? ngayKe(ngay, 1) : null} />;
}
function DauKyDai({ ky, period, ngay, loiNgay }: { ky: MaKy; period: MaKyDai; ngay: string | undefined; loiNgay: boolean }) {
  const q = useNhinChungKy(period, ngay), d = laNgaySai(q.error) ? undefined : q.data, k = d?.period, khach = useKhachKy(period, ngay).data, vanHanh = useVanHanhKy(period, ngay).data;
  return <DauTrangKy ky={ky} chu={k ? tenKyDai(k) : q.isError || loiNgay ? "Chưa đọc được kỳ" : "Đang đọc…"}
    truoc={k?.first_sale_date && k.first_sale_date < k.from ? ngayKe(k.from, -1) : null} sau={k && k.end < k.today ? ngayKe(k.end, 1) : null}
    dai={d && <DaiSo nhan="Số chính của kỳ, chạm để tới khối" ma="DaiSoKy" hep cacO={[...oNhinChung(d), ...(vanHanh && d.period.sale_days > 0 ? [oCho(vanHanh)] : []), ...(khach && d.period.sale_days > 0 ? [oSao(khach)] : [])]} />} />;
}
function DongKyDai({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  const k = useNhinChungKy(period, ngay).data?.period, dau = k?.first_sale_date;
  return <NutCaSauKhoi luc={k && <span className="text-sm text-muted-foreground tabular-nums">{k.sale_days} ngày bán{dau && dau > k.from && dau <= k.to && `, số có từ ${ngayGon(dau)}`}</span>} />;
}

const laNgayHong = (q: ReturnType<typeof useSoNgay>) => q.error?.kind === "rejected" && q.error.status === 400 && q.error.code === "invalid_request";
function SoMotNgay({ ngay, loiNgayBan }: { ngay: string | undefined; loiNgayBan: boolean }) {
  const router = useRouter(), q = useSoNgay(ngay), hong = laNgayHong(q), d = hong ? undefined : q.data;
  // Lỗi tổng quan chỉ chặn trang khi cần nó để biết ngày.
  const loi = q.isError || loiNgayBan;
  // Cửa tổng kết ngày hỏng thì chỉ *Tiền bán và món* báo; ba khối kia đọc cửa riêng nên vẫn đứng (ADR-186 điểm 2).
  const loiRieng = !d && q.isError && !hong, bay = !!d || loiRieng;
  return <div className="space-y-4">
    <div className={`flex flex-wrap items-end justify-between gap-2 ${leChu}`}>
      <div className="space-y-2">
        <Label htmlFor="ngay-ban">Ngày bán</Label>
        <Input id="ngay-ban" type="date" value={ngay ?? ""} className="min-h-11 w-auto"
          onChange={(event) => { if (event.target.value) router.push(duongKy("ngay", event.target.value)); }} />
      </div>
      <Link href="/chu-quan/hom-nay" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">Về Quản lý hôm nay</Link>
    </div>
    {q.isPending && !loi && <p role="status" className={leChu}>Đang đọc tổng kết…</p>}
    {loi && !loiRieng && <Alert role="alert"><AlertDescription>
      {hong ? "Ngày không hợp lệ. Hãy chọn lại ngày bán."
        : !q.isError ? "Không đọc được ngày bán hiện tại. Hãy thử lại."
        : "Không đọc được tổng kết mới. Đang hiện bản đọc trước của ngày bán đã chọn."}
      {q.isError && !hong && <Button type="button" variant="outline" className="min-h-11" disabled={q.isFetching} onClick={() => void q.refetch()}>Đọc lại</Button>}
    </AlertDescription></Alert>}
    {ngay && !hong && <>
      <NutCaSauKhoi />
      {bay && <HaiCot trai={<><KhoiTienBan ngay={ngay} d={d} docLai={() => void q.refetch()} dangDoc={q.isFetching} /><KhoiLaiNgay ngay={ngay} tuanTruoc={d?.last_week} /></>}
        phai={<><KhoiNguoiLam ngay={ngay} d={d} /><KhoiChuyenNgay ngay={ngay} /></>} />}
      {bay && <DanNguyenLieu toi={`/chu-quan/hom-nay#${KHOI_NGUYEN_LIEU}`} />}
    </>}
  </div>;
}

/** Hai cột khi rộng; điện thoại thì cột trái trước, cột phải sau. */
function HaiCot({ trai, phai }: { trai: ReactNode; phai: ReactNode }) {
  return <div className="@container"><div className="grid items-start gap-2 sm:gap-4 @min-[800px]:grid-cols-2">
    <div className="min-w-0 space-y-2 sm:space-y-4">{trai}</div><div className="min-w-0 space-y-2 sm:space-y-4">{phai}</div>
  </div></div>;
}
