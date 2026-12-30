"use client";
// Sửa combo (SMN-10): ba phần, ba nút lưu, ba lý do (ADR-142). Giờ bán thì khoá sẵn phần món, giá và phần phụ thu; lưu phần nào ngăn vẫn
// mở, phần kia đang ghi dở còn nguyên. Mức gợi ý là số backend tính; màn chỉ điền vào ô.
import { useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGiuPhanDangGhi, useNutLuiDong } from "@/components/shared/giu-phan-dang-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { CacLanDoiGia } from "./cac-lan-doi-gia";
import { ChonMonCombo, type Suat } from "./chon-mon-combo";
import type { Combo } from "./danh-sach-combo";
import { loiMenu, oLoiMenu, useAnCombo, useCapNhatCombo, useHienCombo, useDatPhuThuCombo, type GoiYMuc } from "./du-lieu-danh-muc-combo";
import { useKhoaGioBan, type Mon } from "./du-lieu-san-pham";
import type { NhomTopping } from "./du-lieu-topping";
import { FormPhan, OChu, type Hong, type LoiO } from "./form-phan";
import { FormAnhCombo } from "./form-anh-combo";
import { AnhSanPham } from "./anh-san-pham";
import { vienRo } from "./khung-trang";
import { ngayCuaMoc } from "./du-lieu-hom-nay";
import { ngayDu } from "./khoi-ngay";
import { tienGia } from "./du-lieu-menu-gia";
import { NhomDaGo } from "./nhom-da-go";

const laTien = (s: string) => /^\d+$/.test(s) && Number.isSafeInteger(Number(s));
type NguonMuc = { data?: GoiYMuc; luc: number; loi: boolean; docLai: () => void };
type Phan = { khoa: boolean; daLuu: boolean; luuXong: () => void };

function PhanMonGia({ c, mon, khoa, daLuu, luuXong, ghi }: { c: Combo; mon: Mon[]; ghi: () => void } & Phan) {
  const luu = useCapNhatCombo(c.menu_combo_id);
  const [ten, setTen] = useState(c.name), [gia, setGia] = useState(String(c.price_vnd));
  const [suat, setSuat] = useState<Suat[]>(() => c.items.map((i) => ({ id: i.menu_item_id, ten: i.item_name, sl: i.quantity, ngung: i.discontinued })));
  const xet = (): LoiO => ({ ...(ten.trim() ? {} : { name: "Combo phải có tên." }), ...(laTien(gia) && Number(gia) > 0 ? {} : { price_vnd: "Ghi giá combo bằng số, từ 1đ trở lên." }), ...(suat.length ? {} : { items: "Chọn ít nhất một món." }) });
  async function gui(reason: string): Promise<Hong | void> {
    const r = await luu.mutateAsync({ name: ten.trim(), price_vnd: Number(gia), items: suat.map((s) => ({ menu_item_id: s.id, quantity: s.sl })), reason });
    if (r.ok) { luuXong(); return; }
    const [o, so] = (oLoiMenu(r.failure) ?? "").split("."), loi = loiMenu(r.failure), s = suat[Number(so)];
    return { o, loi: o === "items" && s ? `${s.ten}: ${loi}` : loi };
  }
  return <FormPhan ten={`Cập nhật ${c.name}`} nut="Lưu tên, giá và món" cacO={["name", "price_vnd", "items"]} xet={xet} gui={gui} khoa={khoa} daLuu={daLuu}>{(loi) => <>
    <OChu nhan="Tên combo" o="name" loi={loi} maxLength={100} value={ten} onChange={(e) => setTen(e.target.value)} />
    <OChu so nhan="Giá combo, chưa cộng phụ thu (đồng)" o="price_vnd" loi={loi} value={gia} onChange={(e) => setGia(e.target.value.trim())} />
    <p className="text-sm text-muted-foreground tabular-nums">Giá {tienGia(c.price_vnd)} đặt từ ngày {ngayDu(ngayCuaMoc(c.price_set_at))}.</p>
    <ChonMonCombo suat={suat} setSuat={(v) => { setSuat(v); ghi(); }} mon={mon} loi={loi.items} /></>}</FormPhan>;
}

