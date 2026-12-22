"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ShoppingCart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThanhHanhDongDay } from "@/components/shared/thanh-hanh-dong-day";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AnhSanPham } from "@/app/chu-quan/_components/anh-san-pham";
import { chonNhom, coHonHop, dongGui, soSuat } from "@/components/shared/bo-soan-mon";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { doiSoLuong, guiDong, hienDong, khoaHinh, themDongVaoGio, useGhiYeuThich, type Bo, type Dong, type DongGui, type Menu } from "./du-lieu";
import { LuaChonChip } from "./lua-chon";
import { MoTaDong, tenDong } from "./the";
import { DemThanhPhanBo } from "./dem-thanh-phan";
import { ChonAnhBo, type KhoaAnh } from "./anh-bo";
import { PhieuBep, type DongDia } from "./phieu-bep";
import { coNhan, demTheoLuaChon, KhungDemLuaChon, TheChon } from "./the-chon";
import { chiaTuDong, coChia, comboCua, doiSoChia, dongMot, honHopChia, idsChung, KhungChiaNhan, nhomNhan, phuCua, suatTuChia, thieuChia, type Chia } from "./chia-nhan";

// YEUTHICHMOI-06 (chủ repo 2026-12-20): bước 3 bỏ món kèm khác, chỉ còn chọn canh — món không nhân không đếm theo lựa chọn
// (Giò bán rời) chỉ còn thêm được từ *Từ món bạn đã thả tim* ở bước 1.
const buoc = ["Chọn bánh", "Chọn nhân", "Chọn canh", "Đặt tên và lưu"];
// Một nguồn tên bước cho vạch tiến độ ở đây và dải bốn bước của TaoMonYeuThich (YEUTHICHMOI-12).
export const nhanBuoc = ["Chọn bánh", "Chọn nhân", "Chọn canh", "Đặt tên"];
const moTa = ["Chạm để thêm một cái. Chạm tiếp để thêm nữa.", "Chọn nhân cho từng dòng. Suất và combo chia được nhân theo từng cái bánh.", "Chọn số bát canh theo mức rau, hoặc tiếp tục nếu không lấy canh.", "Đặt một cái tên để dễ tìm lại lần sau."];

