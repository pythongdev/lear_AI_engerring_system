"use client";
// Thêm món ba bước: Món, Bếp làm, Soát lại (SMN-01, ADR-190 điểm 2). Một lệnh khai đủ thành phần, trạm và nhóm lựa chọn, nên không có lúc
// nào món bán được mà bếp chưa thấy. Giá khách trả là số GET /menu đọc lại sau khi lưu; màn không tự nhân.

import { useId, useRef, useState, type FormEvent } from "react";
import { Minus, Plus, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NganDay } from "@/components/shared/ngan-day";
import type { components } from "@/lib/api/schema";
import { ChonTram, tenCacTram, type MaTram } from "./chon-tram";
import { tienGia, useNhomGia } from "./du-lieu-menu-gia";
import { NutBatDauBan } from "./bat-dau-ban";
import { GiaChuaBan } from "./ngan-mon";
import { loiSanPham, oBiTuChoi, useBanLai, useThemMon, type DanhSachMon, type Mon } from "./du-lieu-san-pham";
import { FormAnhSanPham } from "./form-anh-san-pham";
import { vienRo } from "./khung-trang";
import { ThanhBuoc } from "./thanh-buoc";

type Nhom = components["schemas"]["OptionGroupAdmin"];
type ThanhPhanCo = Mon["components"][number];
type Phan = { id: number | null; ten: string; gia: number; nhan: boolean; tram: MaTram[]; sl: number };
type Loi = Partial<Record<"name" | "menu_category_id" | "components" | "tpTen" | "tpGia" | "tpTram" | "option_group_ids", string>>;
const moiTrong = { ten: "", gia: "", nhan: false, tram: [] as MaTram[] };
const cungTen = (a: string, b: string) => a.trim().toLocaleLowerCase("vi") === b.trim().toLocaleLowerCase("vi");

/** Nhóm chỉ hiện sau một lựa chọn mà không nhóm nào đi cùng chứa lựa chọn ấy: khách sẽ không bao giờ thấy nó. */
function nhomKhongHien(cac: Nhom[], chon: number[]) {
  const co = cac.filter((g) => chon.includes(g.option_group_id));
  return co.find((g) => g.prerequisite_option_ids.length > 0 && !co.some((k) => k !== g &&
    k.options.some((o) => !o.hidden_at && g.prerequisite_option_ids.includes(o.menu_option_id))));
}

export function FormThemMon({ categories, mons, daThem, daLuuAnh }: {
  categories: DanhSachMon["categories"]; mons: Mon[]; daThem: () => void; daLuuAnh: (ten: string) => void;
}) {
  const [mo, setMo] = useState(false);
  const [lan, setLan] = useState(0);
  return <>
    <Button className="min-h-11 bg-brand px-4 text-base text-brand-foreground hover:bg-brand/90" onClick={() => { setLan((n) => n + 1); setMo(true); }}>Thêm món</Button>
    {mo && <Ngan key={lan} categories={categories} mons={mons} daThem={daThem} daLuuAnh={daLuuAnh} dong={() => setMo(false)} themNua={() => setLan((n) => n + 1)} />}
  </>;
}

