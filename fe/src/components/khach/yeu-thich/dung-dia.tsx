"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ShoppingCart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThanhHanhDongDay } from "@/components/shared/thanh-hanh-dong-day";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AnhSanPham } from "@/app/chu-quan/_components/anh-san-pham";
import { chonNhom, dongGui, soSuat } from "@/components/shared/bo-soan-mon";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { doiSoLuong, guiDong, khoaHinh, themDongVaoGio, useGhiYeuThich, type Bo, type Dong, type DongGui, type Menu } from "./du-lieu";
import { LuaChonChip } from "./lua-chon";
import { MoTaDong, tenDong } from "./the";
import { coNhan, Dia } from "./dia";
import { useDuaGap } from "./dua-gap";
import { PhieuBep, type DongDia } from "./phieu-bep";
import { demTheoLuaChon, KhungDemLuaChon, TheChon } from "./the-chon";

const buoc = ["Chọn bánh", "Chọn nhân", "Món kèm", "Đặt tên và lưu"];
const nhanBuoc = ["Chọn bánh", "Chọn nhân", "Món kèm", "Đặt tên"];
const moTa = ["Chạm để thêm một cái. Chạm tiếp để thêm nữa.", "Chọn nhân cho từng dòng món trên đĩa.", "Thêm món bạn thích, hoặc tiếp tục nếu đã đủ.", "Đặt một cái tên để dễ tìm lại lần sau."];

