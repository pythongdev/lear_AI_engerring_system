"use client";
// Hai ngăn của trang Topping (SMN-08): chạm một lựa chọn để đổi mức cộng, ẩn, bật lại; và thêm lựa chọn vào nhóm.
import Link from "next/link";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { useGiuPhanDangGhi, useNutLuiDong } from "@/components/shared/giu-phan-dang-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { cotVanHanh } from "./cot-van-hanh";
import { CacLanDoiGia } from "./cac-lan-doi-gia";
import type { ApiFailure } from "@/lib/api/client";
import { KeoTheoPhuThu, useHoiLaiGia } from "./doi-gia-keo-theo";
import { useCombo } from "./du-lieu-danh-muc-combo";
import { loiTopping, oLoiTopping, useAnLuaChon, useDoiMuc, useDoiTenLuaChon, useThemLuaChon, type LuaChonTopping, type NhomTopping } from "./du-lieu-topping";
import { FormPhan, OChu, type Hong, type LoiO } from "./form-phan";
import { vienRo } from "./khung-trang";

const hong = (f: ApiFailure): Hong => ({ o: oLoiTopping(f), loi: loiTopping(f) });
const laTien = (s: string) => /^\d+$/.test(s.trim()) && Number.isSafeInteger(Number(s));
const loiTien = "Ghi số đồng, từ 0 trở lên.";
/** Màn bếp xếp ô bánh theo tên nhân đã chụp trên đơn, nên đổi tên là đổi ô; số không mất. */
const oBep = (nhom: string, ten: string) => cotVanHanh({ component_name: "Bánh cuốn", options: [{ option_group_name: nhom, option_name: ten }] }).cot;
const NHAN_HON_HOP = ["Thịt", "Mộc nhĩ"];
type Chung = { dong: () => void; bao: (chu: string) => void };