function Ngan({ categories, mons, daThem, daLuuAnh, dong, themNua }: {
  categories: DanhSachMon["categories"]; mons: Mon[]; daThem: () => void; daLuuAnh: (ten: string) => void; dong: () => void; themNua: () => void;
}) {
  const id = useId();
  const luu = useThemMon();
  const nhom = useNhomGia();
  const chot = useRef(false);
  const [buoc, setBuoc] = useState(0);
  const [name, setName] = useState("");
  const [dm, setDm] = useState(categories.length === 1 ? String(categories[0].menu_category_id) : "");
  const [phan, setPhan] = useState<Phan[]>([]);
  const [kieu, setKieu] = useState<"co" | "moi">("co");
  const [moi, setMoi] = useState(moiTrong);
  // null = chủ quán chưa tự tích gì, form theo gợi ý; tích một ô là từ đó theo chủ quán.
  const [tuChon, setTuChon] = useState<number[] | null>(null);
  const [loi, setLoi] = useState<Loi>({});
  const [thongBao, setThongBao] = useState<string | null>(null);
  const [xong, setXong] = useState<{ id: number; ten: string } | null>(null);

  const dangCo = [...new Map(mons.flatMap((m) => m.components).map((c) => [c.menu_component_id, c] as const)).values()];
  const conLai = dangCo.filter((c) => !phan.some((p) => p.id === c.menu_component_id));
  const coNhan = phan.some((p) => p.nhan);
  const cacNhom = nhom.data?.option_groups ?? [];
  // Gợi ý: nhóm mà các món nhận nhân đang mang, tức Nhân và Lượng nhân. Đọc từ dữ liệu, không so tên nhóm.
  const monNhan = mons.filter((m) => m.components.some((c) => c.takes_filling)).map((m) => m.menu_item_id);
  const goiY = coNhan ? cacNhom.filter((g) => g.menu_item_ids.some((m) => monNhan.includes(m))).map((g) => g.option_group_id) : [];
  const chonNhom = tuChon ?? goiY;

  function xetMon() {
    const l: Loi = {};
    if (!name.trim()) l.name = "Món phải có tên.";
    else if (mons.some((m) => cungTen(m.item_name, name))) l.name = "Đã có món tên này. Món đã ngừng thì bấm Bán lại.";
    if (!dm) l.menu_category_id = "Chọn danh mục.";
    setLoi(l);
    return Object.keys(l).length === 0;
  }
  // Sửa ô nào thì lời báo sai của ô ấy hết đúng, bỏ ngay.
  const ghiMoi = (m: typeof moiTrong) => {
    setLoi((l) => ({ ...l, tpTen: m.ten === moi.ten ? l.tpTen : undefined, tpGia: m.gia === moi.gia ? l.tpGia : undefined, tpTram: m.tram === moi.tram ? l.tpTram : undefined }));
    setMoi(m);
  };
  // Trả danh sách mới, hoặc null khi ô nào đó còn sai.
  function gopMoi(): Phan[] | null {
    const l: Loi = {};
    if (!moi.ten.trim()) l.tpTen = "Phải có tên.";
    else if (dangCo.some((c) => cungTen(c.component_name, moi.ten)) || phan.some((p) => cungTen(p.ten, moi.ten)))
      l.tpTen = "Bếp đang làm thứ này rồi, chọn ở Thứ bếp đang làm.";
    if (!/^\d+$/.test(moi.gia) || !Number.isSafeInteger(Number(moi.gia))) l.tpGia = "Ghi giá gốc bằng số, không tính tiền thì ghi 0.";
    if (moi.tram.length === 0) l.tpTram = "Chọn ít nhất một trạm, không thì bếp không thấy việc.";
    setLoi(l);
    if (Object.keys(l).length > 0) return null;
    const ds = [...phan, { id: null, ten: moi.ten.trim(), gia: Number(moi.gia), nhan: moi.nhan, tram: moi.tram, sl: 1 }];
    setPhan(ds); setMoi(moiTrong); setKieu("co");
    return ds;
  }
  function themCo(ma: string) {
    const c = conLai.find((x) => String(x.menu_component_id) === ma);
    if (!c) return;
    setPhan([...phan, { id: c.menu_component_id, ten: c.component_name, gia: c.base_price_vnd, nhan: c.takes_filling, tram: c.station_codes, sl: 1 }]);
    setLoi({});
  }
  function tiep() {
    setThongBao(null);
    if (buoc === 0) { if (xetMon()) setBuoc(1); return; }
    // Đang gõ dở một thứ mới mà bấm Tiếp thì cho nó vào món luôn, không lặng lẽ bỏ.
    const doDang = kieu === "moi" && (moi.ten.trim() !== "" || moi.gia !== "" || moi.tram.length > 0);
    const ds = doDang ? gopMoi() : phan;
    if (!ds) return;
    if (ds.length === 0) { setLoi({ components: "Chọn ít nhất một thứ bếp phải làm." }); return; }
    setLoi({}); setBuoc(2);
  }
  async function gui() {
    if (chot.current) return;
    const khuat = nhomKhongHien(cacNhom, chonNhom);
    if (coNhan && chonNhom.length === 0) { setLoi({ option_group_ids: "Món có phần nhận nhân nên phải cho khách chọn nhân." }); return; }
    if (khuat) { setLoi({ option_group_ids: `${khuat.name} chỉ hiện sau khi khách chọn ở nhóm khác. Tích thêm nhóm ấy.` }); return; }
    chot.current = true;
    setLoi({}); setThongBao(null);
    try {
      const r = await luu.mutateAsync({ name: name.trim(), menu_category_id: Number(dm), option_group_ids: chonNhom,
        components: phan.map((p) => p.id !== null ? { menu_component_id: p.id, quantity: p.sl }
          : { name: p.ten, base_price_vnd: p.gia, quantity: p.sl, takes_filling: p.nhan, station_codes: p.tram }) });
      if (r.ok) { daThem(); setXong({ id: r.data.menu_item_id, ten: r.data.name }); return; }
      const message = loiSanPham(r.failure), o = oBiTuChoi(r.failure);
      const ma = r.failure.kind === "rejected" ? r.failure.code : "";
      if (o === "name") { setLoi({ name: message }); setBuoc(0); }
      else if (o === "menu_category_id" || ma.startsWith("menu_category_")) { setLoi({ menu_category_id: message }); setBuoc(0); }
      else if (o?.startsWith("components") || ma.startsWith("menu_component_")) {
        const p = phan[Number(o?.split(".")[1])];
        setLoi({ components: p ? `${p.ten}: ${message}` : message }); setBuoc(1);
      } else if (o === "option_group_ids") setLoi({ option_group_ids: message });
      else setThongBao(message);
    } finally { chot.current = false; }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (buoc === 2) void gui(); else tiep();
  }
  const oNhap = (o: keyof Loi, nhan: string, value: string, doi: (v: string) => void, so = false) => <Field data-invalid={!!loi[o]}>
    <FieldLabel htmlFor={`${id}-${o}`}>{nhan}</FieldLabel>
    <Input id={`${id}-${o}`} className="h-11 text-base md:text-base" inputMode={so ? "numeric" : undefined} maxLength={so ? undefined : 100} value={value}
      onChange={(e) => doi(e.target.value)} aria-invalid={!!loi[o]} aria-describedby={loi[o] ? `${id}-${o}-loi` : undefined} />
    {loi[o] && <FieldError id={`${id}-${o}-loi`}>{loi[o]}</FieldError>}
  </Field>;
  const chan = xong ? <><Button variant="outline" onClick={themNua}>Thêm món nữa</Button><Button onClick={dong}>Xong</Button></>
    : <><Button variant="outline" disabled={luu.isPending} onClick={() => { if (buoc === 0) dong(); else { setLoi({}); setBuoc(buoc - 1); } }}>{buoc === 0 ? "Thôi" : "Quay lại"}</Button>
      <Button type="submit" form={`${id}-form`} disabled={luu.isPending}>{buoc < 2 ? "Tiếp" : luu.isPending ? "Đang lưu…" : "Lưu món"}</Button></>;

  return <NganDay open onOpenChange={(v) => { if (!v) dong(); }} tieuDe="Thêm món" chan={chan} className={vienRo}>
    {xong ? <DaLuu mon={xong} daLuuAnh={daLuuAnh} /> : <form id={`${id}-form`} aria-label="Thêm món" onSubmit={submit} noValidate className="space-y-4 text-base">
      <ThanhBuoc buoc={buoc} ten={["Món", "Bếp làm", "Soát lại"]} />
      {buoc === 0 && <>
        {oNhap("name", "Tên món", name, setName)}
        <Field data-invalid={!!loi.menu_category_id}>
          <FieldLabel htmlFor={`${id}-dm`}>Danh mục</FieldLabel>
          <select id={`${id}-dm`} className="h-11 w-full rounded-md border border-input bg-background px-3 text-base" value={dm} onChange={(e) => setDm(e.target.value)}
            aria-invalid={!!loi.menu_category_id} aria-describedby={loi.menu_category_id ? `${id}-dm-loi` : undefined}>
            <option value="">Chọn danh mục</option>
            {categories.map((c) => <option key={c.menu_category_id} value={c.menu_category_id}>{c.name}</option>)}
          </select>
          {loi.menu_category_id && <FieldError id={`${id}-dm-loi`}>{loi.menu_category_id}</FieldError>}
        </Field>
      </>}
      {buoc === 1 && <BuocBep {...{ id, phan, setPhan, kieu, setKieu, moi, setMoi: ghiMoi, conLai, loi, themCo, oNhap }} gop={() => { gopMoi(); }} />}
      {buoc === 2 && <>
        <fieldset className="space-y-1" aria-describedby={loi.option_group_ids ? `${id}-nhom-loi` : undefined}>
          <legend className="text-base font-semibold">Khách được chọn</legend>
          {nhom.isPending && <p role="status">Đang đọc các nhóm lựa chọn…</p>}
          {nhom.isError && <p role="alert" className="text-destructive">Chưa đọc được các nhóm lựa chọn. <Button type="button" variant="outline" className="min-h-11" onClick={() => void nhom.refetch()}>Đọc lại</Button></p>}
          {cacNhom.map((g) => <label key={g.option_group_id} htmlFor={`${id}-g-${g.option_group_id}`} className="flex min-h-11 items-center gap-2">
            <Checkbox id={`${id}-g-${g.option_group_id}`} checked={chonNhom.includes(g.option_group_id)} disabled={luu.isPending} onCheckedChange={(v) => {
              setTuChon(cacNhom.map((x) => x.option_group_id).filter((x) => x === g.option_group_id ? v === true : chonNhom.includes(x))); setLoi({});
            }} />{g.name}</label>)}
          {loi.option_group_ids && <p id={`${id}-nhom-loi`} role="alert" className="text-sm text-destructive">{loi.option_group_ids}</p>}
          <p className="text-sm text-muted-foreground">{coNhan ? "Món có phần nhận nhân nên khách phải chọn được nhân." : "Món không nhận nhân nên khách không phải chọn nhân."}</p>
        </fieldset>
        <section className="space-y-2"><h3 className="font-semibold">Bếp sẽ thấy việc ở</h3>
          <ul className="space-y-2">{phan.map((p) => <li key={p.ten}>{p.sl} × {p.ten}<span className="block text-sm text-muted-foreground">{tenCacTram(p.tram)}</span></li>)}</ul>
        </section>
        <p className="text-sm text-muted-foreground">Lưu xong khách chưa thấy món này. Máy hiện giá từng lựa chọn để bạn soát, rồi bạn bấm Bắt đầu bán.</p>
      </>}
      {thongBao && <Alert role="alert"><AlertDescription>{thongBao}</AlertDescription></Alert>}
    </form>}
  </NganDay>;
}

