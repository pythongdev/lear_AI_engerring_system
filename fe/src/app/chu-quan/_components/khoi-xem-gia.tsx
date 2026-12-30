"use client";
// Khối "N combo cần xem lại giá" (SMN-15, ADR-190 điểm 9), dùng chung cho Menu & giá và Combo. Máy chỉ nhắc: giữ giá cũ hay sửa là chủ quán chọn,
// hai nút nặng ngang nhau. Giữ rồi thì có tám giây để hoàn tác.
import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import type { ApiFailure } from "@/lib/api/client";
import { loiMenu } from "./du-lieu-danh-muc-combo";
import { tienGia } from "./du-lieu-menu-gia";
import { useKhoaGioBan } from "./du-lieu-san-pham";
import { useGiuGia, useXemGia, type CanXemGia, type LyDoXemGia } from "./du-lieu-xem-gia";
import { leChu } from "./khung-trang";

const TAM_GIAY = 8000, HIEN_SAN = 3;
type DaGiu = Pick<CanXemGia, "menu_combo_id" | "name" | "price_vnd" | "review_code"> & { lan: number };

function chuLyDo(l: LyDoXemGia): string {
  const tuDen = () => `từ ${tienGia(l.from_vnd ?? 0)} ${(l.to_vnd ?? 0) > (l.from_vnd ?? 0) ? "lên" : "xuống"} ${tienGia(l.to_vnd ?? 0)}`;
  switch (l.kind) {
    case "unhidden": return "Vừa hiện lại, giá có thể đã cũ";
    case "component_price": return `Giá gốc ${l.name} ${tuDen()}`;
    case "option_surcharge": return `Phụ thu món lẻ của ${l.name} ${tuDen()}`;
    case "component_quantity": return l.to_quantity === 0 ? `${l.item_name} đã gỡ ${l.name}` : l.from_quantity === 0 ? `${l.item_name} có thêm ${l.to_quantity} ${l.name}` : `${l.item_name}: ${l.name} từ ${l.from_quantity} thành ${l.to_quantity} phần`;
  }
}
const loiXemGia = (f: ApiFailure) => f.kind !== "rejected" ? "Chưa xác nhận được kết quả. Đang đọc lại danh sách."
  : f.code === "menu_combo_price_review_stale" ? "Vừa có người đổi giá hoặc đã giữ giá combo này, nên chưa ghi gì. Đây là danh sách mới."
  : f.code.startsWith("menu_combo_price_decision_") ? "Lần giữ giá này không hoàn tác được nữa. Đây là danh sách mới." : loiMenu(f);

