"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { ChevronDown, Heart, ImagePlus, Minus, Pencil, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AnhSanPham } from "@/app/chu-quan/_components/anh-san-pham";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { doiSoLuong, guiDong, hienDong, useGhiYeuThich, type Bo, type Dong, type DongHien, type GiaNhom, type Menu } from "./du-lieu";
import { DemThanhPhanBo } from "./dem-thanh-phan";
import { LuaChonDanhSach } from "./lua-chon";
import { anhBo, OAnhBo } from "./anh-bo";

// Tên dòng: tên backend trả cùng dòng đã lưu (ADR-169); dòng đang soạn chưa có thì tra GET /menu.
export function tenDong(d: DongHien, menu: Menu) {
  return d.item_name ?? (d.menu_combo_id !== undefined ? menu.combos.find((m) => m.menu_combo_id === d.menu_combo_id)?.name
    : menu.items.find((m) => m.menu_item_id === d.menu_item_id)?.item_name) ?? "Món không còn trên thực đơn";
}

// Ảnh của dòng: đường backend trả cùng dòng đã lưu, kể cả món đã ngừng bán (ADR-171); null là chưa có ảnh, không tra
// thực đơn. Dòng đang soạn (không có trường) mới tra GET /menu.
export function anhDong(d: DongHien, menu: Menu) {
  if (d.image_url !== undefined) return d.image_url;
  return d.menu_combo_id !== undefined ? menu.combos.find((m) => m.menu_combo_id === d.menu_combo_id)?.image_url
    : menu.items.find((m) => m.menu_item_id === d.menu_item_id)?.image_url;
}

// Tên lựa chọn của một món (hay một suất): tên backend trả nếu có, không thì tra nhóm lựa chọn của món trên GET /menu.
function tenCacLuaChon(ids: number[], coTen: string[] | undefined, mon: { option_groups: Menu["items"][number]["option_groups"] } | undefined) {
  return ids.map((v, i) => coTen?.[i] ?? mon?.option_groups.flatMap((g) => g.options).find((o) => o.menu_option_id === v)?.option_name ?? "Lựa chọn không còn trên thực đơn");
}

// Dòng có giá backend bằng 0 hiện "Miễn phí"; tổng vẫn hiện số tiền (YEUTHICH-09). Chỉ đổi cách hiện, không tính giá.
export const tienDong = (v: number) => v === 0 ? "Miễn phí" : tien(v);

// Giá thực đơn chỉ để xem trong hộp; giá dòng và tổng vẫn dùng price-quotes.
export function giaMon(mon: Menu["items"][number]) {
  if (!mon.prices.length) return null;
  const min = Math.min(...mon.prices.map((p) => p.unit_price_vnd));
  if (mon.prices.every((p) => p.unit_price_vnd === 0)) return "Miễn phí";
  return `${mon.prices.every((p) => p.unit_price_vnd === min) ? "" : "từ "}${tien(min)}`;
}

export function MoTaDong({ dong: d, menu, thanhPhan = false }: { dong: DongHien; menu: Menu; thanhPhan?: boolean }) {
  const combo = menu.combos.find((c) => c.menu_combo_id === d.menu_combo_id);
  const monCua = (id: number) => menu.items.find((m) => m.menu_item_id === id) ?? combo?.items.find((m) => m.menu_item_id === id);
  return d.menu_combo_id !== undefined
    ? <ul className={thanhPhan ? "menu-ingredients" : "yt-description space-y-1"}>{d.portions?.map((p, i) => <li key={i}>{thanhPhan ? `×${p.quantity}` : `${p.quantity} ×`} {p.item_name ?? monCua(p.menu_item_id)?.item_name ?? "Món không còn trên thực đơn"}{p.option_ids.length > 0 && ` · ${tenCacLuaChon(p.option_ids, p.option_names, monCua(p.menu_item_id)).join(" · ")}`}</li>)}</ul>
    : <p className="yt-description">{tenCacLuaChon(d.option_ids ?? [], d.option_names, monCua(d.menu_item_id!)).join(" · ")}</p>;
}

// Một dòng chữ ngắn cho dạng Danh sách: lựa chọn của món lẻ, hay các phần của combo.
export function moTaNgan(d: DongHien, menu: Menu) {
  const combo = menu.combos.find((c) => c.menu_combo_id === d.menu_combo_id);
  const tenMon = (id: number) => menu.items.find((m) => m.menu_item_id === id) ?? combo?.items.find((m) => m.menu_item_id === id);
  return d.menu_combo_id !== undefined
    ? (d.portions ?? []).map((p) => `${p.quantity} × ${p.item_name ?? tenMon(p.menu_item_id)?.item_name ?? "Món không còn trên thực đơn"}`).join(" · ")
    : tenCacLuaChon(d.option_ids ?? [], d.option_names, tenMon(d.menu_item_id!)).join(" · ");
}