function BuocBep({ id, phan, setPhan, kieu, setKieu, moi, setMoi, conLai, loi, themCo, oNhap, gop }: {
  id: string; phan: Phan[]; setPhan: (p: Phan[]) => void; kieu: "co" | "moi"; setKieu: (k: "co" | "moi") => void;
  moi: typeof moiTrong; setMoi: (m: typeof moiTrong) => void; conLai: ThanhPhanCo[]; loi: Loi; themCo: (ma: string) => void; gop: () => void;
  oNhap: (o: keyof Loi, nhan: string, value: string, doi: (v: string) => void, so?: boolean) => React.ReactNode;
}) {
  const doiSl = (i: number, sl: number) => setPhan(phan.map((p, k) => k === i ? { ...p, sl } : p));
  return <>
    {phan.length > 0 && <ul aria-label="Thành phần của món" className="space-y-2">{phan.map((p, i) => <li key={p.ten} className="flex flex-wrap items-center gap-2 rounded-xl bg-muted p-2">
      <span className="min-w-0 flex-1 basis-32 wrap-anywhere"><b>{p.ten}</b><small className="block text-sm">{tenCacTram(p.tram)}{p.nhan ? ", nhận nhân" : ""}</small></span>
      <span className="flex items-center">
        <Button type="button" variant="outline" className="size-11" aria-label={`Bớt ${p.ten}`} disabled={p.sl <= 1} onClick={() => doiSl(i, p.sl - 1)}><Minus aria-hidden="true" /></Button>
        <output aria-label={`Số lượng ${p.ten}`} className="min-w-8 text-center font-semibold">{p.sl}</output>
        <Button type="button" variant="outline" className="size-11" aria-label={`Thêm ${p.ten}`} onClick={() => doiSl(i, p.sl + 1)}><Plus aria-hidden="true" /></Button>
        <Button type="button" variant="ghost" className="size-11" aria-label={`Bỏ ${p.ten}`} onClick={() => setPhan(phan.filter((_, k) => k !== i))}><X aria-hidden="true" /></Button>
      </span>
    </li>)}</ul>}
    {loi.components && <p role="alert" className="text-sm text-destructive">{loi.components}</p>}
    <div role="group" aria-label="Thêm vào món" className="grid grid-cols-2 gap-2">{([["co", "Thứ bếp đang làm"], ["moi", "Thứ mới"]] as const).map(([k, t]) =>
      <Button key={k} type="button" variant={kieu === k ? "default" : "outline"} className="min-h-11 whitespace-normal" aria-pressed={kieu === k} onClick={() => setKieu(k)}>{t}</Button>)}</div>
    {kieu === "co" ? <Field>
      <FieldLabel htmlFor={`${id}-co`}>Thêm thứ bếp đang làm</FieldLabel>
      <select id={`${id}-co`} className="h-11 w-full rounded-md border border-input bg-background px-3 text-base" value="" onChange={(e) => themCo(e.target.value)}>
        <option value="">{conLai.length ? "Chọn" : "Đã chọn hết"}</option>
        {conLai.map((c) => <option key={c.menu_component_id} value={c.menu_component_id} disabled={c.station_codes.length === 0}>
          {c.component_name}, {c.station_codes.length === 0 ? "chưa có trạm" : tienGia(c.base_price_vnd)}</option>)}
      </select>
    </Field> : <div className="space-y-3 rounded-xl border p-3">
      {oNhap("tpTen", "Tên thứ mới", moi.ten, (ten) => setMoi({ ...moi, ten }))}
      {oNhap("tpGia", "Giá gốc, chưa có nhân (đồng)", moi.gia, (gia) => setMoi({ ...moi, gia }), true)}
      <ChonTram chon={moi.tram} doi={(tram) => setMoi({ ...moi, tram })} loi={loi.tpTram} />
      <label htmlFor={`${id}-nhan`} className="flex min-h-11 items-center gap-2">
        <Checkbox id={`${id}-nhan`} checked={moi.nhan} onCheckedChange={(v) => setMoi({ ...moi, nhan: v === true })} />Nhận nhân</label>
      <Button type="button" variant="outline" className="min-h-11 w-full" onClick={gop}>Cho vào món</Button>
    </div>}
  </>;
}

