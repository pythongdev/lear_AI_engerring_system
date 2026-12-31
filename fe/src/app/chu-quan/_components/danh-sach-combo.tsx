"use client";
// Danh sách và ngăn xem của trang Combo (SMN-09): ba dạng xem, trạng thái đúng điều khách thấy, giá là số backend trả.
import { ChevronRight } from "lucide-react";
import { Fragment } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import type { DangXem } from "@/components/shared/chuyen-dang-xem";
import { useNutLuiDong } from "@/components/shared/giu-phan-dang-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { AnhSanPham } from "./anh-san-pham";
import { NutBatDauBan } from "./bat-dau-ban";
import { loiMenu, useHienCombo } from "./du-lieu-danh-muc-combo";
import type { KieuMenu } from "./du-lieu-danh-muc-combo";
import { tienGia } from "./du-lieu-menu-gia";
import type { useGiaCombo } from "./gia-theo-nhan";
import { vienRo } from "./khung-trang";
import { NhomDaGo } from "./nhom-da-go";

export type Combo = KieuMenu["MenuCombo"];
export type OCombo = "ban" | "chua-ban" | "khong-thay" | "an";
type Gia = ReturnType<typeof useGiaCombo>;

/** Một combo ở đúng một ô. GET /menu bỏ combo đã ẩn và combo có món ngừng bán, nên ô Đang bán là đúng danh sách khách thấy. */
export const oCua = (c: Combo): OCombo => c.hidden_at !== null ? (c.first_sold_at === null ? "chua-ban" : "an") : c.items.some((m) => m.discontinued) ? "khong-thay" : "ban";
const thuong = (ten: string) => ten.charAt(0).toLocaleLowerCase("vi-VN") + ten.slice(1);
const monTrong = (c: Combo) => c.items.map((m) => `${m.quantity} ${thuong(m.item_name)}`).join(", ");

function TrangThai({ c }: { c: Combo }) {
  const o = oCua(c);
  if (o === "ban") return null;
  if (o === "chua-ban") return <p className="text-sm font-medium">Chưa bán, khách chưa thấy</p>;
  if (o === "an") return <p className="text-sm font-medium">Đã ẩn</p>;
  return <p className="text-sm font-medium text-destructive">Khách không thấy, vì {c.items.filter((m) => m.discontinued).map((m) => m.item_name).join(", ")} đang ngừng bán</p>;
}
function GiaCombo({ c, gia, gon = false }: { c: Combo; gia: Gia; gon?: boolean }) {
  const muc = oCua(c) === "ban" ? gia.theoCombo.get(c.menu_combo_id) : undefined;
  if (!muc?.macDinh) return <p><span className="font-semibold whitespace-nowrap tabular-nums">{tienGia(c.price_vnd)}</span> <span className="text-sm text-muted-foreground">giá đặt{oCua(c) === "ban" && (gia.loi ? ", chưa đọc được giá theo nhân" : gia.dangDoc && ", đang đọc giá theo nhân…")}</span></p>;
  const khac = [muc.chay, muc.nhieu].filter((m) => m !== undefined);
  return <div><p><span className={cn("font-semibold whitespace-nowrap text-brand tabular-nums", !gon && "text-xl")}>{tienGia(muc.macDinh.gia)}</span>{muc.macDinh.ten && <span className="text-sm text-muted-foreground"> {muc.macDinh.ten}</span>}</p>
    {khac.length > 0 && <p className="text-sm text-muted-foreground tabular-nums">{khac.map((m, i) => <Fragment key={m.ten}>{i > 0 && " "}<span className="whitespace-nowrap">{m.ten} {tienGia(m.gia)}{i < khac.length - 1 && ","}</span></Fragment>)}</p>}</div>;
}

