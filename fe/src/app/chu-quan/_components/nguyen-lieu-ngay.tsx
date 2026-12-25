"use client";
// TQ3-03 (ADR-175): khối *Nguyên liệu* — phải mua ngay · mua thêm · đủ dùng, và ngăn mọi thứ quán đang có. Số còn, số ngày còn dùng, lượng
// gợi ý, tiền từng thứ là số backend trả (`supply` của kỳ day; không đổi theo kỳ); màn chỉ xếp nhóm và đếm thứ, không cộng tiền (I-025).

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { BoChonLocCham } from "@/components/shared/bo-chon-loc-cham";
import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { NganDay } from "@/components/shared/ngan-day";
import { Button } from "@/components/ui/button";

import { useLoaiChi } from "./du-lieu-khoan-chi";
import { useNguyenLieu } from "./du-lieu-nguyen-lieu";
import { mucDu } from "./du-lieu-hom-nay";
import { loiTongKetKy, useTongKetKy, type TongKetKyData } from "./du-lieu-tong-ket-ky";
import { DongSo, KhoiNgay, leTrong, LoiNguon, NhanKhoi, NutMoNgan, TheKhoi } from "./khoi-ngay";
import { dinhDangTien, KHOI_NGUYEN_LIEU, soThapPhan } from "./khoi-doanh-thu-ky";
import { HopThoaiSoNgay, luong } from "./khoi-nguyen-lieu-ky";
import { TienNguyenLieu } from "./tien-nguyen-lieu";
import { useTongQuan } from "./du-lieu-tong-quan";

type Thu = TongKetKyData["supply"][number];
export type NhomMua = "gap" | "them" | "du" | "chua";
/** Mỗi thứ đúng một nhóm: còn dưới 1 ngày hay hết theo sổ ⇒ mua ngay; backend chưa tính được lượng ⇒ *chưa*, không nằm trong ba số. */
export function nhomMua(t: Thu): NhomMua {
  const muc = mucDu(t.usage_estimate);
  if (muc === "duoi1" || muc === "het") return "gap";
  if (t.suggested_quantity === null) return "chua";
  return t.suggested_quantity === "0" ? "du" : "them";
}
const tenNhom: Record<Exclude<NhomMua, "chua">, string> = { gap: "Mua ngay", them: "Mua thêm", du: "Đủ dùng" };

function conDung(t: Thu): string {
  const con = `Còn ${luong(t.balance, t.purchase_unit)}`;
  switch (t.usage_estimate.status) {
    case "ready": return t.usage_estimate.days_left === null ? `${con}, chưa tính được còn mấy ngày`
      : `${con}, dùng được khoảng ${soThapPhan(t.usage_estimate.days_left)} ngày`;
    case "out_by_ledger": return `${con}, hết theo sổ`;
    case "no_usage": return `${con}, chưa ghi ngày dùng`;
    case "zero_usage": return `${con}, chưa tính được vì chưa dùng`;
  }
}
function goiY(t: Thu): string {
  if (t.suggested_quantity === null) return "Lượng gợi ý: Chưa tính được";
  if (t.suggested_quantity === "0") return `Đủ dùng ${t.target_days} ngày, chưa cần mua`;
  const tien = t.estimated_cost_vnd !== null ? `khoảng ${dinhDangTien(t.estimated_cost_vnd)}` : t.unit_price_vnd === null ? "chưa có giá" : "chưa tính được tiền";
  return `Gợi ý mua ${luong(t.suggested_quantity, t.purchase_unit)}, ${tien}`;
}
const muonDu = (t: Thu) => `Muốn đủ ${t.target_days} ngày${t.target_days_is_default ? " (mặc định)" : ""}`;
const giaGanNhat = (t: Thu) => t.unit_price_vnd === null ? null : `Giá mua gần nhất ${dinhDangTien(t.unit_price_vnd)}${t.purchase_unit ? `/${t.purchase_unit}` : ""}`;

function NhanThu({ t }: { t: Thu }) {
  const n = nhomMua(t);
  return <>
    {n === "gap" ? <NhanKhoi kieu="danger">Mua ngay</NhanKhoi> : n === "them" ? <NhanKhoi kieu="info">Mua thêm</NhanKhoi>
      : n === "chua" ? <NhanKhoi kieu="info">Chưa tính được</NhanKhoi> : null}
    {t.check_reminder && <NhanKhoi kieu="danger">Nên kiểm tra</NhanKhoi>}
  </>;
}

