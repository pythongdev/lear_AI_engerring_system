"use client";

import Link from "next/link";
import { LuaChonThe } from "./lua-chon-the";
import { AnhSanPham } from "@/app/chu-quan/_components/anh-san-pham";
import { useId, useRef, useState, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { NutTim } from "@/components/khach/nut-tim";
import { chonNhom, dongGui, soSuat, type DongSoan, useGiaCombo } from "@/components/shared/bo-soan-mon";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import type { components } from "@/lib/api/schema";
import { ChevronDown, ChevronRight, Minus, Plus, Search, Trash2 } from "lucide-react";
import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

type Mon = components["schemas"]["MenuItem"];
type Combo = components["schemas"]["MenuSaleCombo"];
type Nhom = Mon["option_groups"][number];
// Chỉ đổi nhãn trình bày; mã lựa chọn và giá trị mặc định vẫn lấy từ menu.
const nhanNhom = (groups: Nhom[]) => groups.map((g) => ({ ...g, options: g.options.map((o) => ({
  ...o, option_name: g.option_group_name === "Lượng nhân" && o.option_name === "Thường" ? "Vừa" : g.option_group_name === "Lượng nhân" && o.option_name === "Nhiều nhân" ? "Nhiều" : o.option_name,
})) }));
// Khi tăng số combo trong tóm tắt, suất mới giữ lựa chọn của combo đã thêm.
function suatKhach(combo: Combo, quantity: number, cu: ReturnType<typeof soSuat>) {
  if (!Number.isInteger(quantity) || quantity < 1) return cu;
  return soSuat(combo, quantity).map((p, i, all) => {
    const mau = cu.filter((v) => v.mon.menu_item_id === p.mon.menu_item_id);
    const soMoiCombo = p.mon.quantity;
    const viTri = all.slice(0, i).filter((v) => v.mon.menu_item_id === p.mon.menu_item_id).length;
    const chon = mau[viTri] ?? mau[viTri % soMoiCombo];
    return chon ? { ...p, option_ids: [...chon.option_ids] } : p;
  });
}
// QR-07: đổi số lượng một dòng giỏ — combo kéo theo suất giữ lựa chọn cũ; dùng chung cho tóm tắt và ngăn Xem lại.
export const doiSoDong = (dong: DongSoan, quantity: number): DongSoan =>
  dong.combo ? { ...dong, quantity, portions: suatKhach(dong.combo, quantity, dong.portions) } : { ...dong, quantity };
// Chia trong một combo, tính cả bánh trứng; mọi mã lựa chọn đọc từ menu.
function nhanRieng(mon: Combo["items"][number], ten: string) {
  return mon.option_groups.find((g) => g.option_group_name === "Nhân")?.options.find((o) => o.option_name === ten)?.menu_option_id;
}
function coHonHop(combo: Combo) {
  const nhan = combo.items.filter((m) => m.option_groups.some((g) => g.option_group_name === "Nhân"));
  return nhan.reduce((n, m) => n + m.quantity, 0) >= 2 && nhan.every((m) => nhanRieng(m, "Thịt") !== undefined && nhanRieng(m, "Mộc nhĩ") !== undefined);
}
function chiaNhan(combo: Combo, ids: number[], honHop: boolean) {
  const portions = soSuat(combo, 1);
  let conThit = Math.ceil(portions.filter((p) => nhanRieng(p.mon, "Thịt") !== undefined).length / 2);
  return portions.map((p) => {
    let chon = ids;
    const nhan = p.mon.option_groups.find((g) => g.option_group_name === "Nhân");
    if (honHop && nhan) {
      const ma = nhanRieng(p.mon, conThit-- > 0 ? "Thịt" : "Mộc nhĩ");
      chon = [...ids.filter((id) => !nhan.options.some((o) => o.menu_option_id === id)), ...(ma === undefined ? [] : [ma])];
    }
    return { ...p, option_ids: chonNhom(p.mon.option_groups, chon) };
  });
}
const tenGon = (ten: string) => ten === "Giò bán rời" ? "Giò" : ten;
// QR-17: GET /menu trả số lượng từng món của combo nên dạng Danh sách, Thẻ hiện thẳng dòng thành phần, không cần nút gập.
const dongThanhPhan = (combo: Combo) => combo.items.map((m) => `${m.quantity} ${tenGon(m.item_name).toLowerCase()}`).join(" · ");
// Tóm tắt gộp suất combo theo món: "×3 Bánh cuốn" thay cho từng suất.
function thanhPhan(portions: ReturnType<typeof soSuat>) {
  const gop = new Map<number, { key: number; n: number; ten: string }>();
  for (const p of portions) {
    const cu = gop.get(p.mon.menu_item_id);
    if (cu) cu.n += 1;
    else gop.set(p.mon.menu_item_id, { key: p.mon.menu_item_id, n: 1, ten: tenGon(p.mon.item_name) });
  }
  return [...gop.values()];
}
// Cột Nhân / Lượng nhân của một dòng (các suất combo, hoặc chính món lẻ): lựa chọn khác nhau nối dấu phẩy; không có thì "—".
function chonNhan(portions: { mon: { option_groups: Nhom[] }; option_ids: number[] }[], nhom: string) {
  const ten = new Set(portions.flatMap((p) => nhanNhom(p.mon.option_groups).filter((g) => g.option_group_name === nhom)
    .flatMap((g) => g.options.filter((o) => p.option_ids.includes(o.menu_option_id)).map((o) => o.option_name))));
  return ten.size ? [...ten].join(", ") : "—";
}
// T-402: lựa chọn của cả dòng gộp theo nhóm như cột tóm tắt ("Nhân: Thịt · Lượng nhân: Vừa"), không lặp theo từng suất combo.
export function luaChonDong(dong: DongSoan) {
  const gop = new Map<string, Set<string>>();
  for (const p of dong.combo ? dong.portions : [dong]) for (const g of nhanNhom(p.mon.option_groups))
    for (const o of g.options) if (p.option_ids.includes(o.menu_option_id)) gop.set(g.option_group_name, (gop.get(g.option_group_name) ?? new Set()).add(o.option_name));
  return [...gop].map(([nhom, ten]) => `${nhom}: ${[...ten].join(", ")}`).join(" · ");
}
// Canh bánh cuốn đi kèm bánh, nên nằm cuối danh sách món lẻ (chủ repo 2026-10-26, T-261).
const cuoiDanhSach = (m: Mon) => m.item_name === "Canh bánh cuốn" ? 1 : 0;
const timTen = (ten: string) => ten.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();

// Ô số lượng bị xoá trống là NaN; đếm như 0 để thẻ và dải giỏ không hiện NaN.
const so = (d: DongSoan) => Number.isFinite(d.quantity) ? d.quantity : 0;
export function ThucDonKhach({ items, combos = [], categories = [], lines, onChange, quotes, total, thongTin, tong, maBan, yeuThich, dang: dangNgoai, doiDang }: {
  maBan?: string; dang?: DangXem; doiDang?: (d: DangXem) => void; yeuThich?: ReactNode; items: Mon[]; combos?: Combo[]; categories?: components["schemas"]["MenuSaleCategory"][]; lines: DongSoan[]; onChange: (lines: DongSoan[]) => void;
  quotes: ReturnType<typeof useGiaCombo>; total?: number; thongTin: ReactNode; tong: ReactNode;
}) {
  const chiTiet = (loai: "combo" | "mon", ma: number) => `/thuc-don/${loai}/${ma}${maBan === undefined ? "" : `?ban=${encodeURIComponent(maBan)}`}`;
  const id = useId();
  const summary = useRef<HTMLElement>(null);
  const [danhMuc, setDanhMuc] = useState<number | "all" | "other" | "combo">("all");
  const [tim, setTim] = useState("");
  // QR-05: chỉ màn QR có ba dạng; mặc định Danh sách để thấy nhiều món một màn. Web giữ thẻ ảnh to.
  const [dangTrong, setDangTrong] = useState<DangXem>("danh-sach");
  // T-482: màn cha có thể giữ dạng xem để qua được lần dựng lại sau khi gửi bếp; không truyền thì thẻ tự giữ.
  const dang = dangNgoai ?? dangTrong;
  const setDang = doiDang ?? setDangTrong;
  const lopThe = (n: number) => `menu-card${maBan === undefined ? "" : ` dang-${dang}`}${maBan !== undefined && n > 0 ? " co-trong-gio" : ""}`;
  const huyHieu = (n: number, ten: string) => maBan !== undefined && n > 0 && <span className="menu-so-trong-gio" aria-label={`${ten}: ${n} trong giỏ`}>{n}</span>;
  // QR-17, đổi ở T-476: dạng Danh sách của màn QR — huy hiệu số trên góc ảnh, dòng phụ là thành phần combo · lựa chọn mặc định,
  // "Chi tiết ›" ở mọi món như dạng Thẻ (T-475) mở ngăn chọn (QR-06, cả canh kèm); bên phải + tròn 44 px thêm thẳng như T-471, có trong giỏ thì nở thành − số +.
  const dsQr = maBan !== undefined && dang === "danh-sach";
  const tenMacDinh = (groups: Nhom[]) => {
    const ids = chonNhom(groups, []);
    const ten = nhanNhom(groups).flatMap((g) => g.options.filter((o) => ids.includes(o.menu_option_id)).map((o) => o.option_name));
    return ten.length ? ten : ["Không có lựa chọn"];
  };
  const macDinh = (groups: Nhom[]) => tenMacDinh(groups).join(" · ");
  // T-475: dạng Thẻ của màn QR theo bản thiết kế ba dạng — dòng thành phần combo thay nút gập, chip lựa chọn mặc định của menu.
  const theQr = maBan !== undefined && dang === "the";
  const chipMacDinh = (groups: Nhom[]) => theQr && <p className="menu-nhan">{tenMacDinh(groups).map((t) => <span key={t}>{t}</span>)}</p>;
  const hangDs = (ten: string, groups: Nhom[], matches: (d: DongSoan) => boolean, them: () => void, moChon: () => void, thanhPhanCombo?: string) => <div className="menu-them-hang">
    <div className="menu-dong-hai">
      <p className="menu-phu">{thanhPhanCombo && <span className="menu-thanh-phan">{thanhPhanCombo}</span>}<span className="menu-mac-dinh">{macDinh(groups)}</span></p>
      <button type="button" className="menu-chi-tiet-link" aria-label={`Chọn lựa chọn ${thanhPhanCombo ? "combo " : ""}${ten}`} onClick={(e) => { nutMo.current = e.currentTarget; moChon(); }}>Chi tiết<ChevronRight aria-hidden="true" size={16} /></button>
    </div>
    {soTron(ten, matches, them, !!thanhPhanCombo)}
  </div>;
  // T-477: dạng Gọn của màn QR — hàng chữ không ảnh; tên món là nút "Chi tiết …" mở ngăn chọn (QR-06), dòng hai giá ·
  // thành phần combo · lựa chọn mặc định; bên phải + tròn / − số + như T-476; không huy hiệu vì số đã ở − số +.
  const gonQr = maBan !== undefined && dang === "gon";
  const hangGon = (ten: string, gia: string, groups: Nhom[], matches: (d: DongSoan) => boolean, them: () => void, moChon: () => void, thanhPhanCombo?: string) => <div className="menu-gon">
    <div className="menu-gon-chu">
      <h3><button type="button" className="menu-gon-nut" aria-label={`Chi tiết ${thanhPhanCombo ? "combo " : ""}${ten}`} onClick={(e) => { nutMo.current = e.currentTarget; moChon(); }}>{ten}<ChevronRight aria-hidden="true" size={16} /></button></h3>
      <p className="menu-phu menu-gon-phu"><span className="menu-gon-gia">{gia}</span> · {thanhPhanCombo && <span className="menu-thanh-phan">{thanhPhanCombo}</span>}<span className="menu-mac-dinh">{macDinh(groups)}</span></p>
    </div>
    {soTron(ten, matches, them, !!thanhPhanCombo)}
  </div>;
  const soTrongGio = (khop: (d: DongSoan) => boolean) => lines.filter(khop).reduce((n, d) => n + so(d), 0);
  // QR-06: màn QR bấm Thêm thì mở ngăn đáy chọn lựa chọn + số lượng + canh kèm; web giữ thêm thẳng như cũ.
  const [ngan, setNgan] = useState<{ mon: Mon; combo?: never } | { combo: Combo; mon?: never } | null>(null);
  const [soNgan, setSoNgan] = useState(1);
  const [canhNgan, setCanhNgan] = useState<Record<number, number>>({});
  const nutMo = useRef<HTMLElement | null>(null);
  const moNgan = (x: NonNullable<typeof ngan>) => { setNgan(x); setSoNgan(1); setCanhNgan({}); };
  const canhMon = items.find((m) => m.item_name === "Canh bánh cuốn" && m.option_groups.some((g) => g.option_group_name === "Rau"));
  const rauCanh = canhMon?.option_groups.find((g) => g.option_group_name === "Rau")?.options ?? [];
  const [luaChon, setLuaChon] = useState<Record<string, number[]>>({});
  const [honHop, setHonHop] = useState<Record<number, boolean>>({});
  const [chiTietMo, setChiTietMo] = useState<Record<number, boolean>>({});
  const [dongMo, setDongMo] = useState<Record<number, boolean>>({});
  const nhomCombo = (combo: Combo) => Array.from(new Map(combo.items.flatMap((m) => m.option_groups).map((g) => [g.option_group_id, g])).values());
  const daChon = (key: string, groups: Nhom[]) => chonNhom(groups, luaChon[key] ?? []);
  const boChon = (key: string, groups: Nhom[], combo?: Combo, moSan = false) => <LuaChonThe moSan={moSan} groups={nhanNhom(groups)} ids={daChon(key, groups)} name={`${id}-${key}`} onChange={(ids) => setLuaChon((cu) => ({ ...cu, [key]: ids }))}
    honHop={combo && coHonHop(combo) ? { active: !!honHop[combo.menu_combo_id], onChange: (active) => {
      setHonHop((cu) => ({ ...cu, [combo.menu_combo_id]: active }));
      if (active) setLuaChon((cu) => ({ ...cu, [key]: chonNhom(groups, groups.flatMap((g) => {
        const selected = daChon(key, groups).filter((id) => g.options.some((o) => o.menu_option_id === id));
        return g.option_group_name === "Nhân" ? g.options.filter((o) => o.option_name === "Thịt").map((o) => o.menu_option_id) : selected;
      })) }));
    } } : undefined} />;
  const chonSoBatCanh = (mon: Mon) => {
    const rau = mon.option_groups.find((g) => g.option_group_name === "Rau");
    if (!rau) return null;
    return <section className="menu-canh-so-luong" aria-label="Số bát canh theo rau">
      <ul>{rau.options.map((o) => {
        const khop = (d: DongSoan) => !!d.mon && d.mon.menu_item_id === mon.menu_item_id && d.option_ids.includes(o.menu_option_id);
        const count = lines.filter(khop).reduce((n, d) => n + so(d), 0);
        return <li key={o.menu_option_id}>
          <span className="menu-canh-ten-rau">{o.option_name}</span>
          <div className="menu-canh-stepper">
            <button type="button" aria-label={`Bớt canh ${o.option_name}`} disabled={count === 0} onClick={() => {
              const i = lines.findLastIndex(khop);
              if (i < 0) return;
              const quantity = so(lines[i]) - 1;
              onChange(quantity <= 0 ? lines.filter((_, j) => j !== i) : lines.map((d, j) => j === i ? { ...d, quantity } : d));
            }}>−</button>
            <output aria-label={`Số bát canh ${o.option_name}`}>{count}</output>
            <button type="button" aria-label={`Thêm canh ${o.option_name}`} onClick={() => onChange([...lines, {
              mon, quantity: 1, is_takeaway: false, option_ids: chonNhom(mon.option_groups, [o.menu_option_id]),
            }])}>＋</button>
          </div>
        </li>;
      })}</ul>
    </section>;
  };
  const sua = (i: number, dong: DongSoan) => onChange(lines.map((d, j) => j === i ? dong : d));
  const coDanhMuc = categories.length > 0;
  const the = [
    { key: "all" as const, name: "Tất cả" },
    ...categories.map((c) => ({ key: c.menu_category_id, name: c.name })),
    ...(items.some((m) => m.menu_category_id === null) ? [{ key: "other" as const, name: "Món khác" }] : []),
    ...(combos.length ? [{ key: "combo" as const, name: "Combo" }] : []),
  ];
  const dangChon = coDanhMuc && the.some((t) => t.key === danhMuc) ? danhMuc : "all";
  const coCanhBanhCuon = items.some((m) => m.item_name === "Canh bánh cuốn");
  const monLoc = items.filter((m) => (!coCanhBanhCuon || timTen(m.item_name) !== "canh") && timTen(m.item_name).includes(timTen(tim)))
    .sort((a, b) => cuoiDanhSach(a) - cuoiDanhSach(b));
  const comboLoc = combos.filter((c) => (dangChon === "all" || dangChon === "combo") && timTen(c.name).includes(timTen(tim)));
  const khoiMon = (coDanhMuc ? [
    ...categories.map((c) => ({ key: c.menu_category_id, name: c.name, items: monLoc.filter((m) => m.menu_category_id === c.menu_category_id) })),
    { key: "other" as const, name: "Món khác", items: monLoc.filter((m) => m.menu_category_id === null) },
  ] : [{ key: "all" as const, name: "MÓN LẺ", items: monLoc }])
    .filter((k) => k.items.length > 0 && (dangChon === "all" || dangChon === k.key));
  // T-471: màn QR chia thanh làm hai — chữ bên trái mở ngăn chọn (QR-06), + bên phải thêm thẳng một phần không qua ngăn.
  function stepper(ten: string, matches: (d: DongSoan) => boolean, them: () => void, combo = false, moChon?: () => void) {
    const count = lines.filter(matches).reduce((n, d) => n + so(d), 0);
    const cuoi = lines.findLastIndex(matches);
    const gia = lines.flatMap((d, i) => matches(d) ? [quotes[i]] : []);
    const thanhTien = gia.some((q) => q.error) ? "Chưa tính được giá" : gia.some((q) => q.isFetching || q.data === undefined) ? "Đang tính…" : tien(gia.reduce((n, q) => n + (q.data ?? 0), 0));
    // T-475: màn QR theo bản thiết kế ba dạng — trái là nút viền "Chi tiết ›" (tên giữ của T-471), phải là cụm − số + viên cam nhạt.
    return <div className={moChon ? "menu-quantity menu-quantity--tach" : "menu-quantity"}>
      {moChon
        ? <button type="button" className="menu-chi-tiet" aria-label={`Chọn lựa chọn ${combo ? "combo " : ""}${ten}`} onClick={(e) => { nutMo.current = e.currentTarget; moChon(); }}>Chi tiết<ChevronRight aria-hidden="true" size={16} /></button>
        : <span className="menu-quantity-text">{count > 0 ? `${count} ${combo ? "suất" : "món"} · ${thanhTien}` : "Thêm vào giỏ"}</span>}
      <div className={moChon ? "menu-so" : "stepper inline-flex items-center gap-1 whitespace-nowrap"}>
      <button type="button" aria-label={`Bớt ${ten}`} disabled={cuoi < 0} onClick={() => botMot(cuoi)}>{moChon ? <Minus aria-hidden="true" size={18} /> : "−"}</button>
      <output className="min-w-6 text-center text-[14px]">{count}</output>
      <button type="button" aria-label={`Thêm ${combo ? "combo " : ""}${ten}`} onClick={(e) => { nutMo.current = e.currentTarget; them(); }}>{moChon ? <Plus aria-hidden="true" size={20} /> : "＋"}</button>
      </div>
    </div>;
  }
  function botMot(cuoi: number) {
    const dong = lines[cuoi];
    const quantity = so(dong) - 1;
    if (quantity <= 0) onChange(lines.filter((_, i) => i !== cuoi));
    else sua(cuoi, dong.combo ? { ...dong, quantity, portions: suatKhach(dong.combo, quantity, dong.portions) } : { ...dong, quantity });
  }
  // T-476: chưa có trong giỏ chỉ một nút + tròn; có rồi nở thành − số + (cùng lớp .menu-so của dạng Thẻ).
  function soTron(ten: string, matches: (d: DongSoan) => boolean, them: () => void, combo: boolean) {
    const count = lines.filter(matches).reduce((n, d) => n + so(d), 0);
    const cuoi = lines.findLastIndex(matches);
    // Nút + giữ cùng một phần tử (key) khi cụm nở/thu, để tiêu điểm bàn phím không rơi; bớt về 0 thì tiêu điểm sang +.
    return <div className={count === 0 ? "menu-so menu-so--tron" : "menu-so"}>
      {count > 0 && <button key="bot" type="button" aria-label={`Bớt ${ten}`} onClick={(e) => {
        if (count === 1) e.currentTarget.parentElement?.querySelector<HTMLButtonElement>(".menu-so__cong")?.focus();
        botMot(cuoi);
      }}><Minus aria-hidden="true" size={18} /></button>}
      {count > 0 && <output key="so">{count}</output>}
      <button key="cong" type="button" className={count === 0 ? "menu-so__cong menu-them-tron" : "menu-so__cong"} aria-label={`Thêm ${combo ? "combo " : ""}${ten}`} onClick={them}><Plus aria-hidden="true" size={20} /></button>
    </div>;
  }
  // Combo cùng lựa chọn gom vào một dòng, cộng số lượng; lựa chọn khác thì thành dòng riêng.
  function themComboVao(ds: DongSoan[], combo: Combo, n: number): DongSoan[] {
    const portions = chiaNhan(combo, daChon(`combo-${combo.menu_combo_id}`, nhomCombo(combo)), !!honHop[combo.menu_combo_id]);
    const khop = (d: DongSoan) => {
      if (!d.combo || d.combo.menu_combo_id !== combo.menu_combo_id) return false;
      const mau = suatKhach(combo, d.quantity, portions);
      return mau.length === d.portions.length && mau.every((p, i) => {
        const cu = d.portions[i];
        return p.mon.menu_item_id === cu.mon.menu_item_id && p.option_ids.length === cu.option_ids.length && p.option_ids.every((id) => cu.option_ids.includes(id));
      });
    };
    const i = ds.findIndex(khop);
    const cu = ds[i];
    if (!cu?.combo) return [...ds, { combo, quantity: n, is_takeaway: false, portions: suatKhach(combo, n, portions) }];
    const quantity = so(cu) + n;
    return ds.map((d, j) => j === i ? { ...cu, quantity, portions: suatKhach(combo, quantity, cu.portions) } : d);
  }
  const themCombo = (combo: Combo) => onChange(themComboVao(lines, combo, 1));
  // T-471: + ở thẻ QR — đã có dòng của món/combo thì cộng 1 vào dòng cuối (giữ lựa chọn khách đã chọn); chưa có thì thêm với lựa chọn mặc định của menu.
  function themThang(khop: (d: DongSoan) => boolean, moi: () => void) {
    const i = lines.findLastIndex(khop);
    if (i < 0) moi(); else sua(i, doiSoDong(lines[i], so(lines[i]) + 1));
  }
  // QR-06: món lẻ cùng món, cùng lựa chọn gộp vào một dòng (như T-268); khác lựa chọn thì dòng riêng.
  function gopMon(ds: DongSoan[], mon: Mon, option_ids: number[], n: number): DongSoan[] {
    const i = ds.findIndex((d) => !!d.mon && d.mon.menu_item_id === mon.menu_item_id && !d.is_takeaway
      && d.option_ids.length === option_ids.length && option_ids.every((x) => d.option_ids.includes(x)));
    return i < 0 ? [...ds, { mon, quantity: n, is_takeaway: false, option_ids }] : ds.map((d, j) => j === i ? { ...d, quantity: so(d) + n } : d);
  }
  function xacNhanNgan() {
    if (!ngan) return;
    let ds = ngan.combo ? themComboVao(lines, ngan.combo, soNgan) : gopMon(lines, ngan.mon, daChon(`mon-${ngan.mon.menu_item_id}`, ngan.mon.option_groups), soNgan);
    if (canhMon) for (const o of rauCanh) if ((canhNgan[o.menu_option_id] ?? 0) > 0) ds = gopMon(ds, canhMon, chonNhom(canhMon.option_groups, [o.menu_option_id]), canhNgan[o.menu_option_id]);
    onChange(ds);
    setNgan(null);
  }
  const doiSo = (dong: DongSoan, i: number, quantity: number) => sua(i, doiSoDong(dong, quantity));
  // T-400: − / + quanh ô gõ tay; − tắt ở 1, bỏ dòng vẫn bằng thùng rác.
  const oSoLuong = (dong: DongSoan, i: number) => <div className="so-luong-dong">
    <button type="button" aria-label={`Bớt 1 dòng ${i + 1}`} disabled={so(dong) <= 1} onClick={() => doiSo(dong, i, so(dong) - 1)}>−</button>
    <label className="shrink-0"><span className="sr-only">Số lượng</span><Input className="quantity" type="number" min={1} step={1} value={Number.isNaN(dong.quantity) ? "" : dong.quantity} onChange={(e) => doiSo(dong, i, e.target.valueAsNumber)} /></label>
    <button type="button" aria-label={`Thêm 1 dòng ${i + 1}`} onClick={() => doiSo(dong, i, so(dong) + 1)}>+</button>
  </div>;
  const nutXoa = (i: number) => <button className="shrink-0 border-0 p-0 text-[var(--muted)]" type="button" aria-label={`Xoá dòng ${i + 1}`} onClick={() => onChange(lines.filter((_, j) => j !== i))}><Trash2 size={14} aria-hidden="true" /></button>;
  function giaChu(mon: Mon) {
    if (!mon.prices.length) return "";
    const min = Math.min(...mon.prices.map((p) => p.unit_price_vnd));
    return `${mon.prices.every((p) => p.unit_price_vnd === min) ? "" : "từ "}${tien(min)}`;
  }
  function giaMon(mon: Mon) {
    if (!mon.prices.length) return null;
    return <p className="mb-[6px] whitespace-nowrap text-[14px] text-[var(--accent)]">{giaChu(mon)}</p>;
  }
  return <>
    {/* QR-14: trang QR đã có thanh giỏ dính và ngăn Xem lại nên bỏ dải đếm và khối tóm tắt; trang web giữ nguyên. */}
    {maBan === undefined && <div data-component="MiniCartStrip" className="sticky top-0 z-5 flex h-[50px] items-center gap-2 border-b border-[var(--line)] bg-[var(--bg)]">
      <button className="shrink-0 rounded-[20px] border-0 bg-[var(--accent)] px-[9px] py-1 text-[11px] whitespace-nowrap text-[var(--on-accent)]" type="button" onClick={() => { summary.current?.scrollIntoView({ block: "start" }); summary.current?.focus(); }}>{lines.reduce((n, d) => n + so(d), 0)} món</button>
      <div className="chips flex min-w-0 flex-1 gap-[6px] overflow-auto">{lines.map((d, i) => <span className="rounded-2xl bg-[var(--field)] px-2 py-1 text-[10px] whitespace-nowrap" key={i}>{d.combo ? d.combo.name : d.mon.item_name} ×{so(d)}</span>)}</div>
      <span className="mb-[6px] whitespace-nowrap text-[14px] text-[var(--accent)]">{total === undefined ? "" : tien(total)}</span>
    </div>}
    <div data-component="LocDinh" className={maBan === undefined ? undefined : "loc-dinh"}>
      {/* QR-16: trang QR — ô tìm 48 px có kính lúp. T-474: chip danh mục một hàng riêng (không chung hàng với nút đổi dạng nên
          không bị cắt chữ); nút đổi dạng xuống dòng tiêu đề "Thực đơn · N món" ngoài khối dính. Trang web giữ cũ. */}
      {maBan === undefined
        ? <input data-component="SearchBar" className="my-[14px] h-[34px] w-full rounded-lg border-0 bg-[var(--field)] px-3" type="search" aria-label="Tìm món nhanh" placeholder="🔍   Tìm món nhanh..." value={tim} onChange={(e) => setTim(e.target.value)} />
        : <label className="qr-tim"><Search aria-hidden="true" size={18} /><input data-component="SearchBar" className="qr-tim__o" type="search" aria-label="Tìm món nhanh" placeholder="Tìm món, gõ không dấu cũng được" value={tim} onChange={(e) => setTim(e.target.value)} /></label>}
      {coDanhMuc && <div className={maBan === undefined ? "contents" : "qr-loc-hang"}>
      <nav aria-label="Danh mục" className={maBan === undefined ? "tabs" : "tabs qr-chip"} data-component="CategoryTabs">
        {the.map((t) => <button type="button" key={t.key} aria-pressed={dangChon === t.key} onClick={() => setDanhMuc(t.key)}>{t.name}</button>)}
      </nav>
      </div>}
    </div>
    {maBan !== undefined && <div className="qr-tieu-de-menu">
      <p>Thực đơn · {comboLoc.length + khoiMon.reduce((n, k) => n + k.items.length, 0)} món</p>
      <ChuyenDangXem nhan="Dạng xem menu" dangChon={dang} chon={setDang} chiBieuTuong className="qr-dang border-[var(--line)] bg-[var(--field)]" />
    </div>}
    {/* QR-09: dải Yêu thích chỉ ở danh mục Tất cả khi ô tìm trống. */}
    {dangChon === "all" && !tim.trim() && yeuThich}
    {!khoiMon.length && !comboLoc.length && <p>Không có món nào khớp.</p>}
    {comboLoc.length > 0 && <section data-component="ComboSection" className="menu-section">
      <h2 className="menu-section-title">COMBO</h2>
      {comboLoc.map((combo) => { const n = soTrongGio((d) => d.combo?.menu_combo_id === combo.menu_combo_id); return <article className={lopThe(n)} data-component="ComboCard" key={combo.menu_combo_id}>
        {gonQr ? hangGon(combo.name, tien(combo.price_vnd), nhomCombo(combo), (d) => d.combo?.menu_combo_id === combo.menu_combo_id, () => themThang((d) => d.combo?.menu_combo_id === combo.menu_combo_id, () => onChange(themComboVao(lines, combo, 1))), () => moNgan({ combo }), dongThanhPhan(combo)) : <>
        <Link href={chiTiet("combo", combo.menu_combo_id)} aria-label={`Xem chi tiết combo ${combo.name}`} className="menu-photo">
          <AnhSanPham ten={combo.name} imageUrl={combo.image_url} combo anhMenu="/images/san-pham/combo-menu.png" className="menu-image" />
          <span className="menu-photo-caption">Xem chi tiết ảnh</span>
        </Link>
        {dsQr && huyHieu(n, combo.name)}
        <div className="menu-card-body">
          <div className="menu-card-heading"><h3>{combo.name}</h3>{!dsQr && huyHieu(n, combo.name)}<span className="menu-price">{tien(combo.price_vnd)}</span></div>
          {theQr && <p className="menu-thanh-phan">{dongThanhPhan(combo)}</p>}
          {maBan === undefined && <NutTim ten={combo.name} dong={{ menu_combo_id: combo.menu_combo_id, portions: dongGui({ combo, quantity: 1, is_takeaway: false, portions: soSuat(combo, 1) }).portions }} />}
          {chipMacDinh(nhomCombo(combo))}
          {!dsQr && !theQr && <button type="button" className="menu-chip menu-details" aria-expanded={!!chiTietMo[combo.menu_combo_id]} aria-controls={`${id}-ct-${combo.menu_combo_id}`} onClick={() => setChiTietMo((cu) => ({ ...cu, [combo.menu_combo_id]: !cu[combo.menu_combo_id] }))}>Thành phần <ChevronDown aria-hidden="true" size={12} /></button>}
          {maBan === undefined && nhomCombo(combo).length > 0 && boChon(`combo-${combo.menu_combo_id}`, nhomCombo(combo), combo)}
          {!dsQr && !theQr && <div id={`${id}-ct-${combo.menu_combo_id}`} className="menu-panel" data-open={!!chiTietMo[combo.menu_combo_id]} aria-hidden={!chiTietMo[combo.menu_combo_id]} inert={!chiTietMo[combo.menu_combo_id]}><div>
            <ul className="menu-ingredients">{combo.items.map((m) => <li key={m.menu_item_id}><span>×{m.quantity} {tenGon(m.item_name)}</span></li>)}</ul>
          </div></div>}
          {dsQr ? hangDs(combo.name, nhomCombo(combo), (d) => d.combo?.menu_combo_id === combo.menu_combo_id, () => themThang((d) => d.combo?.menu_combo_id === combo.menu_combo_id, () => onChange(themComboVao(lines, combo, 1))), () => moNgan({ combo }), dongThanhPhan(combo))
            : maBan === undefined ? stepper(combo.name, (d) => d.combo?.menu_combo_id === combo.menu_combo_id, () => themCombo(combo), true)
            : stepper(combo.name, (d) => d.combo?.menu_combo_id === combo.menu_combo_id, () => themThang((d) => d.combo?.menu_combo_id === combo.menu_combo_id, () => onChange(themComboVao(lines, combo, 1))), true, () => moNgan({ combo }))}
        </div></>}
      </article>; })}
    </section>}
    {khoiMon.map((k) => <section key={k.key} aria-labelledby={coDanhMuc ? `${id}-category-${k.key}` : undefined} data-component="ProductList" className="menu-section">
      <h2 id={`${id}-category-${k.key}`} className="menu-section-title">{k.name}</h2>
      {k.items.map((mon) => { const n = soTrongGio((d) => d.mon?.menu_item_id === mon.menu_item_id); return <article className={lopThe(n)} data-component="ProductCard" key={mon.menu_item_id}>
        {gonQr && !(mon.item_name === "Canh bánh cuốn" && mon.option_groups.some((g) => g.option_group_name === "Rau"))
          ? hangGon(mon.item_name, giaChu(mon), mon.option_groups, (d) => d.mon?.menu_item_id === mon.menu_item_id, () => themThang((d) => d.mon?.menu_item_id === mon.menu_item_id && !d.is_takeaway, () => onChange(gopMon(lines, mon, chonNhom(mon.option_groups, []), 1))), () => moNgan({ mon })) : <>
        <Link href={chiTiet("mon", mon.menu_item_id)} aria-label={`Xem chi tiết món ${mon.item_name}`} className="menu-photo">
          <AnhSanPham ten={mon.item_name} imageUrl={mon.image_url} className="menu-image" />
          <span className="menu-photo-caption">Xem chi tiết ảnh</span>
        </Link>
        {dsQr && huyHieu(n, mon.item_name)}
        <div className="menu-card-body">
          <div className="menu-card-heading"><h3>{mon.item_name}</h3>{!dsQr && huyHieu(n, mon.item_name)}<div className="menu-price">{giaMon(mon)}</div></div>
          {maBan === undefined && <NutTim ten={mon.item_name} dong={{ menu_item_id: mon.menu_item_id, option_ids: chonNhom(mon.option_groups, []) }} />}
          {mon.item_name === "Canh bánh cuốn" && mon.option_groups.some((g) => g.option_group_name === "Rau")
            ? chonSoBatCanh(mon)
            : <>{chipMacDinh(mon.option_groups)}{maBan === undefined && mon.option_groups.length > 0 && boChon(`mon-${mon.menu_item_id}`, mon.option_groups)}
              {dsQr ? hangDs(mon.item_name, mon.option_groups, (d) => d.mon?.menu_item_id === mon.menu_item_id, () => themThang((d) => d.mon?.menu_item_id === mon.menu_item_id && !d.is_takeaway, () => onChange(gopMon(lines, mon, chonNhom(mon.option_groups, []), 1))), () => moNgan({ mon })) : maBan === undefined || mon.item_name === "Canh bánh cuốn"
                ? stepper(mon.item_name, (d) => d.mon?.menu_item_id === mon.menu_item_id, () => onChange([...lines, { mon, quantity: 1, is_takeaway: false, option_ids: daChon(`mon-${mon.menu_item_id}`, mon.option_groups) }]))
                : stepper(mon.item_name, (d) => d.mon?.menu_item_id === mon.menu_item_id, () => themThang((d) => d.mon?.menu_item_id === mon.menu_item_id && !d.is_takeaway, () => onChange(gopMon(lines, mon, chonNhom(mon.option_groups, []), 1))), false, () => moNgan({ mon }))}</>}
        </div></>}
      </article>; })}
    </section>)}
    {thongTin}
    {maBan === undefined && <section ref={summary} tabIndex={-1} className="summary mt-3 scroll-mt-16 rounded-[10px] border border-[var(--line)] bg-[var(--card)] p-3" data-component="OrderSummary">
      <h2 className="text-[14px] font-medium">Tóm tắt đơn hàng</h2>
      {[true, false].filter((comboGroup) => lines.some((d) => !!d.combo === comboGroup)).map((comboGroup) => <div key={String(comboGroup)} className="overflow-x-auto">
        <div className="combo-row mt-3 text-[10px] text-[var(--muted)]"><h3 className="text-[12px]">{comboGroup ? "COMBO" : "MÓN LẺ"}</h3><span aria-hidden="true">Nhân</span><span aria-hidden="true">Lượng nhân</span><span aria-hidden="true">Số lượng</span><span aria-hidden="true">Giá</span><span /></div>
        {lines.map((dong, i) => (!!dong.combo === comboGroup) && <section key={i} aria-label={`Dòng ${i + 1}`} className="border-b border-[var(--line)] py-3">
          <div className="combo-row">
            <div className="wrap-anywhere"><h4 className="text-[13px]">{dong.combo ? dong.combo.name : dong.mon.item_name}</h4>
              {dong.mon && dong.mon.item_name === "Canh bánh cuốn" && <p className="text-[11px] text-[var(--muted)]" aria-label="Số bát canh và rau">{so(dong)} bát · Rau: {dong.mon.option_groups.find((g) => g.option_group_name === "Rau")?.options.find((o) => dong.option_ids.includes(o.menu_option_id))?.option_name ?? "Chưa chọn"}</p>}
            </div>
            <span className="text-[11px] wrap-anywhere" aria-label="Nhân">{chonNhan(dong.combo ? dong.portions : [dong], "Nhân")}</span>
            <span className="text-[11px] wrap-anywhere" aria-label="Lượng nhân">{chonNhan(dong.combo ? dong.portions : [dong], "Lượng nhân")}</span>
            {oSoLuong(dong, i)}
            <span className="text-[11px] text-[var(--accent)]" aria-label="Giá">{quotes[i].isFetching ? "Đang tính…" : quotes[i].error ? quotes[i].error.message : quotes[i].data !== undefined ? tien(quotes[i].data) : "Chưa tính…"}</span>
            {nutXoa(i)}
          </div>
          {/* Thành phần combo thu vào chữ "Chi tiết", gộp theo món: "×3 Bánh cuốn". */}
          {dong.combo && <>
            <button type="button" className="detail-toggle mt-2" aria-expanded={!!dongMo[i]} aria-controls={`${id}-dong-${i}`} onClick={() => setDongMo((cu) => ({ ...cu, [i]: !cu[i] }))}>Chi tiết <ChevronDown aria-hidden="true" size={12} /></button>
            <div id={`${id}-dong-${i}`} className="detail" data-open={!!dongMo[i]}><ul className="text-[11px] text-[var(--muted)]">{thanhPhan(dong.portions).map((t) => <li className="mb-[3px] flex items-center gap-[6px]" key={t.key}>
              <span className="rounded-[5px] bg-[var(--badge)] px-[5px] py-px text-[10px] whitespace-nowrap text-[var(--accent)]">×{t.n}</span> {t.ten}
            </li>)}</ul></div>
          </>}
        </section>)}
      </div>)}
      <div className="mt-3 border-t border-[var(--line)] pt-[10px] text-[13px]">{tong}</div>
    </section>}
    <Dialog open={ngan !== null} onOpenChange={(mo) => { if (!mo) setNgan(null); }}>
      {ngan && <DialogContent data-component="NganChonMon" className="khach-menu ngan-chon motion-reduce:animate-none" showCloseButton
        onCloseAutoFocus={(e) => { if (nutMo.current?.isConnected) { e.preventDefault(); nutMo.current.focus(); } }}>
        <DialogTitle className="pr-8 text-[17px]">{ngan.combo ? ngan.combo.name : ngan.mon.item_name}</DialogTitle>
        <DialogDescription className="text-[var(--accent)]">{ngan.combo ? tien(ngan.combo.price_vnd) : giaChu(ngan.mon)}</DialogDescription>
        {ngan.combo && <p className="ngan-chon__phu">{dongThanhPhan(ngan.combo)}</p>}
        {/* T-478: thân ngăn cuộn (lựa chọn ô 48 px hai cột, canh kèm); chân ngăn dính đáy giữ − số + và một nút Thêm vào giỏ. */}
        <div className="ngan-chon__than">
          {ngan.combo ? nhomCombo(ngan.combo).length > 0 && boChon(`combo-${ngan.combo.menu_combo_id}`, nhomCombo(ngan.combo), ngan.combo, true)
            : ngan.mon.option_groups.length > 0 && boChon(`mon-${ngan.mon.menu_item_id}`, ngan.mon.option_groups, undefined, true)}
          {canhMon && <fieldset className="ngan-chon__muc ngan-chon__canh"><legend>Canh bánh cuốn <span className="ngan-chon__mien-phi">{canhMon.prices.every((p) => p.unit_price_vnd === 0) ? "miễn phí" : giaMon(canhMon)}</span></legend>
            <p className="ngan-chon__goi-y">{soTrongGio((d) => d.mon?.menu_item_id === canhMon.menu_item_id) > 0 ? `Giỏ đang có ${soTrongGio((d) => d.mon?.menu_item_id === canhMon.menu_item_id)} bát canh. Chọn thêm nếu cần.` : "Giỏ chưa có canh. Chọn luôn ở đây cho tiện."}</p>
            <ul>{rauCanh.map((o) => { const k = canhNgan[o.menu_option_id] ?? 0; return <li key={o.menu_option_id}>
              <span>{o.option_name}</span>
              <div className="ngan-chon__so">
                <button type="button" aria-label={`Bớt một bát canh ${o.option_name}`} disabled={k === 0} onClick={() => setCanhNgan((cu) => ({ ...cu, [o.menu_option_id]: k - 1 }))}>−</button>
                <output aria-label={`Bát canh ${o.option_name} trong ngăn`}>{k}</output>
                <button type="button" aria-label={`Thêm một bát canh ${o.option_name}`} onClick={() => setCanhNgan((cu) => ({ ...cu, [o.menu_option_id]: k + 1 }))}>+</button>
              </div>
            </li>; })}</ul>
          </fieldset>}
        </div>
        <div className="ngan-chon__chan">
          <fieldset className="ngan-chon__so-luong"><legend className="sr-only">Số lượng</legend>
            <div className="menu-so">
              <button type="button" aria-label="Bớt một" disabled={soNgan <= 1} onClick={() => setSoNgan((n) => Math.max(1, n - 1))}><Minus aria-hidden="true" size={18} /></button>
              <output aria-label="Số lượng trong ngăn">{soNgan}</output>
              <button type="button" aria-label="Thêm một" onClick={() => setSoNgan((n) => n + 1)}><Plus aria-hidden="true" size={20} /></button>
            </div>
          </fieldset>
          <button type="button" className="ngan-chon__them" onClick={xacNhanNgan}>{(() => { const b = Object.values(canhNgan).reduce((n, k) => n + k, 0); return b > 0 ? `Thêm vào giỏ · kèm ${b} bát canh` : "Thêm vào giỏ"; })()}</button>
        </div>
      </DialogContent>}
    </Dialog>
  </>;
}