const khung: Record<DangXem, { ul: string; li: string; anh: string; chu: string }> = {
  the: { ul: "grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-3 xl:grid-cols-4", li: "flex flex-col gap-2", anh: "aspect-[4/3] w-full", chu: "" },
  "danh-sach": { ul: "divide-y rounded-xl border bg-card", li: "flex items-center gap-3 p-3", anh: "size-16", chu: "flex-1" },
  gon: { ul: "divide-y rounded-xl border bg-card", li: "flex min-h-11 items-center gap-3 px-3 py-2", anh: "", chu: "flex-1 sm:flex sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-3" },
};
export function DanhSachCombo({ combos, dang, mo, gia, anhVersion }: { combos: Combo[]; dang: DangXem; mo: (id: number) => void; gia: Gia; anhVersion: number }) {
  const k = khung[dang];
  return <ul aria-label="Danh sách combo" className={k.ul}>{combos.map((c) => <li key={c.menu_combo_id}
    className={cn("relative min-w-0 rounded-lg transition-colors hover:bg-muted/60 active:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring", k.li)}>
    {dang !== "gon" && <AnhSanPham ten={c.name} imageUrl={c.image_url} anhVersion={anhVersion} combo className={k.anh} chuAnh={dang === "the" ? "text-sm" : "sr-only"} />}
    <div className={cn("min-w-0 [overflow-wrap:anywhere]", k.chu)}>
      <button type="button" onClick={() => mo(c.menu_combo_id)} className="text-left font-semibold outline-none after:absolute after:inset-0 after:content-['']"><span className="sr-only">Xem</span>{" "}{c.name}</button>
      {dang !== "gon" && <p className="text-sm text-muted-foreground">{monTrong(c)}</p>}
      <GiaCombo c={c} gia={gia} gon={dang === "gon"} /><TrangThai c={c} /></div>
    {dang !== "the" && <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />}
  </li>)}</ul>;
}

export function NganXemCombo({ c, gia, anhVersion, chuaDat, suaDuoc, sua, an, hien, daBan, dong }: { c: Combo; gia: Gia; anhVersion: number; chuaDat: (m: Combo["items"][number]) => string[]; suaDuoc: boolean; sua: () => void; an: () => void; hien: () => void; daBan: () => void; dong: () => void }) {
  useNutLuiDong(true, dong);
  const lenBan = useHienCombo(c.menu_combo_id);
  return <NganDay open onOpenChange={(v) => { if (!v) dong(); }} tieuDe={c.name} className={vienRo}><div className="space-y-4 text-base">
    <AnhSanPham ten={c.name} imageUrl={c.image_url} anhVersion={anhVersion} combo className="aspect-video w-full" chuAnh="text-sm" />
    <div><GiaCombo c={c} gia={gia} /><TrangThai c={c} /></div>
    <section className="space-y-2"><h3 className="font-semibold">Món trong combo</h3>
      <ul className="divide-y rounded-xl border">{c.items.map((m) => <li key={m.menu_item_id} className="space-y-1 p-3">
        <p>{m.quantity} {thuong(m.item_name)}{m.discontinued && <span className="text-sm font-medium text-destructive"> đang ngừng bán</span>}</p>
        {m.surcharges.length > 0 && <ul className="text-sm text-muted-foreground tabular-nums">{m.surcharges.map((s) => <li key={s.menu_option_id}>{s.option_group_name}, {s.option_name}: {s.surcharge_vnd > 0 && "+"}{tienGia(s.surcharge_vnd)} mỗi suất</li>)}</ul>}
        {m.surcharges.length === 0 && chuaDat(m).length > 0 && <p className="text-sm">Phụ thu đang 0đ: khách chọn nhân không trả thêm.{c.hidden_at === null ? " Đặt ở Sửa combo, ngoài giờ bán." : c.first_sold_at === null && " Đặt ở Sửa combo."}</p>}
        {m.surcharges.length > 0 && chuaDat(m).length > 0 && <p className="text-sm">{chuaDat(m).join(", ")} chưa đặt mức, đang cộng 0đ.</p>}
        <NhomDaGo m={m} />
      </li>)}</ul></section>
    {c.hidden_at !== null && c.first_sold_at === null ? <div className="space-y-2"><Button variant="outline" className="min-h-11 w-full text-base" disabled={!suaDuoc} onClick={sua}>Sửa combo</Button>
      <NutBatDauBan dangGui={lenBan.isPending} gui={() => lenBan.mutateAsync({})} loi={loiMenu} xong={daBan} /></div>
      : c.hidden_at !== null ? <Button className="min-h-11 w-full text-base" disabled={!suaDuoc} onClick={hien}>Hiện lại combo</Button> : <div className="grid grid-cols-[1fr_2fr] gap-2"><Button variant="outline" className="min-h-11 text-base text-destructive" aria-label={`Ẩn ${c.name}`} onClick={an}>Ẩn combo</Button>
      <Button className="min-h-11 text-base" disabled={!suaDuoc} onClick={sua}>Sửa combo</Button></div>}
  </div></NganDay>;
}