function DanhSachThu({ ten, ds, dang, baoLuu }: { ten: string; ds: Thu[]; dang: DangXem; baoLuu: (chu: string) => void }) {
  if (dang === "gon") return <ul aria-label={ten} className="divide-y">{ds.map((t) => <DongSo key={t.supply_item_id}
    ten={<span className="flex flex-wrap items-center gap-x-2 gap-y-1">{t.name}<NhanThu t={t} /></span>} so={luong(t.balance, t.purchase_unit)} />)}</ul>;
  const the = dang === "the";
  return <ul aria-label={ten} className={the ? "space-y-2" : "divide-y"}>{ds.map((t) => <li key={t.supply_item_id}
    className={the ? "space-y-1 rounded-xl border bg-card p-3 text-sm" : "flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm"}>
    <div className="min-w-0 flex-1 basis-48">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-medium">{t.name}<NhanThu t={t} /></p>
      <p className="text-muted-foreground">{conDung(t)}</p>
      <p className="text-muted-foreground">{muonDu(t)}</p>
      <p>{goiY(t)}</p>
      {the && giaGanNhat(t) && <p className="text-muted-foreground">{giaGanNhat(t)}</p>}
    </div>
    <HopThoaiSoNgay thu={t} baoLuu={baoLuu} chu={the ? undefined : "Đặt số ngày"} />
  </li>)}</ul>;
}

// Tab *Tất cả* xếp theo loại chi của chính thứ ấy (GET /supply-items nối GET /expense-categories). Chưa đọc được thì vẫn bày đủ, không nhóm.
function TatCa({ ds, dang, baoLuu }: { ds: Thu[]; dang: DangXem; baoLuu: (chu: string) => void }) {
  const thu = useNguyenLieu();
  const loai = useLoaiChi();
  if (!thu.data || !loai.data) {
    // Đang đọc thì chưa bày: đổi từ danh sách không nhóm sang có nhóm sẽ dựng lại từng dòng và làm mất hộp thoại số ngày đang mở.
    if (!thu.isError && !loai.isError) return <p role="status" className="text-sm">Đang đọc loại chi…</p>;
    return <>
      <p role="alert" className="text-sm">Chưa đọc được loại chi, nên chưa xếp theo loại.</p>
      <DanhSachThu ten="Tất cả nguyên liệu" ds={ds} dang={dang} baoLuu={baoLuu} />
    </>;
  }
  const loaiCua = new Map(thu.data.supply_items.map((t) => [t.supply_item_id, t.expense_category_id]));
  const nhom = loai.data.expense_categories.map((l) => ({ ma: String(l.expense_category_id), ten: l.name,
    ds: ds.filter((t) => loaiCua.get(t.supply_item_id) === l.expense_category_id) }));
  const daXep = new Set(nhom.flatMap((n) => n.ds));
  return <>{[...nhom, { ma: "chua", ten: "Chưa xếp loại chi", ds: ds.filter((t) => !daXep.has(t)) }].filter((n) => n.ds.length > 0).map((n) => <div key={n.ma}>
    <h3 className="pt-3 pb-1 text-base font-semibold">{n.ten}</h3>
    <DanhSachThu ten={n.ten} ds={n.ds} dang={dang} baoLuu={baoLuu} />
  </div>)}</>;
}

/** `mua`: mọi thứ có lượng gợi ý mua, mở từ *Chuẩn bị ngày mai*; bốn nút lọc không có nó nên chọn nút nào là rời danh sách ấy. */
export type LocNguyenLieu = "gap" | "them" | "du" | "tat" | "mua";
const canMua = (t: Thu) => t.suggested_quantity !== null && t.suggested_quantity !== "0";
type TongMua = TongKetKyData["purchase_total"];
/** Tổng tiền là số backend cộng (`purchase_total`); màn không cộng các dòng. */
export const chuTienMua = (m: TongMua) => [
  m.unpriced_count < m.item_count ? `Khoảng ${dinhDangTien(m.total_vnd)}${m.unpriced_count > 0 ? `, chưa kể ${m.unpriced_count} thứ chưa có giá` : ""}` : m.item_count > 0 ? "Chưa thứ nào có giá" : null,
  m.uncomputed_count > 0 ? `${m.uncomputed_count} thứ chưa tính được` : null,
].filter(Boolean).join(". ");
export function NganNguyenLieu({ supply, mua, loc, doiLoc, dong }: { supply: Thu[]; mua?: TongMua; loc: LocNguyenLieu; doiLoc: (l: LocNguyenLieu) => void; dong: () => void }) {
  const [dang, setDang] = useState<DangXem>("the");
  const [daLuu, setDaLuu] = useState("");
  const theo = (n: LocNguyenLieu) => n === "tat" ? supply : n === "mua" ? supply.filter(canMua) : supply.filter((t) => nhomMua(t) === n);
  const ds = theo(loc);
  return <NganDay open onOpenChange={(o) => { if (!o) dong(); }} tieuDe="Nguyên liệu" className="sm:max-w-lg"
    moTa="Số còn theo sổ. Lượng mua là gợi ý, chủ quán quyết.">
    <BoChonLocCham nhan="Lọc nguyên liệu" dangChon={loc} chon={(ma) => doiLoc(ma as LocNguyenLieu)}
      cacMuc={(["gap", "them", "du", "tat"] as const).map((ma) => ({ ma, ten: <span>{ma === "tat" ? "Tất cả" : tenNhom[ma]}<br />{theo(ma).length}</span> }))}
      className="grid grid-cols-4 gap-1 [&_button]:h-auto [&_button]:px-1 [&_button]:py-1 [&_button]:whitespace-normal" />
    {loc === "mua" && mua && <p className="rounded-lg bg-muted px-3 py-2 text-sm"><b className="block text-base">Mua cho ngày mai: {mua.item_count} thứ</b>{chuTienMua(mua)}</p>}
    <ChuyenDangXem nhan="Dạng hiển thị nguyên liệu" dangChon={dang} chon={setDang} />
    {daLuu && <p role="status" className="text-sm">{daLuu}</p>}
    {ds.length === 0 ? <p>Không có thứ nào.</p>
      : loc === "tat" ? <TatCa ds={ds} dang={dang} baoLuu={setDaLuu} /> : <DanhSachThu ten={loc === "mua" ? "Mua cho ngày mai" : tenNhom[loc]} ds={ds} dang={dang} baoLuu={setDaLuu} />}
    <Link href="/chu-quan/khoan-chi" className="inline-flex min-h-11 items-center underline underline-offset-4">Mở Khoản chi</Link>
  </NganDay>;
}