export function KhoiXemGia({ sua, suaDuoc }: { sua: (id: number) => void; suaDuoc: boolean }) {
  const ds = useXemGia(), { giu, hoanTac } = useGiuGia(), gioBan = useKhoaGioBan();
  const [daGiu, setDaGiu] = useState<DaGiu[]>([]);
  const [loi, setLoi] = useState("");
  const [het, setHet] = useState(false);
  const chot = useRef(new Set<number>()), hen = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  useEffect(() => { const h = hen.current; return () => h.forEach(clearTimeout); }, []);
  const bo = (lan: number) => { clearTimeout(hen.current.get(lan)); hen.current.delete(lan); setDaGiu((x) => x.filter((d) => d.lan !== lan)); };
  const henBo = (lan: number) => { clearTimeout(hen.current.get(lan)); hen.current.set(lan, setTimeout(() => bo(lan), TAM_GIAY)); };
  // Vừa giữ xong mà danh sách mới chưa về thì combo ấy đã rời danh sách; có lý do mới thì dấu khác nên vẫn hiện.
  const can = (ds.data ?? []).filter((c) => !daGiu.some((d) => d.menu_combo_id === c.menu_combo_id && d.review_code === c.review_code));

  const chuSua = gioBan ? "Sửa sau 11:00" : "Sửa giá";

  async function motLan(id: number, viec: () => Promise<void>) {
    if (chot.current.has(id)) return;
    chot.current.add(id); setLoi("");
    try { await viec(); } finally { chot.current.delete(id); }
  }
  const bamGiu = (c: CanXemGia) => motLan(c.menu_combo_id, async () => {
    const r = await giu.mutateAsync(c);
    if (!r.ok) { setLoi(`${c.name}: ${loiXemGia(r.failure)}`); return; }
    const lan = r.data.menu_combo_price_decision_id;
    setDaGiu((x) => [...x.filter((d) => d.menu_combo_id !== c.menu_combo_id), { ...c, lan }]);
    henBo(lan);
  });
  const bamHoanTac = (d: DaGiu) => motLan(d.menu_combo_id, async () => {
    clearTimeout(hen.current.get(d.lan)); // đang chờ máy chủ thì nút không được tự mất
    const r = await hoanTac.mutateAsync({ menu_combo_id: d.menu_combo_id, menu_combo_price_decision_id: d.lan });
    if (!r.ok) setLoi(`${d.name}: ${loiXemGia(r.failure)}`);
    // Chưa rõ đã hoàn tác chưa thì giữ nút thêm tám giây: bấm lại an toàn, máy chủ từ chối lần thứ hai.
    if (r.ok || r.failure.kind === "rejected") bo(d.lan); else henBo(d.lan);
  });

  if (ds.isError && !ds.data) return <p role="alert" className={leChu}>Chưa đọc được danh sách combo cần xem lại giá.</p>;
  if (can.length === 0 && daGiu.length === 0 && !loi) return null;
  return <section aria-label="Combo cần xem lại giá" className={cn("space-y-3", leChu)}>
    {can.length > 0 && <><div><h2 className="text-xl font-semibold">{can.length} combo cần xem lại giá</h2>
      <p className="text-sm text-muted-foreground">Máy không tự đổi giá combo.{gioBan && " Đang giờ bán, giá sửa được sau 11:00; giữ giá cũ thì bấm lúc nào cũng được."}</p></div></>}
    {loi && <p role="alert" className="text-destructive">{loi}</p>}
    <div role="status" className="space-y-2 empty:hidden">{daGiu.map((d) => <div key={d.lan} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border bg-card p-3">
      <p className="min-w-0 flex-1 basis-48 [overflow-wrap:anywhere]">{d.name} giữ giá {tienGia(d.price_vnd)}.</p>
      <Button variant="outline" className="min-h-11" aria-label={`Hoàn tác giữ giá ${d.name}`} onClick={() => void bamHoanTac(d)}>Hoàn tác</Button></div>)}</div>
    {can.length > 0 && <ul className="divide-y rounded-xl border bg-card">{can.slice(0, het ? undefined : HIEN_SAN).map((c) => <li key={c.menu_combo_id} className="grid gap-3 p-3 sm:grid-cols-[1fr_auto] sm:items-center">
      <div className="min-w-0 [overflow-wrap:anywhere]"><p className="font-semibold">{c.name}, <span className="whitespace-nowrap tabular-nums">{tienGia(c.price_vnd)}</span></p>
        <ul className="text-sm tabular-nums">{c.reasons.map((l) => { const chu = chuLyDo(l); return <li key={chu}>{chu}</li>; })}</ul></div>
      <div className="grid grid-cols-2 gap-2 sm:w-80"><Button variant="outline" className="min-h-11 text-base" aria-label={`Giữ giá cũ ${c.name}`} onClick={() => void bamGiu(c)}>Giữ giá cũ</Button>
        <Button variant="outline" className="min-h-11 text-base" disabled={gioBan === true || !suaDuoc} aria-label={`${chuSua} ${c.name}`} onClick={() => sua(c.menu_combo_id)}>{chuSua}</Button></div></li>)}</ul>}
    {can.length > HIEN_SAN && <Button variant="outline" className="min-h-11" aria-expanded={het} onClick={() => setHet(!het)}>{het ? "Thu gọn" : `Xem đủ ${can.length} combo`}</Button>}
  </section>;
}
