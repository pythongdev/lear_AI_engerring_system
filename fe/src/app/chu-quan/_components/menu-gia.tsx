"use client";
// Menu & giá (P4-05, dựng lại SMN-11): một bảng đủ món lẻ và combo khách đang thấy, mỗi món một dòng, cột là mức khách hay trả.
// Mọi số do backend tính; màn chỉ gom lựa chọn cùng giá vào một cột, loại nhân có giá riêng thì thêm dòng.
import Link from "next/link";
import { useCallback, useId, useState, type ReactNode } from "react";
import { useIsFetching } from "@tanstack/react-query";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";
import { BiaTrang } from "./bia-trang";
import { useCombo, useGoiYMuc } from "./du-lieu-danh-muc-combo";
import { khoaMenuGia, tienGia, useMenuChuaBan, useMenuGia, useNhomGia, type MonGia } from "./du-lieu-menu-gia";
import { useSanPham } from "./du-lieu-san-pham";
import { baMuc, dongGiaMon, useGiaCombo, type TenMuc } from "./gia-theo-nhan";
import { leChu, vienRo } from "./khung-trang";
import { KhoiXemGia } from "./khoi-xem-gia";
import { NganDoiGia } from "./ngan-doi-gia";
import { NganSuaCombo } from "./ngan-sua-combo";

type Dong = { ten: string; gia: Partial<Record<TenMuc, number>> };
type MucBang = { id: string; ten: string; dong: Dong[]; mo: () => void; chu?: ReactNode };
type Cot = { ma: TenMuc; ten: string }[];
const so = (n: number) => tienGia(n).slice(0, -1);

function BangGia({ ten, phu, cot, muc }: { ten: string; phu: ReactNode; cot: Cot; muc: MucBang[] }) {
  const id = useId();
  // Từ trang Sản phẩm sang (`#mon-<mã>`): bảng đọc xong mới có dòng, nên cuộn tới và mở ngăn khi dòng hiện ra, một lần.
  const toi = useCallback((el: HTMLTableRowElement | null) => {
    if (!el || window.location.hash !== `#${el.id}`) return;
    window.history.replaceState(window.history.state, "", window.location.pathname);
    el.scrollIntoView?.({ block: "center" });
    el.querySelector("button")?.click();
  }, []);
  return <section aria-labelledby={id} className="min-w-0"><div className="flex flex-wrap items-baseline gap-x-2 px-2 py-2"><h2 id={id} className="text-xl font-semibold">{ten}</h2><p className="text-sm text-muted-foreground">{phu}</p></div>
    <table aria-labelledby={id} className="w-full table-fixed border-y bg-card"><colgroup><col />{cot.map((c) => <col key={c.ma} className="w-[4.25rem] sm:w-24" />)}</colgroup>
      <thead><tr className="border-b text-sm"><th scope="col" className="p-2 text-left font-medium">Tên</th>{cot.map((c) => <th key={c.ma} scope="col" className={cn("px-1 py-2 text-right font-medium last:pr-2", c.ma === "macDinh" && "bg-brand-soft text-brand-soft-foreground")}>{c.ten}</th>)}</tr></thead>
      <tbody>{muc.flatMap((m) => m.dong.map((d, i) => <tr key={`${m.id}-${d.ten}`} id={i === 0 ? m.id : undefined} ref={i === 0 ? toi : undefined}
        className="relative scroll-mt-20 border-b transition-colors last:border-0 hover:bg-muted/60 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring">
        <th scope="row" className="h-12 px-2 py-1.5 text-left font-semibold [overflow-wrap:anywhere]">{i === 0
          ? <button type="button" onClick={m.mo} className="min-h-11 w-full text-left outline-none after:absolute after:inset-0 after:content-['']">{m.ten}</button> : <span className="font-normal">{m.ten}, {d.ten}</span>}</th>
        {m.chu && i === 0 ? <td colSpan={cot.length} className="px-2 text-right">{m.chu}</td>
          : cot.map((c) => <td key={c.ma} className={cn("px-1 text-right tabular-nums last:pr-2", c.ma === "macDinh" && "bg-brand-soft font-semibold text-brand-soft-foreground")}>{d.gia[c.ma] === undefined ? <span aria-label="không có">–</span> : so(d.gia[c.ma]!)}</td>)}
      </tr>))}</tbody></table></section>;
}