export function NganLuaChon({ o, nhom, tinhTien, dong, bao }: { o: LuaChonTopping; nhom: NhomTopping; tinhTien: boolean } & Chung) {
  const dangHien = o.hidden_at === null;
  const doi = useDoiMuc(o.menu_option_id), an = useAnLuaChon(o.menu_option_id, dangHien), doiTen = useDoiTenLuaChon(o.menu_option_id);
  const giu = useGiuPhanDangGhi();
  const [mo, setMo] = useState<"muc" | "an" | "ten">(tinhTien && dangHien ? "muc" : "an");
  const [muc, setMuc] = useState(String(o.surcharge_vnd));
  const [ten, setTen] = useState(o.name);
  const hoiLai = useHoiLaiGia(o.surcharge_vnd, muc);
  const roi = () => giu.thu(dong);
  useNutLuiDong(true, roi);
  const thoi = () => { giu.sach(); dong(); };
  const xong = (chu: string) => { giu.sach(); bao(chu); dong(); };
  const xetMuc = (): LoiO => !laTien(muc) ? { surcharge_vnd: loiTien } : Number(muc) === o.surcharge_vnd ? { surcharge_vnd: "Mức này đang dùng rồi, chưa đổi gì." } : {};
  async function guiMuc(reason: string): Promise<Hong | void> {
    if (hoiLai.phaiHoi()) return { loi: "" };
    const r = await doi.mutateAsync({ surcharge_vnd: Number(muc), reason });
    if (!r.ok) return hong(r.failure);
    xong(`Đã đổi mức cộng của ${o.name}.`);
  }
  const xetTen = (): LoiO => !ten.trim() ? { name: "Nhập tên lựa chọn." } : ten.trim() === o.name ? { name: "Vẫn là tên cũ, chưa đổi gì." } : {};
  async function guiTen(reason: string): Promise<Hong | void> {
    const r = await doiTen.mutateAsync({ name: ten.trim(), reason });
    if (!r.ok) return hong(r.failure);
    xong(`Đã đổi tên ${o.name} thành ${r.data.name}.`);
  }
  async function guiAn(reason: string): Promise<Hong | void> {
    const r = await an.mutateAsync({ reason });
    if (!r.ok) return hong(r.failure);
    xong(dangHien ? `Đã ẩn ${o.name}.` : `Đã bật lại ${o.name}.`);
  }
  return <><NganDay open onOpenChange={(v) => { if (!v) roi(); }} tieuDe={o.name} moTa={`Nhóm ${nhom.name}`} className={vienRo}><div {...giu.vung} className="space-y-4 text-base">
    {mo === "muc" && <FormPhan ten={`Đổi mức ${o.name}`} nut="Lưu mức" cacO={["surcharge_vnd"]} xet={xetMuc} gui={guiMuc} thoi={thoi}>{(loi) => <>
      <OChu so nhan="Cộng cho mỗi phần nhận nhân (đồng)" o="surcharge_vnd" loi={loi} value={muc} onChange={(e) => setMuc(e.target.value.trim())} />
      {hoiLai.khoi}<KeoTheoPhuThu luaChonId={o.menu_option_id} /></>}</FormPhan>}
    {mo === "an" && !(dangHien && o.is_default) && <FormPhan ten={`${dangHien ? "Ẩn" : "Bật lại"} ${o.name}`} nut={dangHien ? "Ẩn lựa chọn" : "Bật lại"} chiBamNut={dangHien} gui={guiAn} thoi={thoi}>{() =>
      <p>{dangHien ? "Khách không chọn được lựa chọn này nữa. Đơn cũ giữ nguyên." : "Khách chọn lại được lựa chọn này, với mức cộng đang ghi."}</p>}</FormPhan>}
    {mo === "ten" && <FormPhan ten={`Đổi tên ${o.name}`} nut="Lưu tên" cacO={["name"]} xet={xetTen} gui={guiTen} thoi={thoi}>{(loi) => <>
      <OChu nhan="Tên lựa chọn" o="name" loi={loi} value={ten} onChange={(e) => setTen(e.target.value)} />
      <p className="text-sm text-muted-foreground">Khách, bếp và quầy thấy tên mới từ lượt gọi sau. Đơn cũ giữ tên cũ, mức cộng không đổi.</p>
      {nhom.chooses_filling && oBep(nhom.name, o.name) !== "Khác" && oBep(nhom.name, ten.trim()) !== oBep(nhom.name, o.name) && <p className="rounded-xl bg-muted p-3">Bảng Vận hành và trang theo dõi của khách có ô riêng cho {o.name}. Đổi tên thì bánh nhân này {oBep(nhom.name, ten.trim()) === "Khác" ? "rời ô ấy và được gọi bằng tên mới" : `chuyển sang ô ${oBep(nhom.name, ten.trim())}`}, số vẫn đủ.{NHAN_HON_HOP.includes(o.name) && " Combo cũng mất cách chọn chia sẵn nửa thịt nửa mộc nhĩ."}</p>}</>}</FormPhan>}
    {mo !== "ten" && <div className="flex items-center justify-between gap-3 border-t pt-3 first:border-t-0 first:pt-0"><p className="font-medium">Tên chưa đúng?</p>
      <Button variant="outline" className="min-h-11" aria-label={`Đổi tên ${o.name}`} onClick={() => giu.thu(() => setMo("ten"))}>Đổi tên</Button></div>}
    {mo !== "ten" && dangHien && (o.is_default ? <p className="text-muted-foreground">Đang là mặc định nên không ẩn được.</p>
      : mo === "muc" && <div className="flex items-center justify-between gap-3 border-t pt-3"><p className="font-medium">Hết hàng, hay không bán nữa?</p>
        <Button variant="outline" className="min-h-11 text-destructive" aria-label={`Ẩn ${o.name}`} onClick={() => giu.thu(() => setMo("an"))}>Ẩn</Button></div>)}
    {mo === "muc" && <CacLanDoiGia loai="option" id={o.menu_option_id} />}
  </div></NganDay>{giu.hoi}</>;
}