export function DungDia({ bo, menu, yeuThich, dong, moiDangNhap }: {
  bo?: Bo; menu: Menu; yeuThich: Dong[]; dong: () => void; moiDangNhap: () => void;
}) {
  const api = useApi(), ghi = useGhiYeuThich(moiDangNhap), id = useId(), dua = useDuaGap();
  const title = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0), [daQua, setDaQua] = useState(0);
  const [name, setName] = useState(bo?.name ?? "");
  const [lines, setLines] = useState<DongDia[]>(() => {
    const ds: DongDia[] = [];
    bo?.lines.forEach((d) => {
      const v = { dong: guiDong(d), available: d.available }, i = ds.findIndex((cu) => khoaHinh(cu.dong) === khoaHinh(v.dong));
      if (i < 0) ds.push(v); else ds[i] = v; // Như taoDanhSach của hộp cũ.
    });
    return ds;
  });
  const [loi, setLoi] = useState(""), [kiemTra, setKiemTra] = useState(false), [bao, setBao] = useState("");
  const quoteLines = lines.filter((v) => v.available).map((v) => v.dong);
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
    ? "Có món hết bán. Hãy bỏ dòng hết bán trước khi lưu bộ." : lines.some(({ dong: d }) => !Number.isInteger(d.quantity) || d.quantity < 1 || d.quantity > 99) ? "Số lượng phải từ 1 đến 99." : "";
  // Hết bán vẫn giữ trên phiếu, cho đi đến bước lưu để người dùng tự bỏ dòng.
  const thieu = step === 3 ? loiDong || loiTen : !lines.length ? "Hãy chọn ít nhất một món để tiếp tục." : "";
  const monMacDinh = (m: Menu["items"][number]): DongGui => ({ menu_item_id: m.menu_item_id, option_ids: chonNhom(m.option_groups, []), quantity: 1 });
  const comboMacDinh = (c: Menu["combos"][number]) => dongGui({ combo: c, quantity: 1, is_takeaway: false, portions: soSuat(c, 1) });
  const timDong = (d: DongGui) => lines.findIndex((v) => v.available && khoaHinh(d.menu_combo_id !== undefined ? doiSoLuong(v.dong, 1, menu) : v.dong) === khoaHinh(d));
  function them(d: DongGui, source?: HTMLElement) {
    if (ghi.busy) return;
    const i = timDong(d), cu = lines[i];
    if (i < 0 && lines.length >= 20) { setLoi("Mỗi bộ chỉ có tối đa 20 dòng món."); return; }
    if (cu && cu.dong.quantity >= 99) { setLoi("Số lượng phải từ 1 đến 99."); return; }
    setLoi("");
    setLines(i < 0 ? [...lines, { dong: d, available: true }] : lines.map((v, j) => j === i ? { ...v, dong: doiSoLuong(v.dong, v.dong.quantity + 1, menu) } : v));
    if (source) dua.bay(source, d);
  }
  function suaLuaChon(i: number, option_ids: number[]) {
    const moi = { ...lines[i], dong: { ...lines[i].dong, option_ids } };
    const trung = lines.findIndex((v, j) => j !== i && khoaHinh(v.dong) === khoaHinh(moi.dong));
    if (trung < 0) { setLines(lines.map((v, j) => j === i ? moi : v)); return; }
    const quantity = lines[trung].dong.quantity + moi.dong.quantity;
    if (quantity > 99) { setLoi("Số lượng phải từ 1 đến 99."); return; }
    setLines(lines.map((v, j) => j === trung ? { ...v, dong: { ...v.dong, quantity } } : v).filter((_, j) => j !== i));
  }
  function sang(s: number) { setStep(s); setDaQua(Math.max(s, daQua)); setLoi(""); requestAnimationFrame(() => title.current?.focus()); }
  async function luu() {
    setKiemTra(true);
    if (loiTen || loiDong) return;
    const body = { name: ten, lines: lines.map((v) => v.dong) };
    const ok = await ghi.gui(() => bo
      ? call(api.PUT("/customer-accounts/current/favourite-sets/{favourite_set_id}", { params: { path: { favourite_set_id: bo.favourite_set_id } }, body }))
      : call(api.POST("/customer-accounts/current/favourite-sets", { body: { kind: "rieng", ...body } })));
    if (ok) dong();
  }
  const options = (d: DongGui, i: number) => {
    const mon = menu.items.find((m) => m.menu_item_id === d.menu_item_id);
    return mon && mon.option_groups.length > 0 && <LuaChonChip groups={mon.option_groups} ids={d.option_ids ?? []} name={mon.item_name} disabled={ghi.busy || !lines[i].available} onChange={(ids) => suaLuaChon(i, ids)} />;
  };
  const card = (d: DongGui, key: string | number, daThich = false) => {
    const i = timDong(d), q = i < 0 ? 0 : lines[i].dong.quantity;
    return <TheChon key={key} dong={d} menu={menu} daThich={daThich} quantity={q} disabled={ghi.busy || (i < 0 && lines.length >= 20) || q >= 99} them={(source) => them(d, source)}>
      {step === 2 && lines.map((v, n) => v.dong.menu_item_id === d.menu_item_id && v.dong.menu_combo_id === undefined ? <div key={n}>{options(v.dong, n)}</div> : null)}
    </TheChon>;
  };
  return <Dialog open onOpenChange={(open) => { if (!open && !ghi.busy) dong(); }}>
    <DialogContent aria-modal="true" showCloseButton={false} className="yt-theme yt-builder" onEscapeKeyDown={(e) => { if (ghi.busy) e.preventDefault(); }}>
      <header className="yt-builder-header"><div><p className="yt-eyebrow">THEO KHẨU VỊ CỦA BẠN</p><DialogTitle>{bo ? "Sửa món yêu thích" : "Tạo món yêu thích"}</DialogTitle></div>
        <Button type="button" variant="ghost" aria-label="Đóng màn dựng đĩa" disabled={ghi.busy} onClick={dong}><X aria-hidden="true" /></Button>
      </header>
      <DialogDescription className="sr-only">Chọn món bạn thích và lưu thành bộ món của mình qua bốn bước.</DialogDescription>
      <nav className="yt-builder-steps" aria-label="Các bước dựng đĩa"><ol>{nhanBuoc.map((b, i) => <li key={b}>
        <button type="button" data-da-qua={i < step || undefined} disabled={ghi.busy || i > daQua} aria-current={step === i ? "step" : undefined} onClick={() => sang(i)}><i aria-hidden="true" />{i + 1}. {b}</button>
      </li>)}</ol></nav>
      <div className="yt-builder-workspace">
        <section className="yt-builder-choices" aria-labelledby={`${id}-buoc`}>
          <p className="yt-eyebrow">BƯỚC {step + 1} / 4</p><h2 ref={title} tabIndex={-1} id={`${id}-buoc`}>{buoc[step]}</h2><p className="yt-muted yt-step-description">{moTa[step]}</p>
          {step === 0 && <>
            <div className="yt-food-grid">{menu.items.filter(coNhan).map((m) => card(monMacDinh(m), m.menu_item_id))}</div>
            <h3 className="yt-combo-subtitle">Hoặc lấy nguyên combo</h3><div className="yt-food-grid">{menu.combos.map((c) => card(comboMacDinh(c), c.menu_combo_id))}</div>
            <h3 className="yt-combo-subtitle">Từ món bạn đã thả tim</h3><div className="yt-food-grid">{yeuThich.filter((d) => d.available).map((d) => card({ ...guiDong(d), quantity: 1 }, d.favourite_line_id, true))}</div>
            {/* Hộp cũ cho lưu chỉ món kèm; giữ đường chọn đó khi thực đơn không có bánh. */}
            <Button type="button" variant="ghost" disabled={ghi.busy} onClick={() => sang(2)}>Chỉ chọn món kèm →</Button>
          </>}
          {step === 1 && <>{lines.map(({ dong: d, available }, i) => {
            const mon = menu.items.find((m) => m.menu_item_id === d.menu_item_id), tenMon = tenDong(d, menu);
            if (!mon?.option_groups.length && d.menu_combo_id === undefined) return null;
            return <section key={i} className="yt-filling-card" aria-label={`Chọn nhân ${tenMon}`}>
              <div className="yt-filling-heading"><AnhSanPham ten={tenMon} imageUrl={mon?.image_url} combo={d.menu_combo_id !== undefined} className="yt-filling-image" /><div><h3>{tenMon}</h3><p>Số lượng: {d.quantity}</p></div></div>
              {!available && <p>Hết bán — bỏ trước khi lưu</p>}{options(d, i)}{d.menu_combo_id !== undefined && <MoTaDong dong={d} menu={menu} />}
            </section>;
          })}{!lines.some((v) => v.dong.menu_combo_id !== undefined || menu.items.find((m) => m.menu_item_id === v.dong.menu_item_id)?.option_groups.length) && <p className="yt-muted">Các món đã chọn không có lựa chọn nhân.</p>}</>}
          {step === 2 && <>
            <div className="yt-food-grid">{menu.items.filter((m) => !coNhan(m) && !demTheoLuaChon(m)).map((m) => card(monMacDinh(m), m.menu_item_id))}</div>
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
            <Input id={`${id}-ten`} value={name} disabled={ghi.busy} onChange={(e) => setName(e.target.value)} autoComplete="off" aria-invalid={kiemTra && !!loiTen} aria-describedby={`${id}-thieu`} />
            <p className="yt-muted">Lưu lại trong Bộ món của bạn, để lần sau chọn món nhanh hơn.</p><p className="yt-finished-note">Một đĩa bánh,<br />đúng ý mình.</p>
          </div>}
          {lines.length >= 20 && <p role="status">Mỗi bộ chỉ có tối đa 20 dòng món.</p>}
        </section>
        <div className="yt-plate-drop" onDragOver={(e) => { if (!ghi.busy) e.preventDefault(); }} onDrop={(e) => {
          e.preventDefault();
          // Chỉ nhận đúng một thẻ đang có trên màn, không nhận dữ liệu kéo từ ngoài app.
          const raw = e.dataTransfer.getData("text/plain");
          const choices = [...menu.items.map(monMacDinh), ...menu.combos.map(comboMacDinh), ...yeuThich.filter((d) => d.available).map((d) => ({ ...guiDong(d), quantity: 1 }))];
          const hit = choices.find((d) => JSON.stringify(d) === raw); if (hit) them(hit);
        }}><Dia lines={lines.map((v) => v.dong)} dangBay={dua.dangBay} menu={menu} /></div>
        <PhieuBep lines={lines} menu={menu} quote={quote} busy={ghi.busy} sua={(i, q) => { setLoi(""); setLines(lines.map((v, j) => j === i ? { ...v, dong: doiSoLuong(v.dong, q, menu) } : v)); }} bo={(i) => { setLoi(""); setLines(lines.filter((_, j) => j !== i)); }}>
          <p id={`${id}-thieu`} className="yt-step-hint yt-muted" role={step === 3 && thieu ? "alert" : undefined}>{thieu}</p>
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
      {dua.layer}
    </DialogContent>
  </Dialog>;
}