function DaLuu({ mon, daLuuAnh }: { mon: { id: number; ten: string }; daLuuAnh: (ten: string) => void }) {
  const lenBan = useBanLai(mon.id);
  const [daBan, setDaBan] = useState(false);
  const [anh, setAnh] = useState<"chua" | "mo" | "xong">("chua");
  return <div className="space-y-4 text-base">
    <p role="status">{daBan ? `Khách đã thấy ${mon.ten} trên menu.` : `Đã thêm món ${mon.ten}. Khách chưa thấy, món đang nằm ở ô Chưa bán.`}</p>
    {!daBan && <section className="space-y-2"><h3 className="font-semibold">Khách sẽ trả</h3><GiaChuaBan monId={mon.id} />
      <NutBatDauBan dangGui={lenBan.isPending} gui={() => lenBan.mutateAsync({})} loi={loiSanPham} xong={() => setDaBan(true)} /></section>}
    {anh === "chua" && <Button variant="outline" className="min-h-11" onClick={() => setAnh("mo")}>Thêm ảnh</Button>}
    {anh === "mo" && <div className="[&_button]:min-h-11 [&_input]:min-h-11 [&_input]:w-full [&_input:not([type=file])]:rounded-md [&_input:not([type=file])]:border [&_input:not([type=file])]:border-input [&_input:not([type=file])]:px-3">
      <FormAnhSanPham monId={mon.id} ten={mon.ten} daLuu={() => { setAnh("xong"); daLuuAnh(mon.ten); }} /></div>}
    {anh === "xong" && <p role="status">Đã lưu ảnh.</p>}
  </div>;
}