export function TrangMenuGia() {
  const menu = useMenuGia(), nhom = useNhomGia(), sanPham = useSanPham(), combo = useCombo(), goiY = useGoiYMuc(), giaCombo = useGiaCombo(), chuaBan = useMenuChuaBan();
  const dangDoc = useIsFetching({ predicate: (q) => khoaMenuGia.some((k) => q.queryKey[0] === k[0]) }) > 0;
  const [thongBao, bao] = useState<string | null>(null);
  const [mo, setMo] = useState<{ loai: "mon" | "combo"; id: number } | null>(null);
  const mons = sanPham.data ? [...sanPham.data.categories.flatMap((c) => c.items), ...sanPham.data.uncategorized_items] : undefined;
  const items = menu.data?.items ?? [], soan = chuaBan.data?.items ?? [], combos = menu.data?.combos ?? [];
  const mau = [...items, ...soan, ...combos.flatMap((c) => c.items)].map((m) => baMuc(m.option_groups)).filter((m) => m.chay || m.nhieu);
  const cot = (["chay", "macDinh", "nhieu"] as const).flatMap((ma) => { const ten = mau.map((m) => m[ma]?.ten).find(Boolean); return ten ? [{ ma, ten }] : ma === "macDinh" ? [{ ma, ten: "Giá" }] : []; });
  const mucMon = (ds: MonGia[]): MucBang[] => ds.map((m) => {
    const dong = dongGiaMon(m), g = dong[0].gia, motGia = g.chay === undefined && g.nhieu === undefined;
    const chu = !motGia || cot.length === 1 ? undefined : g.macDinh === undefined ? "chưa có giá" : g.macDinh === 0 ? "không tính tiền" : <><b className="tabular-nums">{so(g.macDinh)}</b> một giá</>;
    return { id: `mon-${m.menu_item_id}`, ten: m.item_name, dong, chu, mo: () => { bao(null); setMo({ loai: "mon", id: m.menu_item_id }); } };
  });
  const suaCombo = (id: number) => { bao(null); void goiY.refetch(); setMo({ loai: "combo", id }); };
  const mucCombo: MucBang[] = combos.map((c) => {
    const g = giaCombo.theoCombo.get(c.menu_combo_id);
    return { id: `combo-${c.menu_combo_id}`, ten: c.name, mo: () => suaCombo(c.menu_combo_id),
      dong: g ? [{ ten: "", gia: { chay: g.chay?.gia, macDinh: g.macDinh?.gia, nhieu: g.nhieu?.gia } }, ...g.rieng.map((r) => ({ ten: r.ten, gia: { macDinh: r.macDinh, nhieu: r.nhieu } }))] : [{ ten: "", gia: {} }],
      chu: g ? undefined : `${so(c.price_vnd)} giá đặt` };
  });
  const cong = (nhom.data?.option_groups ?? []).flatMap((g) => g.options.filter((o) => o.hidden_at === null && o.surcharge_vnd > 0));
  const mucCong = [...new Set(cong.map((o) => o.surcharge_vnd))].map((v) => ({ v, ten: cong.filter((o) => o.surcharge_vnd === v).map((o) => o.name).join(", ") }));
  const monMo = mo?.loai === "mon" ? [...items, ...soan].find((m) => m.menu_item_id === mo.id) : undefined;
  const comboMo = mo?.loai === "combo" ? combo.data?.combos.find((c) => c.menu_combo_id === mo.id) : undefined;
  const dong = () => setMo(null);
  const docLai = () => { for (const q of [menu, chuaBan, nhom, sanPham, combo, goiY]) void q.refetch(); giaCombo.docLai(); };
  return <div className={cn("mx-auto w-full min-w-0 max-w-[1240px] space-y-4 pb-6", vienRo)}>
    <BiaTrang anh="/images/san-pham/bia-menu-gia.webp" ten="Menu &amp; giá" phu="Đúng những gì khách phải trả, tính bằng đồng" />
    <div className={cn("flex flex-wrap items-center gap-2", leChu)}><Button asChild variant="outline" className="min-h-11"><a href="/dat-mon" target="_blank" rel="noopener">Xem như khách<span className="sr-only"> (mở thẻ mới)</span></a></Button>
      <Button variant="outline" className="min-h-11" disabled={dangDoc} onClick={docLai}>Đọc lại menu</Button></div>
    <KhoiTrangThaiDoc dangTaiLanDau={menu.isPending} chuTai="Đang tải menu…"
      khungXuong={<div aria-hidden className="h-40 animate-pulse rounded-xl bg-muted" />} classNameTai="space-y-3"
      loi={menu.isError ? <>Chưa đọc được menu.{menu.data ? ` Đang hiện bản đọc trước, lúc ${new Date(menu.dataUpdatedAt).toLocaleTimeString("vi-VN")}.` : " Hãy thử đọc lại."}</> : undefined} />
    <KhoiTrangThaiDoc dangCapNhat={!!menu.data && dangDoc} chuCapNhat="Đang cập nhật…" />
    {thongBao && <p role="status" className={cn("font-medium text-success", leChu)}>{thongBao}</p>}
    <KhoiXemGia sua={suaCombo} suaDuoc={!!mons && !!combo.data} />
    {menu.data && <div className="grid items-start gap-x-6 gap-y-4 lg:grid-cols-2">
      <div className="min-w-0 space-y-4">{items.length === 0 ? <p className={leChu}>Chưa có món đang bán.</p> : <BangGia ten="Món lẻ" phu="chạm vào món để đổi giá gốc" cot={cot} muc={mucMon(items)} />}
        {soan.length > 0 && <BangGia ten="Món chưa bán" phu="khách chưa thấy, bắt đầu bán ở Sản phẩm" cot={cot} muc={mucMon(soan)} />}
        {chuaBan.isError && <p role="alert" className={leChu}>Chưa đọc được món chưa bán.</p>}
        <section aria-label="Phụ thu món lẻ" className={cn("space-y-2", leChu)}><div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Phụ thu món lẻ</h2><p className="text-sm text-muted-foreground">mỗi phần nhận nhân</p></div>
          <Button asChild variant="outline" className="min-h-11"><Link href="/chu-quan/topping">Sửa ở Topping</Link></Button></div>
          {nhom.isError ? <p role="alert">Chưa đọc được nhóm lựa chọn.</p> : <ul>{mucCong.map((m) => <li key={m.v} className="flex justify-between gap-3 py-1"><span>{m.ten}</span><span className="tabular-nums">+{tienGia(m.v)}</span></li>)}</ul>}</section></div>
      <div className="min-w-0">{combos.length > 0 && <BangGia ten="Combo" phu="giá đặt riêng, chạm để sửa combo" cot={cot} muc={mucCombo} />}
        {giaCombo.loi && !menu.isError && <p role="alert" className={leChu}>Chưa đọc được giá theo nhân của combo, bảng đang hiện giá đặt.</p>}</div>
    </div>}
    {monMo && <NganDoiGia key={monMo.menu_item_id} ten={monMo.item_name} mon={mons?.find((m) => m.menu_item_id === monMo.menu_item_id)} loiMon={sanPham.isError} dong={dong} bao={bao} />}
    {mo?.loai === "combo" && !comboMo && combo.isError && <p role="alert" className={leChu}>Chưa đọc được combo này để sửa. Hãy đọc lại menu.</p>}
    {comboMo && mons && <NganSuaCombo key={comboMo.menu_combo_id} c={comboMo} mon={mons} nhom={nhom.data?.option_groups} loiNhom={nhom.isError} anhVersion={combo.dataUpdatedAt} dong={dong}
      goiY={{ data: goiY.data, luc: goiY.dataUpdatedAt, loi: goiY.isError, docLai: () => void goiY.refetch() }} />}
  </div>;
}