type O = { key: string; menu_item_id: number; menu_option_id: number; hienCo?: number };
function PhanPhuThu({ c, nhom, nguon, khoa, daLuu, luuXong, ghi }: { c: Combo; nhom: NhomTopping[]; nguon: NguonMuc; ghi: () => void } & Phan) {
  const luu = useDatPhuThuCombo(c.menu_combo_id);
  const [moLuc] = useState(() => Date.now());
  // Chỉ giữ ô đã sửa; ô khác theo mức đang có của combo.
  const [muc, setMuc] = useState<Record<string, string>>({});
  const [bao, setBao] = useState("");
  const cot = c.items.filter((m) => nhom.some((g) => g.menu_item_ids.includes(m.menu_item_id)));
  const dong = nhom.filter((g) => cot.some((m) => g.menu_item_ids.includes(m.menu_item_id))).flatMap((g) => g.options.filter((o) => o.hidden_at === null).map((o) => ({ g, o })));
  const oCua = (g: NhomTopping, optionId: number, m: Combo["items"][number]): O | null => g.menu_item_ids.includes(m.menu_item_id) ? { key: `${m.menu_item_id}-${optionId}`, menu_item_id: m.menu_item_id, menu_option_id: optionId,
    hienCo: m.surcharges.find((s) => s.menu_option_id === optionId)?.surcharge_vnd } : null;
  const cacO = dong.flatMap(({ g, o }) => cot.flatMap((m) => oCua(g, o.menu_option_id, m) ?? []));
  const giaTri = (o: O) => muc[o.key] ?? (o.hienCo === undefined ? "" : String(o.hienCo));
  const doi = cacO.filter((o) => giaTri(o) !== "" && Number(giaTri(o)) !== o.hienCo);
  if (cacO.length === 0) return <p>Các món của combo này không có lựa chọn nào để đặt phụ thu.</p>;
  const mucLe = !nguon.loi && nguon.luc >= moLuc ? nguon.data : undefined;
  function layMucLe() {
    const moi = Object.fromEntries(cacO.flatMap((o) => { const s = mucLe?.items.find((x) => x.menu_item_id === o.menu_item_id)?.surcharges.find((x) => x.menu_option_id === o.menu_option_id); return s ? [[o.key, String(s.surcharge_vnd)]] : []; }));
    const khac = cacO.filter((o) => moi[o.key] !== undefined && Number(moi[o.key]) !== o.hienCo).length;
    setMuc({ ...muc, ...moi });
    if (khac) ghi();
    setBao(khac ? `Đã điền mức của món lẻ, ${khac} ô khác mức đang dùng. Soát rồi bấm lưu, chưa có gì được ghi.` : "Combo đang dùng đúng mức của món lẻ.");
  }
  const xet = (): LoiO => { const l: LoiO = Object.fromEntries(cacO.filter((o) => giaTri(o) !== "" && !laTien(giaTri(o))).map((o) => [o.key, "Ghi số đồng, từ 0 trở lên."]));
    return Object.keys(l).length || doi.length ? l : { chung: "Chưa đổi mức nào." }; };
  async function gui(reason: string): Promise<Hong | void> {
    const r = await luu.mutateAsync({ reason, surcharges: doi.map((o) => ({ menu_item_id: o.menu_item_id, menu_option_id: o.menu_option_id, surcharge_vnd: Number(giaTri(o)) })) });
    if (!r.ok) { const [o, so] = (oLoiMenu(r.failure) ?? "").split("."); return { o: o === "surcharges" ? doi[Number(so)]?.key : o, loi: loiMenu(r.failure) }; }
    setMuc({}); setBao(""); luuXong();
  }
  const luoi = { gridTemplateColumns: `minmax(5.5rem,1.3fr) repeat(${cot.length},minmax(4.25rem,1fr))` };
  return <FormPhan ten={`Đặt phụ thu ${c.name}`} nut="Lưu phụ thu" cacO={cacO.map((o) => o.key)} xet={xet} gui={gui} khoa={khoa} daLuu={daLuu}>{(loi) => <>
    <p className="text-sm text-muted-foreground">Mức cộng vào giá combo cho mỗi suất chọn lựa chọn ấy. Ô trống là chưa đặt, máy cộng 0đ.</p>
    <Button type="button" variant="outline" className="min-h-11" disabled={!mucLe && !nguon.loi} onClick={() => mucLe ? layMucLe() : nguon.docLai()}>{nguon.loi ? "Chưa đọc được mức của món lẻ, đọc lại" : mucLe ? "Lấy mức của món lẻ" : "Đang đọc mức của món lẻ…"}</Button>
    {bao && <p role="status">{bao}</p>}
    <div role="table" aria-label="Phụ thu mỗi suất" data-cuon className="overflow-x-auto text-sm"><div className="min-w-fit divide-y">
      <div role="row" className="grid items-end gap-2 pb-2" style={luoi}><span role="columnheader">Lựa chọn</span>{cot.map((m) => <span role="columnheader" key={m.menu_item_id} className="text-right font-semibold [overflow-wrap:anywhere]">{m.item_name} <span className="block font-normal">{m.quantity} suất</span></span>)}</div>
      {dong.map(({ g, o }) => <div role="row" key={o.menu_option_id} className="grid items-start gap-2 py-2" style={luoi}>
        <span role="rowheader" className="pt-1 [overflow-wrap:anywhere]"><b className="font-medium">{o.name}</b><span className="block text-muted-foreground">{g.name}</span></span>
        {cot.map((m) => { const x = oCua(g, o.menu_option_id, m); if (!x) return <span role="cell" key={m.menu_item_id} className="pt-3 text-right text-muted-foreground">không có</span>;
          return <span role="cell" key={x.key} className="text-right"><Input inputMode="numeric" className="h-11 px-2 text-right text-base md:text-base" aria-label={`${o.name} cho ${m.item_name} (đồng)`} aria-invalid={!!loi[x.key]}
            value={giaTri(x)} onChange={(e) => setMuc({ ...muc, [x.key]: e.target.value.trim() })} />
            {loi[x.key] ? <span className="text-destructive">{loi[x.key]}</span> : giaTri(x) === "" && <span className="text-muted-foreground">chưa đặt, đang cộng 0đ</span>}</span>; })}
      </div>)}</div></div></>}</FormPhan>;
}