/** `them`: hàng mở ngăn riêng của màn, đứng cuối thẻ (T-551). */
export function NguyenLieuNgay({ them }: { them?: ReactNode } = {}) {
  const q = useTongKetKy("day");
  const tongQuan = useTongQuan();
  const [loc, setLoc] = useState<LocNguyenLieu | null>(null);
  const supply = q.data?.supply;
  const nhom = (n: NhomMua) => (supply ?? []).filter((t) => nhomMua(t) === n);
  const gap = nhom("gap");
  const chua = nhom("chua").length;
  return <><KhoiNgay id={KHOI_NGUYEN_LIEU} ma="NguyenLieu" ten="Nguyên liệu" tenPhan="Mua ngay, mua thêm, đủ dùng" nhanChung
    tom={supply ? `${gap.length} mua ngay · ${nhom("them").length} mua thêm · ${nhom("du").length} đủ dùng` : undefined} nhan={supply && supply.length > 0
    && (gap.length > 0 ? <NhanKhoi kieu="danger">Phải mua {gap.length} thứ</NhanKhoi>
      : chua === supply.length ? <NhanKhoi kieu="info">Chưa tính được</NhanKhoi> : <NhanKhoi kieu="ok">Đủ dùng</NhanKhoi>)}>
    <div className="space-y-3">
      {q.isPending && <p role="status" className={leTrong}>Đang đọc nguyên liệu…</p>}
      {q.isError && <LoiNguon>{supply ? "Không đọc được bản mới. Đang hiện bản đọc trước." : "Chưa đọc được nguyên liệu."} {loiTongKetKy(q.error)}</LoiNguon>}
      {supply && (supply.length === 0 ? <TheKhoi><p className="p-3">Chưa có nguyên liệu nào đang dùng.</p></TheKhoi> : <TheKhoi>
        <div className="grid grid-cols-3 divide-x">{(["gap", "them", "du"] as const).map((n) => <Button key={n} type="button" variant="ghost"
          aria-haspopup="dialog" onClick={() => setLoc(n)} className="h-auto min-h-14 flex-col items-start gap-0 rounded-none px-3 py-2 text-left">
          <span className="text-sm font-normal text-muted-foreground">{tenNhom[n]}</span>
          <strong className={`text-xl tabular-nums ${n === "gap" && gap.length > 0 ? "text-destructive" : ""}`}>{nhom(n).length} thứ</strong>
        </Button>)}</div>
        {gap.length > 0 && <div className="px-3 pb-2">
          <ul aria-label="Phải mua ngay" className="divide-y">{gap.map((t) => <DongSo key={t.supply_item_id} ten={t.name} phu={conDung(t)}
            so={<><b className="block">{t.suggested_quantity === null ? "Chưa tính được" : luong(t.suggested_quantity, t.purchase_unit)}</b>
              <span className="text-sm text-muted-foreground">gợi ý mua</span></>} />)}</ul>
          <p className="text-sm text-muted-foreground">Lượng mua là gợi ý, chủ quán quyết.</p>
        </div>}
        {chua > 0 && <NutMoNgan onClick={() => setLoc("tat")}>{chua} thứ chưa tính được</NutMoNgan>}
        <NutMoNgan onClick={() => setLoc("tat")}>Tất cả {supply.length} thứ quán đang có</NutMoNgan>
        {them}
      </TheKhoi>)}
    </div>
    {supply && loc && <NganNguyenLieu supply={supply} loc={loc} doiLoc={setLoc} dong={() => setLoc(null)} />}
  </KhoiNgay>
    {/* Khối riêng: tiền đọc từ cửa lời lãi, nên cửa tổng kết lỗi hay rỗng cũng không che nó. */}
    <TienNguyenLieu ngay={tongQuan.data?.sale_date} />
  </>;
}