// YEUTHICHMOI-02: lựa chọn của món lẻ thành nhãn nhỏ (chỉ xem); món không có nhóm lựa chọn ghi "Không có lựa chọn".
export function NhanLuaChon({ dong: d, menu }: { dong: DongHien; menu: Menu }) {
  const ten = tenCacLuaChon(d.option_ids ?? [], d.option_names, menu.items.find((m) => m.menu_item_id === d.menu_item_id));
  return ten.length ? <ul className="yt-chips-xem" aria-label="Lựa chọn">{ten.map((t, i) => <li key={i}>{t}</li>)}</ul>
    : <p className="yt-description">Không có lựa chọn</p>;
}

export function ThanhPhanDong({ dong, menu }: { dong: DongHien; menu: Menu }) {
  const [mo, setMo] = useState(false); const id = useId();
  return <>
    <button type="button" className="menu-chip menu-details" aria-expanded={mo} aria-controls={id} onClick={() => setMo(!mo)}>Thành phần <ChevronDown aria-hidden="true" size={12} /></button>
    <div id={id} className="menu-panel" data-open={mo} aria-hidden={!mo} inert={!mo}><div>
      <MoTaDong dong={dong} menu={menu} thanhPhan />
    </div></div>
  </>;
}

export function Gia({ query, index }: { query: GiaNhom; index?: number }) {
  const value = index === undefined ? query.data?.total_vnd : query.data?.lines[index]?.line_total_vnd;
  return <div className="yt-price min-w-0"><p className="break-words font-semibold">{query.error ? query.error.message : query.isFetching || query.isPending ? "Đang tính giá…" : value !== undefined ? (index === undefined ? tien(value) : tienDong(value)) : "Chưa tính được giá."}</p>
    {query.error && <Button type="button" variant="outline" className="mt-1 min-h-11" onClick={() => void query.refetch()}>Thử lại giá</Button>}</div>;
}

type ThaoTac = { menu: Menu; moiDangNhap: () => void; them: (lines: Dong[], ten: string) => void };
export function TheDong({ dong, query, index, menu, moiDangNhap, them }: ThaoTac & { dong: Dong; query: GiaNhom; index: number }) {
  const api = useApi(); const ghi = useGhiYeuThich(moiDangNhap);
  const d = guiDong(dong), h = hienDong(dong); const ten = tenDong(h, menu);
  const mon = menu.items.find((m) => m.menu_item_id === dong.menu_item_id);
  const params = { path: { favourite_line_id: dong.favourite_line_id } };
  const sua = (quantity: number) => ghi.gui(() => call(api.PUT("/customer-accounts/current/favourites/{favourite_line_id}", { params, body: doiSoLuong(d, quantity, menu) })));
  return <article aria-label={ten} className="yt-favourite-card" data-available={dong.available}>
    <div className="yt-photo">
      <AnhSanPham ten={ten} combo={dong.menu_combo_id !== null} imageUrl={anhDong(h, menu)} className="yt-photo-image" />
      <Button variant="ghost" className="yt-heart" aria-label={`Bỏ ${ten} khỏi yêu thích`} disabled={ghi.busy}
        onClick={() => void ghi.gui(() => call(api.POST("/customer-accounts/current/favourites/{favourite_line_id}/removal", { params })))}><span><Heart aria-hidden="true" /></span></Button>
    </div>
    <div className="yt-body">
      <div className="yt-top"><h3>{ten}</h3>
        <span className="yt-line-badge" data-kind={!dong.available ? "off" : dong.menu_combo_id === null ? "mon" : "combo"}>
          {!dong.available ? "Tạm hết" : dong.menu_combo_id === null ? "Món lẻ" : "Combo"}
        </span>
      </div>
      {/* Món lẻ còn bán có nhóm lựa chọn: nút đổi lựa chọn (T-367) đã hiện lựa chọn đang chọn, nên không lặp nhãn. */}
      {dong.menu_combo_id !== null ? <ThanhPhanDong dong={h} menu={menu} />
        : !(dong.available && mon && mon.option_groups.length > 0) && <NhanLuaChon dong={h} menu={menu} />}
      {dong.available && mon && mon.option_groups.length > 0 && <LuaChonDanhSach groups={mon.option_groups} ids={d.option_ids ?? []} name={ten} disabled={ghi.busy} onChange={(option_ids) => void ghi.gui(() => call(api.PUT("/customer-accounts/current/favourites/{favourite_line_id}", { params, body: { ...d, option_ids } })))} />}
      <div className="yt-line-foot">
        {dong.available ? <Gia query={query} index={index} /> : <p className="yt-no-price">Không tính giá</p>}
        <div className="yt-line-quantity" role="group" aria-label={`Số lượng ${ten}`}>
          <Button variant="ghost" aria-label={`Giảm ${ten}`} disabled={ghi.busy || !dong.available || dong.quantity <= 1} onClick={() => void sua(dong.quantity - 1)}><Minus aria-hidden="true" /></Button>
          <output aria-label={`Số lượng ${ten}`} aria-live="polite">{dong.quantity}</output>
          <Button variant="ghost" aria-label={`Tăng ${ten}`} disabled={ghi.busy || !dong.available || dong.quantity >= 99} onClick={() => void sua(dong.quantity + 1)}><Plus aria-hidden="true" /></Button>
        </div>
      </div>
    </div>
    <Button variant={dong.available ? "outline" : "ghost"} className="yt-line-add" aria-label={dong.available ? `Thêm ${ten} vào giỏ` : `Tạm hết hôm nay: ${ten}`} disabled={!dong.available} onClick={() => them([dong], ten)}>
      <ShoppingCart aria-hidden="true" />{dong.available ? "Thêm vào giỏ" : "Tạm hết hôm nay"}
    </Button>
    <div className="yt-card-feedback">{ghi.busy && <p role="status">Đang lưu…</p>}{ghi.loi && <p role="alert">{ghi.loi}</p>}{ghi.bao && <p role="status">{ghi.bao}</p>}</div>
  </article>;
}