export function NganThemLuaChon({ nhom, nhomMo, tinhTien, dong, bao }: { nhom: NhomTopping; nhomMo: NhomTopping[]; tinhTien: boolean } & Chung) {
  const id = useId();
  const luu = useThemLuaChon(nhom.option_group_id);
  const combo = useCombo(30_000);
  const giu = useGiuPhanDangGhi();
  const [ten, setTen] = useState(""), [muc, setMuc] = useState("");
  const [cam, setCam] = useState<number[]>([]);
  const [xong, setXong] = useState<string | null>(null);
  const roi = () => giu.thu(dong);
  useNutLuiDong(true, roi);
  const xet = (): LoiO => ({ ...(ten.trim() ? {} : { name: "Nhập tên lựa chọn." }), ...(!tinhTien || laTien(muc) ? {} : { surcharge_vnd: loiTien }) });
  async function gui(): Promise<Hong | void> {
    const r = await luu.mutateAsync({ name: ten.trim(), surcharge_vnd: tinhTien ? Number(muc) : 0,
      enables_option_group_ids: nhomMo.map((g) => g.option_group_id).filter((g) => !cam.includes(g)) });
    if (!r.ok) return hong(r.failure);
    giu.sach(); bao(`Đã thêm ${r.data.name} vào ${nhom.name}.`);
    if (tinhTien && Number(muc) > 0) setXong(r.data.name); else dong();
  }
  // Lựa chọn vừa tạo chưa có mức ở combo nào, nên mọi combo có món mang nhóm này đang cộng 0đ cho nó.
  const khong = combo.data?.combos.filter((c) => c.hidden_at === null && c.items.some((i) => nhom.menu_item_ids.includes(i.menu_item_id)));
  return <><NganDay open onOpenChange={(v) => { if (!v) roi(); }} tieuDe={xong ? `Đã thêm ${xong}` : `Thêm vào ${nhom.name}`} className={vienRo}><div {...giu.vung} className="space-y-4 text-base">
    {xong ? <>
      <p>Món lẻ đã cộng mức mới.</p>
      {!khong || combo.isError ? <p role="alert">Chưa đọc được combo, nên chưa biết combo nào đang cộng 0đ cho {xong}.</p> : khong.length > 0 && <>
        <p className="font-medium">{khong.length} combo đang cộng 0đ cho {xong}. Đặt mức ở Sửa combo, ngoài giờ bán:</p>
        <ul className="list-disc pl-5">{khong.map((c) => <li key={c.menu_combo_id}>{c.name}</li>)}</ul></>}
      <div className="grid grid-cols-2 gap-2"><Button variant="outline" className="min-h-11 text-base" onClick={dong}>Xong</Button>
        <Button asChild className="min-h-11 text-base"><Link href="/chu-quan/combo">Sang Combo</Link></Button></div></>
    : <FormPhan ten={`Thêm lựa chọn vào ${nhom.name}`} nut="Thêm lựa chọn" lyDo={false} cacO={["name", "surcharge_vnd"]} xet={xet} gui={gui} thoi={() => { giu.sach(); dong(); }}>{(loi) => <>
      <OChu nhan="Tên lựa chọn" o="name" loi={loi} value={ten} onChange={(e) => setTen(e.target.value)} />
      {tinhTien ? <OChu so nhan="Cộng cho mỗi phần nhận nhân (đồng)" o="surcharge_vnd" loi={loi} value={muc} onChange={(e) => setMuc(e.target.value.trim())} />
        : <p className="text-muted-foreground">Nhóm này không tính tiền: món dùng nó không có phần nhận nhân nào để cộng.</p>}
      {nhomMo.map((g) => <fieldset key={g.option_group_id}>
        <legend className="font-medium">Khách chọn {nhom.name.toLocaleLowerCase("vi-VN")} này thì có được chọn {g.name.toLocaleLowerCase("vi-VN")} không?</legend>
        <div className="flex gap-6">{([["Có", true], ["Không", false]] as const).map(([chu, co]) => <label key={chu} className="flex min-h-11 items-center gap-2">
          <input type="radio" className="size-5 accent-brand" name={`${id}-${g.option_group_id}`} checked={cam.includes(g.option_group_id) !== co}
            onChange={() => setCam(co ? cam.filter((x) => x !== g.option_group_id) : [...cam, g.option_group_id])} />{chu}</label>)}</div>
      </fieldset>)}</>}</FormPhan>}
  </div></NganDay>{giu.hoi}</>;
}