export function NganSuaCombo({ c, mon, nhom, loiNhom, goiY, anhVersion, vuaHien = false, dong }: { c: Combo; mon: Mon[]; nhom?: NhomTopping[]; loiNhom: boolean; goiY: NguonMuc; anhVersion: number; vuaHien?: boolean; dong: () => void }) {
  const giu = useGiuPhanDangGhi();
  // Combo chưa bán thì khách chưa thấy, nên giờ bán không khoá gì.
  const soan = c.hidden_at !== null && c.first_sold_at === null, khoaGio = useKhoaGioBan();
  const gioBan = soan ? false : khoaGio;
  const [daLuu, setDaLuu] = useState<string[]>([]);
  const roi = () => giu.thu(dong);
  useNutLuiDong(true, roi);
  const phan = (ten: string) => ({ daLuu: daLuu.includes(ten), luuXong: () => { giu.sachPhan(ten); setDaLuu((x) => [...x.filter((t) => t !== ten), ten]); } });
  const ghi = (ten: string) => { giu.ghi(ten); setDaLuu((x) => x.filter((t) => t !== ten)); };
  const vung = (ten: string) => { const v = giu.vungCua(ten); return { ...v, onChange: () => ghi(ten) }; };
  const nhac = gioBan === null ? "Tên, giá, món và phụ thu chỉ sửa được ngoài giờ bán." : gioBan ? "Đang giờ bán. Tên, giá, món và phụ thu sửa được sau 11:00. Ảnh thì sửa lúc nào cũng được." : "";
  const khoi = "space-y-3 border-t pt-4 first-of-type:border-t-0 first-of-type:pt-0";
  return <><NganDay open onOpenChange={(v) => { if (!v) roi(); }} tieuDe={`Sửa ${c.name}`} className={cn(vienRo, "sm:max-w-2xl")}><div className="space-y-5 text-base">
    {vuaHien && <p role="status" className="font-medium text-success">Combo đã hiện lại với giá {tienGia(c.price_vnd)}, đặt từ ngày {ngayDu(ngayCuaMoc(c.price_set_at))}. Xem giá còn đúng không.{c.items.some((m) => m.discontinued) &&
      ` Khách chưa thấy combo, vì ${c.items.filter((m) => m.discontinued).map((m) => m.item_name).join(", ")} đang ngừng bán.`}</p>}
    {nhac && <p role="status" className="rounded-xl bg-brand-soft p-3 text-brand-soft-foreground">{nhac}</p>}
    <section aria-label="Tên, giá và món" className={khoi} {...vung("mon")}><h3 className="text-xl font-semibold">Tên, giá và món</h3>
      <PhanMonGia c={c} mon={mon} khoa={gioBan === true} {...phan("mon")} ghi={() => ghi("mon")} /></section>
    <section aria-label="Phụ thu theo món" className={khoi} {...vung("phu-thu")}><h3 className="text-xl font-semibold">Phụ thu theo món</h3>
      {c.items.map((m) => <NhomDaGo key={m.menu_item_id} m={m} />)}
      {nhom ? <PhanPhuThu c={c} nhom={nhom} nguon={goiY} khoa={gioBan === true} {...phan("phu-thu")} ghi={() => ghi("phu-thu")} />
        : <p role="status">{loiNhom ? "Chưa đọc được lựa chọn phụ thu. Hãy đóng ngăn và đọc lại." : "Đang đọc lựa chọn phụ thu…"}</p>}</section>
    <section aria-label="Ảnh combo" className={khoi} {...vung("anh")}><h3 className="text-xl font-semibold">Ảnh combo</h3>{phan("anh").daLuu && <p role="status" className="font-medium text-success">Đã lưu</p>}
      <AnhSanPham ten={c.name} imageUrl={c.image_url} anhVersion={anhVersion} combo className="aspect-video w-full" chuAnh="text-sm" />
      <FormAnhCombo c={c} daLuu={phan("anh").luuXong} /></section>
    <CacLanDoiGia loai="combo" id={c.menu_combo_id} />
  </div></NganDay>{giu.hoi}</>;
}