// Dạng Danh sách / Gọn của một món yêu thích: cùng dữ liệu, cùng giá backend, cùng hàm thêm giỏ như thẻ.
export function DongMon({ dong, query, index, menu, them, gon }: Omit<ThaoTac, "moiDangNhap"> & { dong: Dong; query: GiaNhom; index: number; gon: boolean }) {
  const h = hienDong(dong); const ten = tenDong(h, menu);
  const moTa = moTaNgan(h, menu);
  return <li className="yt-row-item" aria-label={ten} data-available={dong.available}>
    {!gon && <div className="yt-thumb"><AnhSanPham ten={ten} combo={dong.menu_combo_id !== null} imageUrl={anhDong(h, menu)} className="yt-photo-image" /></div>}
    <div className="yt-row-main">
      <p className="yt-row-name">{ten} <span className="yt-row-qty">×{dong.quantity}</span></p>
      {!gon && <p className="yt-row-sub">{!dong.available && <><span className="yt-row-off">Tạm hết</span> · </>}{moTa || "Không có lựa chọn"}</p>}
    </div>
    <div className="yt-row-end">{dong.available ? <Gia query={query} index={index} /> : gon ? <span className="yt-line-badge" data-kind="off">Tạm hết</span> : null}</div>
    <Button size="icon" variant="secondary" className="yt-row-add" aria-label={`Thêm ${ten} vào giỏ`} disabled={!dong.available} onClick={() => them([dong], ten)}><Plus aria-hidden="true" /></Button>
  </li>;
}

// Dạng Danh sách / Gọn của một bộ món; tổng là số backend của nhóm giá.
export function DongBo({ bo, query, menu, them, gon }: Omit<ThaoTac, "moiDangNhap"> & { bo: Bo; query: GiaNhom; gon: boolean }) {
  const coMon = bo.lines.some((d) => d.available);
  return <li className="yt-row-item" aria-label={bo.name}>
    {/* Ảnh bộ theo image_key (ADR-168); chưa chọn thì ô trống viền đứt. */}
    {!gon && (bo.image_key ? <div className="yt-thumb" aria-hidden="true"><Image src={anhBo(bo.image_key)} alt="" fill sizes="52px" className="object-cover" /></div>
      : <div className="yt-thumb yt-thumb-set" aria-hidden="true"><ImagePlus /></div>)}
    <div className="yt-row-main">
      <p className="yt-row-name">{bo.name}</p>
      {!gon && <p className="yt-row-sub">{bo.lines.map((d) => `${d.quantity} × ${tenDong(hienDong(d), menu)}${d.available ? "" : " (Tạm hết)"}`).join(" · ")}</p>}
    </div>
    <div className="yt-row-end">{coMon ? <Gia query={query} /> : <span className="yt-line-badge" data-kind="off">Tạm hết</span>}</div>
    <Button size="icon" className="yt-row-add" aria-label={`Thêm ${bo.name} vào giỏ`} disabled={!coMon} onClick={() => them(bo.lines, bo.name)}><Plus aria-hidden="true" /></Button>
  </li>;
}

