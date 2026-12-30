"use client";
// Việc của danh mục, mở từ trang Sản phẩm (SMN-07, danh-muc.md §5): thêm, đổi tên, ẩn. Ẩn không ngừng bán món nào.
import { useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useGiuPhanDangGhi, useNutLuiDong } from "@/components/shared/giu-phan-dang-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import type { ApiFailure } from "@/lib/api/client";
import { loiMenu, oLoiMenu, useAnDanhMuc, useDoiTenDanhMuc, useHienDanhMuc, useThemDanhMuc } from "./du-lieu-danh-muc-combo";
import type { DanhSachMon } from "./du-lieu-san-pham";
import { FormPhan, OChu, type Hong, type LoiO } from "./form-phan";
import { vienRo } from "./khung-trang";

type DanhMuc = DanhSachMon["categories"][number];
type Chung = { dong: () => void; bao: (chu: string) => void };
const hong = (f: ApiFailure): Hong => ({ o: oLoiMenu(f), loi: loiMenu(f) });
const xetTen = (ten: string): LoiO => ten.trim() ? {} : { name: "Nhập tên danh mục." };

export function NganThemDanhMuc({ dong, bao }: Chung) {
  const luu = useThemDanhMuc();
  const giu = useGiuPhanDangGhi();
  const [ten, setTen] = useState("");
  const roi = () => giu.thu(dong);
  useNutLuiDong(true, roi);
  async function gui(): Promise<Hong | void> {
    const r = await luu.mutateAsync({ name: ten.trim() });
    if (!r.ok) return hong(r.failure);
    giu.sach(); bao(`Đã thêm danh mục ${r.data.name}. Khách thấy khi trong đó có món đang bán.`); dong();
  }
  return <><NganDay open onOpenChange={(v) => { if (!v) roi(); }} tieuDe="Thêm danh mục" className={vienRo}><div {...giu.vung} className="text-base">
    <FormPhan ten="Thêm danh mục" nut="Thêm danh mục" lyDo={false} cacO={["name"]} xet={() => xetTen(ten)} gui={gui} thoi={() => { giu.sach(); dong(); }}>{(loi) =>
      <OChu nhan="Tên danh mục" o="name" loi={loi} value={ten} onChange={(e) => setTen(e.target.value)} />}</FormPhan></div></NganDay>{giu.hoi}</>;
}

/** Trùng tên thì nói phải đổi cái nào: cái đang ẩn không đổi tên được, nên đổi cái đang hiện. */
export function NganHienDanhMuc({ c, dong, bao }: { c: DanhMuc } & Chung) {
  const hien = useHienDanhMuc(c.menu_category_id);
  const giu = useGiuPhanDangGhi();
  const roi = () => giu.thu(dong);
  useNutLuiDong(true, roi);
  async function gui(reason: string): Promise<Hong | void> {
    const r = await hien.mutateAsync({ reason });
    if (!r.ok) return r.failure.kind === "rejected" && r.failure.code === "menu_category_name_taken"
      ? { loi: `Đang có danh mục khác cũng tên ${c.name}. Đổi tên danh mục ấy trước, rồi hiện lại danh mục này.` } : hong(r.failure);
    giu.sach(); bao(`Đã hiện lại danh mục ${r.data.name}, về đúng chỗ cũ trên menu.`); dong();
  }
  return <><NganDay open onOpenChange={(v) => { if (!v) roi(); }} tieuDe={`Hiện lại ${c.name}`} className={vienRo}><div {...giu.vung} className="text-base">
    <FormPhan ten={`Hiện lại danh mục ${c.name}`} nut="Hiện lại" gui={gui} thoi={() => { giu.sach(); dong(); }}>{() =>
      <p>{c.items.length === 0 ? "Danh mục này không còn món nào, hiện lại rồi chuyển món vào." : `${c.items.map((m) => m.item_name).join(", ")} về lại danh mục này. Món đã chuyển đi nơi khác thì ở nguyên nơi ấy.`}</p>}</FormPhan>
  </div></NganDay>{giu.hoi}</>;
}

export function NganDanhMuc({ c, dong, bao }: { c: DanhMuc } & Chung) {
  const doiTen = useDoiTenDanhMuc(c.menu_category_id), an = useAnDanhMuc(c.menu_category_id);
  const giu = useGiuPhanDangGhi();
  const [mo, setMo] = useState<"ten" | "an" | null>(null);
  const [ten, setTen] = useState(c.name);
  const roi = () => giu.thu(dong);
  useNutLuiDong(true, roi);
  const thoi = () => { giu.sach(); setTen(c.name); setMo(null); };
  const xong = (chu: string) => { giu.sach(); bao(chu); dong(); };
  async function guiTen(reason: string): Promise<Hong | void> {
    const r = await doiTen.mutateAsync({ name: ten.trim(), reason });
    if (!r.ok) return hong(r.failure);
    xong(`Đã đổi tên danh mục thành ${r.data.name}.`);
  }
  async function guiAn(reason: string): Promise<Hong | void> {
    const r = await an.mutateAsync({ reason });
    if (!r.ok) return hong(r.failure);
    xong(`Đã ẩn danh mục ${r.data.name}. Các món vẫn bán.`);
  }
  return <><NganDay open onOpenChange={(v) => { if (!v) roi(); }} tieuDe={`Danh mục ${c.name}`} className={vienRo}><div {...giu.vung} className="text-base">
    {mo === null && <div className="grid gap-2"><Button variant="outline" className="min-h-11 text-base" onClick={() => setMo("ten")}>Đổi tên</Button>
      <Button variant="outline" className={cn("min-h-11 text-base text-destructive")} onClick={() => setMo("an")}>Ẩn nhóm này</Button></div>}
    {mo === "ten" && <FormPhan ten={`Đổi tên danh mục ${c.name}`} nut="Lưu tên" cacO={["name"]} xet={() => xetTen(ten)} gui={guiTen} thoi={thoi}>{(loi) =>
      <OChu nhan="Tên mới" o="name" loi={loi} value={ten} onChange={(e) => setTen(e.target.value)} />}</FormPhan>}
    {mo === "an" && <FormPhan ten={`Ẩn danh mục ${c.name}`} nut="Ẩn danh mục" chiBamNut gui={guiAn} thoi={thoi}>{() =>
      <p>{c.items.length === 0 ? "Danh mục này chưa có món nào." : `${c.items.length} món chuyển sang nhóm Món khác trên menu khách và vẫn bán như cũ.`}</p>}</FormPhan>}
  </div></NganDay>{giu.hoi}</>;
}
