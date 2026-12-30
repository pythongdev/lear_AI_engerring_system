"use client";
// Danh sách món của trang Sản phẩm (SMN-05): ba dạng xem cùng dữ liệu, cùng thứ tự backend. Chỉ bày; giá là số /menu trả.

import { ChevronRight, Ellipsis } from "lucide-react";
import { useId } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import type { DangXem } from "@/components/shared/chuyen-dang-xem";
import { AnhSanPham } from "./anh-san-pham";
import type { useCombo } from "./du-lieu-danh-muc-combo";
import { tienGia, type useMenuGia } from "./du-lieu-menu-gia";
import { trangThaiMon, type Mon } from "./du-lieu-san-pham";

export type NguonPhu = { gia: ReturnType<typeof useMenuGia>; combo: ReturnType<typeof useCombo>; anhVersion: number };

/** Giá của tổ hợp mặc định (backend đánh dấu `is_default`); không có tổ hợp ấy thì tổ hợp đầu. Luôn kèm tên lựa chọn. */
function GiaMacDinh({ mon, gia }: { mon: Mon; gia: NguonPhu["gia"] }) {
  if (gia.isError) return <span className="text-muted-foreground">Chưa đọc được giá</span>;
  if (gia.isPending) return <span className="text-muted-foreground">Đang đọc giá…</span>;
  const cuaMon = gia.data.items.find((i) => i.menu_item_id === mon.menu_item_id);
  if (!cuaMon || cuaMon.prices.length === 0) return <span className="text-muted-foreground">Chưa có giá</span>;
  const luaChon = new Map(cuaMon.option_groups.flatMap((g) => g.options.map((o) => [o.menu_option_id, o] as const)));
  const p = cuaMon.prices.find((x) => x.option_ids.every((id) => luaChon.get(id)?.is_default)) ?? cuaMon.prices[0];
  if (p.unit_price_vnd === 0) return <span className="text-muted-foreground">Không tính tiền</span>;
  const ten = p.option_ids.map((id) => luaChon.get(id)?.option_name).filter(Boolean).join(" · ");
  return <><span className="font-semibold whitespace-nowrap text-brand tabular-nums">{tienGia(p.unit_price_vnd)}</span>
    {ten && <span className="text-sm text-muted-foreground"> {ten}</span>}</>;
}

/** Đếm combo còn hiện có món này; combo đã ẩn không tính. */
function soCombo(mon: Mon, combo: NguonPhu["combo"]) {
  if (combo.isPending) return "";
  if (!combo.data) return "Chưa đọc được combo";
  const n = combo.data.combos.filter((c) => c.hidden_at === null && c.items.some((i) => i.menu_item_id === mon.menu_item_id)).length;
  return n === 0 ? "Chưa có trong combo nào" : `Có trong ${n} combo`;
}

const khung: Record<DangXem, { ul: string; li: string; anh: string; chu: string }> = {
  the: { ul: "grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4 xl:grid-cols-6", li: "flex flex-col gap-2", anh: "aspect-[4/3] w-full", chu: "" },
  "danh-sach": { ul: "divide-y rounded-xl border bg-card", li: "flex items-center gap-3 p-3", anh: "size-16", chu: "flex-1" },
  gon: { ul: "divide-y rounded-xl border bg-card", li: "flex min-h-11 items-center gap-3 px-3 py-2", anh: "", chu: "flex flex-1 flex-wrap items-baseline justify-between gap-x-3" },
};

function DongMon({ mon, dang, moMon, nguon }: { mon: Mon; dang: DangXem; moMon: (m: Mon) => void; nguon: NguonPhu }) {
  const k = khung[dang];
  // Nút phủ cả dòng bằng ::after: chạm đâu cũng mở, mà tên nút vẫn chỉ là tên món.
  return <li className={cn("relative min-w-0 rounded-lg transition-colors hover:bg-muted/60 active:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring", k.li)}>
    {dang !== "gon" && <AnhSanPham ten={mon.item_name} imageUrl={mon.image_url} anhVersion={nguon.anhVersion} className={k.anh} chuAnh={dang === "the" ? "text-sm" : "sr-only"} />}
    <div className={cn("min-w-0 [overflow-wrap:anywhere]", k.chu)}>
      <button type="button" onClick={() => moMon(mon)} className="text-left font-semibold outline-none after:absolute after:inset-0 after:content-['']">
        <span className="sr-only">Cập nhật</span>{" "}{mon.item_name}
      </button>
      <p>{trangThaiMon(mon) === "chua-ban" ? <span className="text-sm font-medium">Chưa bán, khách chưa thấy</span> : mon.discontinued ? <span className="text-sm font-medium text-destructive">Ngừng bán</span> : <GiaMacDinh mon={mon} gia={nguon.gia} />}</p>
      <p className={cn("text-sm text-muted-foreground", dang === "gon" && "w-full")}>{soCombo(mon, nguon.combo)}</p>
    </div>
    {dang !== "the" && <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />}
  </li>;
}

export function NhomMon({ ten, items, dang, moMon, nguon, moViec }: { moViec?: () => void; ten: string; items: Mon[]; dang: DangXem; moMon: (m: Mon) => void; nguon: NguonPhu }) {
  const id = useId();
  return <section aria-labelledby={id} className="min-w-0 space-y-3">
    <div className="flex min-h-11 items-center gap-2"><h2 id={id} className="text-xl font-semibold">{ten}</h2>
      {items.length > 0 && <span className="text-sm text-muted-foreground">{items.length} món</span>}
      {moViec && <Button variant="ghost" size="icon" className="ml-auto size-11" aria-label={`Việc của danh mục ${ten}`} onClick={moViec}><Ellipsis aria-hidden="true" /></Button>}</div>
    {items.length === 0 ? <p className="text-muted-foreground">Chưa có món. Khách chưa thấy danh mục này.</p>
      : <ul className={khung[dang].ul}>{items.map((m) => <DongMon key={m.menu_item_id} mon={m} dang={dang} moMon={moMon} nguon={nguon} />)}</ul>}
  </section>;
}