export function DungDia({ bo, menu, yeuThich, dong, moiDangNhap }: {
  bo?: Bo; menu: Menu; yeuThich: Dong[]; dong: () => void; moiDangNhap: () => void;
}) {
  const api = useApi(), ghi = useGhiYeuThich(moiDangNhap), id = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0), [daQua, setDaQua] = useState(0);
  const [name, setName] = useState(bo?.name ?? ""); const [anh, setAnh] = useState<KhoaAnh | null>(bo?.image_key ?? null);
  const [lines, setLines] = useState<DongDia[]>(() => {
    const ds: DongDia[] = [];
    bo?.lines.forEach((d) => {
      const g = guiDong(d), combo = comboCua(g, menu);
      // Bộ đã lưu có suất khác nhân thì mở sẵn ở chế độ chia (YEUTHICHMOI-07).
      const v: DongDia = { dong: g, available: d.available, ...(d.available ? {} : { ten: hienDong(d) }), ...(combo && !dongMot(g, combo) ? { chia: chiaTuDong(g, combo) } : {}) };
      const i = ds.findIndex((cu) => khoaHinh(cu.dong) === khoaHinh(v.dong));
      if (i < 0) ds.push(v); else ds[i] = v; // Như taoDanhSach của hộp cũ.
    });
    return ds;
  });
  const [loi, setLoi] = useState(""), [kiemTra, setKiemTra] = useState(false), [bao, setBao] = useState(""), [daGo, setDaGo] = useState(false);
  // Bấm ô, ± canh, − + phiếu bếp: tiêu điểm giữ ở nút vừa bấm; nút ấy vừa tắt hay biến mất thì về tiêu đề bước.
  useEffect(() => {
    const el = document.activeElement;
    if (el === document.body || (el instanceof HTMLButtonElement && el.disabled)) title.current?.focus();
  }, [lines]);
  // Dòng combo chưa chia đủ nhân chưa đem đi tính giá: backend sẽ từ chối combo_portions_mismatch.
  const quoteLines = lines.filter((v) => v.available && !thieuChia(v.dong, v.chia, menu)).map((v) => v.dong);
  const chiaThieu = lines.map((v) => thieuChia(v.dong, v.chia, menu)).find(Boolean) ?? "";
  const quote = useQuery({ queryKey: ["price-quotes", "favourite-draft", quoteLines], enabled: quoteLines.length > 0, retry: false,
    queryFn: async () => {
      const r = await call(api.POST("/price-quotes", { body: { lines: quoteLines } }));
      if (!r.ok || r.data.lines.length !== quoteLines.length || !Number.isFinite(r.data.total_vnd) || r.data.lines.some((d) => !Number.isFinite(d.line_total_vnd))) throw new Error("Chưa tính được giá. Hãy thử lại.");
      return r.data;
    },
  });
  const ten = name.trim();
  const loiTen = !ten || [...ten].length > 60 ? "Tên bộ cần từ 1 đến 60 ký tự." : "";
  const loiDong = !lines.length ? "Hãy chọn ít nhất một món." : lines.length > 20 ? "Mỗi bộ chỉ có tối đa 20 dòng món." : lines.some((d) => !d.available)
    ? "Có món hết bán. Hãy bỏ dòng hết bán trước khi lưu bộ." : lines.some(({ dong: d }) => !Number.isInteger(d.quantity) || d.quantity < 1 || d.quantity > 99) ? "Số lượng phải từ 1 đến 99." : chiaThieu;
  // Hết bán vẫn giữ trên phiếu, cho đi đến bước lưu để người dùng tự bỏ dòng.
  const thieu = step === 3 ? loiDong || loiTen : !lines.length ? "Hãy chọn ít nhất một món để tiếp tục." : step >= 1 ? chiaThieu : "";
  // Câu tên bộ chỉ đỏ (và đọc ngay) sau khi khách đã gõ hay đã bấm Lưu; trước đó là lời nhắc thường.
  const thieuDo = step === 3 && !!thieu && (thieu !== loiTen || daGo || kiemTra);
  const monMacDinh = (m: Menu["items"][number]): DongGui => ({ menu_item_id: m.menu_item_id, option_ids: chonNhom(m.option_groups, []), quantity: 1 });
  const comboMacDinh = (c: Menu["combos"][number]) => dongGui({ combo: c, quantity: 1, is_takeaway: false, portions: soSuat(c, 1) });
  // Dòng đang chia nhân không gộp với ô chọn ở bước 1: chạm ô combo thêm dòng mới.
  const timDong = (d: DongGui) => lines.findIndex((v) => v.available && !v.chia && khoaHinh(d.menu_combo_id !== undefined ? doiSoLuong(v.dong, 1, menu) : v.dong) === khoaHinh(d));
  function them(d: DongGui) {
    if (ghi.busy) return;
    const i = timDong(d), cu = lines[i];
    if (i < 0 && lines.length >= 20) { setLoi("Mỗi bộ chỉ có tối đa 20 dòng món."); return; }
    if (cu && cu.dong.quantity >= 99) { setLoi("Số lượng phải từ 1 đến 99."); return; }
    setLoi("");
    setLines(i < 0 ? [...lines, { dong: d, available: true }] : lines.map((v, j) => j === i ? { ...v, dong: doiSoLuong(v.dong, v.dong.quantity + 1, menu) } : v));
  }
  function suaLuaChon(i: number, option_ids: number[]) { datDong(i, { ...lines[i], dong: { ...lines[i].dong, option_ids } }); }
  // Dòng không chia trùng hình một dòng khác thì gộp số lượng; dòng đang chia giữ riêng.
  function datDong(i: number, moi: DongDia) {
    setLoi("");
    const trung = moi.chia ? -1 : lines.findIndex((v, j) => j !== i && !v.chia && khoaHinh(v.dong) === khoaHinh(moi.dong));
    if (trung < 0) { setLines(lines.map((v, j) => j === i ? moi : v)); return; }
    const quantity = lines[trung].dong.quantity + moi.dong.quantity;
    if (quantity > 99) { setLoi("Số lượng phải từ 1 đến 99."); return; }
    setLines(lines.map((v, j) => j === trung ? { ...v, dong: doiSoLuong(v.dong, quantity, menu) } : v).filter((_, j) => j !== i));
  }
  // Dòng combo: dựng lại suất từ bảng chia (hay từ một bộ lựa chọn chung khi không chia).
  function suatCombo(i: number, chia: Chia | undefined, ids: number[]) {
    const v = lines[i], combo = comboCua(v.dong, menu);
    if (!combo) return;
    datDong(i, { dong: { ...v.dong, portions: suatTuChia(combo, v.dong.quantity, chia ?? {}, ids) }, available: v.available, ...(chia ? { chia } : {}) });
  }
  function doiChia(i: number, monId: number, optionId: number, tang: boolean) {
    const v = lines[i], combo = comboCua(v.dong, menu);
    if (!v.chia || !combo) return;
    const c = { ...v.chia[monId] };
    c[optionId] = Math.max(0, (c[optionId] ?? 0) + (tang ? 1 : -1));
    suatCombo(i, { ...v.chia, [monId]: c }, phuCua(v.dong, combo));
  }
  function suaSoLuong(i: number, q: number) {
    const v = lines[i], combo = comboCua(v.dong, menu);
    setLoi("");
    if (!v.chia || !combo) { setLines(lines.map((x, j) => j === i ? { ...x, dong: doiSoLuong(x.dong, q, menu) } : x)); return; }
    const chia = doiSoChia(v.chia, combo, q);
    setLines(lines.map((x, j) => j === i ? { ...x, chia, dong: { ...x.dong, quantity: q, portions: suatTuChia(combo, q, chia, phuCua(x.dong, combo)) } } : x));
  }
  function sang(s: number) { setStep(s); setDaQua(Math.max(s, daQua)); setLoi(""); requestAnimationFrame(() => title.current?.focus()); }
  async function luu() {
    setKiemTra(true);
    if (loiTen || loiDong) return;
    const body = { name: ten, image_key: anh, lines: lines.map((v) => v.dong) };
    const ok = await ghi.gui(() => bo
      ? call(api.PUT("/customer-accounts/current/favourite-sets/{favourite_set_id}", { params: { path: { favourite_set_id: bo.favourite_set_id } }, body }))
      : call(api.POST("/customer-accounts/current/favourite-sets", { body: { kind: "rieng", ...body } })));
    if (ok) dong();
  }
  const options = (d: DongGui, i: number) => {
    const mon = menu.items.find((m) => m.menu_item_id === d.menu_item_id);
    return mon && mon.option_groups.length > 0 && <LuaChonChip groups={mon.option_groups} ids={d.option_ids ?? []} name={mon.item_name} disabled={ghi.busy || !lines[i].available} onChange={(ids) => suaLuaChon(i, ids)} />;
  };
  // YEUTHICHMOI-07: dòng combo chọn *Cùng một nhân* (một bộ chip cho mọi suất) hay *Chia theo từng cái* (khung đếm mỗi món).
  const chonNhanCombo = (i: number) => {
    const v = lines[i], d = v.dong, combo = comboCua(d, menu);
    if (!combo) return null;
    const ten = combo.name, tat = ghi.busy || !v.available;
    const nhom = [...new Map(combo.items.flatMap((m) => m.option_groups).map((g) => [g.option_group_id, g])).values()];
    // Khi chia, nhóm khác Nhân (Lượng nhân) là một lựa chọn cho cả dòng; suất Chay tự bỏ nó (chonNhom, luật 3).
    const nhomPhu = nhom.filter((g) => g.option_group_name !== "Nhân").map((g) => ({ ...g, prerequisite_option_ids: [] }));
    if (!coChia(combo)) return <MoTaDong dong={d} menu={menu} />;
    return <>
      <div className="yt-seg2" role="group" aria-label={`Cách chọn nhân ${ten}`}>
        <Button type="button" variant="outline" aria-pressed={!v.chia} disabled={tat} onClick={() => v.chia && suatCombo(i, undefined, idsChung(d, combo))}>Cùng một nhân</Button>
        <Button type="button" variant="outline" aria-pressed={!!v.chia} disabled={tat} onClick={() => !v.chia && datDong(i, { ...v, chia: chiaTuDong(d, combo) })}>Chia theo từng cái</Button>
      </div>
      {v.chia ? <>
        {combo.items.filter((m) => nhomNhan(m)).map((m) => <KhungChiaNhan key={m.menu_item_id} mon={m} quantity={d.quantity} dem={v.chia?.[m.menu_item_id]} disabled={tat}
          doi={(optionId, tang) => doiChia(i, m.menu_item_id, optionId, tang)} />)}
        {coHonHop(combo) && <Button type="button" variant="outline" className="yt-hon-hop" disabled={tat} onClick={() => suatCombo(i, honHopChia(combo, d.quantity, phuCua(d, combo)), phuCua(d, combo))}>Hỗn hợp: nửa Thịt · nửa Mộc nhĩ</Button>}
        {nhomPhu.length > 0 && <LuaChonChip groups={nhomPhu} ids={chonNhom(nhomPhu, phuCua(d, combo))} name={ten} disabled={tat} onChange={(ids) => suatCombo(i, v.chia, ids)} />}
      </> : <LuaChonChip groups={nhom} ids={chonNhom(nhom, idsChung(d, combo))} name={ten} disabled={tat} onChange={(ids) => suatCombo(i, undefined, ids)} />}
    </>;
  };
  const card = (d: DongGui, key: string | number, daThich = false) => {
    const i = timDong(d), q = i < 0 ? 0 : lines[i].dong.quantity;
    return <TheChon key={key} dong={d} menu={menu} daThich={daThich} quantity={q} disabled={ghi.busy || (i < 0 && lines.length >= 20) || q >= 99} them={() => them(d)} />;
  };
  return <Dialog open onOpenChange={(open) => { if (!open && !ghi.busy) dong(); }}>
    <DialogContent aria-modal="true" showCloseButton={false} className="yt-theme yt-builder" onEscapeKeyDown={(e) => { if (ghi.busy) e.preventDefault(); }}>
      <header className="yt-builder-header"><div><p className="yt-eyebrow">THEO KHẨU VỊ CỦA BẠN</p><DialogTitle>{bo ? "Sửa món yêu thích" : "Tạo món yêu thích"}</DialogTitle></div>
        <Button type="button" variant="ghost" aria-label="Đóng màn dựng bộ món" disabled={ghi.busy} onClick={dong}><X aria-hidden="true" /></Button>
      </header>
      <DialogDescription className="sr-only">Chọn món bạn thích và lưu thành bộ món của mình qua bốn bước.</DialogDescription>
      <nav className="yt-builder-steps" aria-label="Các bước dựng bộ món"><ol>{nhanBuoc.map((b, i) => <li key={b}>
        <button type="button" data-da-qua={i < step || undefined} disabled={ghi.busy || i > daQua} aria-current={step === i ? "step" : undefined} onClick={() => sang(i)}><i aria-hidden="true" />{i + 1}. {b}</button>
      </li>)}</ol></nav>
      <div className="yt-builder-workspace">
        <section className="yt-builder-choices" aria-labelledby={`${id}-buoc`}>
          <p className="yt-eyebrow">BƯỚC {step + 1} / 4</p><h2 ref={title} tabIndex={-1} id={`${id}-buoc`}>{buoc[step]}</h2><p className="yt-muted yt-step-description">{moTa[step]}</p>
          {step === 0 && <>
            <div className="yt-food-grid">{menu.items.filter(coNhan).map((m) => card(monMacDinh(m), m.menu_item_id))}</div>
            <h3 className="yt-combo-subtitle">Hoặc lấy nguyên combo</h3><div className="yt-food-grid">{menu.combos.map((c) => card(comboMacDinh(c), c.menu_combo_id))}</div>
            <h3 className="yt-combo-subtitle">Từ món bạn đã thả tim</h3><div className="yt-food-grid">{yeuThich.filter((d) => d.available).map((d) => card({ ...guiDong(d), quantity: 1 }, d.favourite_line_id, true))}</div>
            {/* Hộp cũ cho lưu chỉ món kèm; giữ đường chọn đó (nay chỉ canh) khi khách không lấy bánh. */}
            <Button type="button" variant="ghost" disabled={ghi.busy} onClick={() => sang(2)}>Chỉ chọn canh →</Button>
          </>}
          {step === 1 && <>{lines.map(({ dong: d, available }, i) => {
            const mon = menu.items.find((m) => m.menu_item_id === d.menu_item_id), tenMon = tenDong(d, menu);
            if (!mon?.option_groups.length && d.menu_combo_id === undefined) return null;
            return <section key={i} className="yt-filling-card" aria-label={`Chọn nhân ${tenMon}`}>
              <div className="yt-filling-heading"><AnhSanPham ten={tenMon} imageUrl={mon?.image_url} combo={d.menu_combo_id !== undefined} className="yt-filling-image" /><div><h3>{tenMon}</h3><p>Số lượng: {d.quantity}</p></div></div>
              {!available && <p>Hết bán — bỏ trước khi lưu</p>}{options(d, i)}{chonNhanCombo(i)}
            </section>;
          })}{!lines.some((v) => v.dong.menu_combo_id !== undefined || menu.items.find((m) => m.menu_item_id === v.dong.menu_item_id)?.option_groups.length) && <p className="yt-muted">Các món đã chọn không có lựa chọn nhân.</p>}</>}
          {step === 2 && <>
            {menu.items.filter((m) => !coNhan(m) && demTheoLuaChon(m)).map((m) => {
              const dongCua = (option_id: number): DongGui => ({ menu_item_id: m.menu_item_id, option_ids: [option_id], quantity: 1 });
              const dem = (option_id: number) => { const i = timDong(dongCua(option_id)); return i < 0 ? 0 : lines[i].dong.quantity; };
              return <KhungDemLuaChon key={m.menu_item_id} mon={m} dem={dem}
                disabled={(option_id, tang) => ghi.busy || (tang && (dem(option_id) >= 99 || (dem(option_id) === 0 && lines.length >= 20)))}
                doi={(option_id, tang) => {
                  if (tang) { them(dongCua(option_id)); return; }
                  const i = timDong(dongCua(option_id)); if (i < 0) return;
                  setLoi(""); const q = lines[i].dong.quantity;
                  setLines(q <= 1 ? lines.filter((_, j) => j !== i) : lines.map((v, j) => j === i ? { ...v, dong: { ...v.dong, quantity: q - 1 } } : v));
                }} />;
            })}
          </>}
          {step === 3 && <div className="yt-name-panel"><label htmlFor={`${id}-ten`}>Tên bộ món</label>
            <Input id={`${id}-ten`} value={name} disabled={ghi.busy} onChange={(e) => { setName(e.target.value); setDaGo(true); }} autoComplete="off" aria-invalid={kiemTra && !!loiTen} aria-describedby={`${id}-thieu`} />
            <p className="yt-muted">Lưu lại trong Bộ món của bạn, để lần sau chọn món nhanh hơn.</p>
            <ChonAnhBo giaTri={anh} chon={setAnh} disabled={ghi.busy} /><p className="yt-finished-note">Một đĩa bánh,<br />đúng ý mình.</p>
            <DemThanhPhanBo quote={quote} coConBan={lines.some((v) => v.available)} coHet={lines.some((v) => !v.available)} />
          </div>}
          {lines.length >= 20 && <p role="status">Mỗi bộ chỉ có tối đa 20 dòng món.</p>}
        </section>
        <PhieuBep lines={lines} menu={menu} quote={quote} busy={ghi.busy} sua={suaSoLuong} bo={(i) => { setLoi(""); setLines(lines.filter((_, j) => j !== i)); }}>
          <p id={`${id}-thieu`} className="yt-step-hint yt-muted" data-loi={thieuDo || undefined} role={thieuDo ? "alert" : undefined}>{thieu}</p>
          {loi && <p role="alert">{loi}</p>}{ghi.loi && <p role="alert">{ghi.loi}</p>}
          <ThanhHanhDongDay nhan="Chuyển bước dựng bộ món" className={`yt-builder-actions${step === 3 ? " yt-builder-actions-end" : ""}`}>
            <Button type="button" variant="outline" size="icon" aria-label="Quay lại" disabled={ghi.busy || step === 0} onClick={() => sang(step - 1)}><ChevronLeft aria-hidden="true" /></Button>
            {step === 3 && <Button type="button" variant="outline" disabled={ghi.busy || !quoteLines.length} onClick={() => { themDongVaoGio(quoteLines, menu); setBao(`Đã thêm ${ten || "các món đã chọn"} vào giỏ hàng.`); }}><ShoppingCart aria-hidden="true" />Vào giỏ</Button>}
            {step < 3 ? <Button type="button" disabled={ghi.busy || !!thieu} aria-describedby={`${id}-thieu`} onClick={() => sang(step + 1)}>{nhanBuoc[step + 1]}<ChevronRight aria-hidden="true" /></Button>
              : <Button type="button" disabled={ghi.busy || !!thieu} aria-describedby={`${id}-thieu`} onClick={() => void luu()}>{ghi.busy ? "Đang lưu…" : "Lưu"}</Button>}
          </ThanhHanhDongDay>
          {bao && <p role="status">{bao} <Link className="underline" href="/dat-mon">Xem giỏ hàng</Link></p>}
        </PhieuBep>
      </div>
    </DialogContent>
  </Dialog>;
}