export function NganAnCombo({ c, dong, bao }: { c: Combo; dong: () => void; bao: (chu: string) => void }) {
  const luu = useAnCombo(c.menu_combo_id);
  const giu = useGiuPhanDangGhi();
  const roi = () => giu.thu(dong);
  useNutLuiDong(true, roi);
  async function gui(reason: string): Promise<Hong | void> {
    const r = await luu.mutateAsync({ reason });
    if (!r.ok) return { o: oLoiMenu(r.failure), loi: loiMenu(r.failure) };
    giu.sach(); bao(`Đã ẩn combo ${r.data.name}.`); dong();
  }
  return <><NganDay open onOpenChange={(v) => { if (!v) roi(); }} tieuDe={`Ẩn ${c.name}`} className={vienRo}><div {...giu.vung} className="text-base">
    <FormPhan ten={`Ẩn ${c.name}`} nut="Ẩn combo" chiBamNut gui={gui} thoi={() => { giu.sach(); dong(); }}>{() => <p>Khách không gọi được combo này nữa. Đơn cũ giữ nguyên.</p>}</FormPhan>
  </div></NganDay>{giu.hoi}</>;
}

export function NganHienCombo({ c, dong, xong }: { c: Combo; dong: () => void; xong: () => void }) {
  const luu = useHienCombo(c.menu_combo_id);
  const giu = useGiuPhanDangGhi();
  const roi = () => giu.thu(dong);
  useNutLuiDong(true, roi);
  async function gui(reason: string): Promise<Hong | void> {
    const r = await luu.mutateAsync({ reason });
    // Combo đang ẩn không đổi tên được, nên phải đổi tên cái đang hiện.
    if (!r.ok) return r.failure.kind === "rejected" && r.failure.code === "menu_combo_name_taken"
      ? { loi: `Đang có combo khác cũng tên ${c.name}. Đổi tên hoặc ẩn combo ấy trước, rồi hiện lại combo này.` } : { o: oLoiMenu(r.failure), loi: loiMenu(r.failure) };
    giu.sach(); xong();
  }
  return <><NganDay open onOpenChange={(v) => { if (!v) roi(); }} tieuDe={`Hiện lại ${c.name}`} className={vienRo}><div {...giu.vung} className="text-base">
    <FormPhan ten={`Hiện lại ${c.name}`} nut="Hiện lại combo" gui={gui} thoi={() => { giu.sach(); dong(); }}>{() => <p>Combo hiện lại với món, phụ thu, ảnh như cũ và giá {tienGia(c.price_vnd)}, đặt từ ngày {ngayDu(ngayCuaMoc(c.price_set_at))}.</p>}</FormPhan>
  </div></NganDay>{giu.hoi}</>;
}