// YEUTHICHMOI-04: đầu thẻ ô ảnh bấm được (OAnhBo, YEUTHICHMOI-10), dòng N× kèm mô tả lựa chọn, chân N phần + giá báo giá,
// hàng nút Thêm vào giỏ (cả hàng) trên Sửa · Xoá; xoá bộ không lấy lại được nên hỏi lại kèm tên (HoiXoaBo).
export function TheBo({ bo, query, menu, moiDangNhap, them, sua }: ThaoTac & { bo: Bo; query: GiaNhom; sua: () => void }) {
  const api = useApi(); const ghi = useGhiYeuThich(moiDangNhap); const [hoi, setHoi] = useState(false);
  const coMon = bo.lines.some((d) => d.available);
  const xoa = () => { setHoi(false); void ghi.gui(() => call(api.POST("/customer-accounts/current/favourite-sets/{favourite_set_id}/removal", { params: { path: { favourite_set_id: bo.favourite_set_id } } }))); };
  return <article aria-label={bo.name} className="yt-card yt-set">
    <div className="yt-set-hd">
      <OAnhBo bo={bo} moiDangNhap={moiDangNhap} />
      <div className="yt-set-ti"><h3>{bo.name}</h3><span className="yt-badge"><Heart aria-hidden="true" />{bo.kind === "rieng" ? "Bộ món riêng" : "Bộ đã lưu"}</span></div>
    </div>
    <ul className="yt-set-lines">{bo.lines.map((d) => <li key={d.favourite_line_id}>
      <span className="yt-q">{d.quantity}×</span>
      <div className="min-w-0"><span className={d.available ? undefined : "yt-off"}>{tenDong(hienDong(d), menu)}</span>
        {!d.available && <> <span className="yt-line-badge" data-kind="off">Tạm hết</span></>}
        <MoTaDong dong={hienDong(d)} menu={menu} /></div>
    </li>)}</ul>
    <DemThanhPhanBo quote={query} coConBan={coMon} coHet={bo.lines.some((d) => !d.available)} />
    <div className="yt-set-foot"><span className="yt-muted">{bo.lines.reduce((n, d) => n + d.quantity, 0)} phần</span>
      {coMon ? <Gia query={query} /> : <span className="yt-muted">Không có món còn bán</span>}</div>
    <div className="yt-set-actions" data-rieng={bo.kind === "rieng"}>
      <Button variant="secondary" className="yt-set-add" disabled={!coMon} onClick={() => them(bo.lines, bo.name)}><ShoppingCart aria-hidden="true" />Thêm vào giỏ</Button>
      {bo.kind === "rieng" && <Button variant="outline" disabled={ghi.busy} aria-label={`Sửa bộ ${bo.name}`} onClick={sua}><Pencil aria-hidden="true" />Sửa</Button>}
      <Dialog open={hoi} onOpenChange={setHoi}>
        <DialogTrigger asChild><Button variant="ghost" className="yt-set-del" disabled={ghi.busy} aria-label={`Xoá bộ ${bo.name}`}><Trash2 aria-hidden="true" />Xoá</Button></DialogTrigger>
        <DialogContent role="alertdialog" showCloseButton={false} className="yt-theme yt-dialog yt-confirm">
          <DialogTitle>Xoá bộ “{bo.name}”?</DialogTitle>
          <DialogDescription>Bộ sẽ mất khỏi danh sách. Các món yêu thích lẻ vẫn giữ nguyên.</DialogDescription>
          <div className="yt-confirm-row">
            <Button variant="outline" onClick={() => setHoi(false)}>Giữ bộ</Button>
            <Button variant="destructive" disabled={ghi.busy} onClick={xoa}>Xoá bộ</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    {ghi.busy && <p role="status">Đang lưu…</p>}{ghi.loi && <p role="alert">{ghi.loi}</p>}{ghi.bao && <p role="status">{ghi.bao}</p>}
  </article>;
}
