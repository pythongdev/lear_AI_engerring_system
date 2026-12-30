"use client";
// Xếp thứ tự menu (SMN-12, danh-muc.md §5 *Xếp thứ tự*): một lần lưu cho cả danh mục và món. Danh sách luôn lấy từ bản vừa đọc; có người
// đổi menu giữa chừng thì backend từ chối (menu_order_stale) và ngăn bày lại bản mới, không tự trộn.
import { ArrowDown, ArrowUp } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { cn } from "cn";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useGiuPhanDangGhi, useNutLuiDong } from "@/components/shared/giu-phan-dang-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { loiMenu, useXepThuTu } from "./du-lieu-danh-muc-combo";
import type { DanhSachMon } from "./du-lieu-san-pham";
import { vienRo } from "./khung-trang";

type Nhom = DanhSachMon["categories"];
function doiCho<T>(ds: T[], i: number, j: number) { const kq = [...ds]; [kq[i], kq[j]] = [kq[j], kq[i]]; return kq; }

export function NganXepThuTu({ data, dong, bao }: { data: DanhSachMon; dong: () => void; bao: (chu: string) => void }) {
  const luu = useXepThuTu();
  const qc = useQueryClient();
  const giu = useGiuPhanDangGhi();
  const [xep, setXep] = useState<Nhom | null>(null);
  const [viTri, setViTri] = useState("");
  const [loi, setLoi] = useState("");
  const nhom = xep ?? data.categories;
  const roi = () => giu.thu(dong);
  useNutLuiDong(true, roi);

  const nut = (ten: string, i: number, tong: number, doi: (j: number) => void, donVi: string) => ([[-1, "lên", ArrowUp], [1, "xuống", ArrowDown]] as const).map(([d, chu, Hinh]) => {
    const j = i + d, het = j < 0 || j >= tong;
    // Không dùng disabled: tới đầu hay cuối thì nút vẫn giữ con trỏ bàn phím.
    return <Button key={chu} type="button" variant="outline" className="size-11 aria-disabled:opacity-50" aria-disabled={het} aria-label={`Đưa ${ten} ${chu}`} onClick={() => {
      if (luu.isPending) return;
      if (het) { setViTri(`${ten} đã ở ${d < 0 ? "đầu" : "cuối"}.`); return; }
      doi(j); giu.ghi(); setLoi(""); setViTri(`${ten}: ${donVi} ${j + 1} trên ${tong}.`);
    }}><Hinh aria-hidden="true" /></Button>;
  });
  async function gui() {
    if (luu.isPending) return;
    setLoi("");
    const r = await luu.mutateAsync({ categories: nhom.map((c) => ({ menu_category_id: c.menu_category_id, menu_item_ids: c.items.map((m) => m.menu_item_id) })) });
    if (r.ok) { giu.sach(); bao("Đã lưu thứ tự menu. Khách thấy đúng thứ tự này."); dong(); return; }
    // Bản đang xếp đã cũ: bỏ nó, bày bản vừa đọc lại.
    if (r.failure.kind === "rejected" && r.failure.code === "menu_order_stale") { 
      giu.sach(); setXep(null); setViTri("");
      // Lưu xong hook đã chờ đọc lại; đọc hỏng thì danh sách đang bày vẫn là bản cũ, không được gọi là mới.
      if (qc.getQueryState(["menu-categories"])?.status === "error") {
        setLoi("Menu vừa có người đổi nên chưa lưu, mà chưa đọc được danh sách mới. Hãy đóng ngăn và bấm Đọc lại danh sách.");
        return;
      }
    }
    setLoi(loiMenu(r.failure));
  }
  return <><NganDay open onOpenChange={(v) => { if (!v) roi(); }} tieuDe="Xếp thứ tự menu" moTa="Khách thấy đúng thứ tự này. Combo luôn ở dưới cùng." className={vienRo} chan={<>
    <Button variant="outline" className="min-h-11 text-base" onClick={() => { giu.sach(); dong(); }}>Thôi</Button>
    <Button className="min-h-11 text-base" disabled={luu.isPending || xep === null} onClick={() => void gui()}>{luu.isPending ? "Đang lưu…" : "Lưu thứ tự"}</Button></>}>
    <div className="space-y-4 text-base">
      <p role="status" className="sr-only">{viTri}</p>
      {loi && <Alert role="alert" variant="destructive"><AlertDescription className="text-base">{loi}</AlertDescription></Alert>}
      <ul aria-label="Danh mục" className="space-y-4">{nhom.map((c, i) => <li key={c.menu_category_id}>
        <div className="flex items-center gap-2"><h3 className="min-w-0 flex-1 text-xl font-semibold wrap-anywhere">{c.name}</h3>
          {nut(`nhóm ${c.name}`, i, nhom.length, (j) => setXep(doiCho(nhom, i, j)), "nhóm thứ")}</div>
        {c.items.length === 0 ? <p className="text-sm text-muted-foreground">Chưa có món.</p>
          : <ul aria-label={`Món trong ${c.name}`} className="mt-1 divide-y">{c.items.map((m, k) => <li key={m.menu_item_id} className="flex items-center gap-2 py-1 pl-3">
            <span className={cn("min-w-0 flex-1 wrap-anywhere", m.discontinued && "text-muted-foreground")}>{m.item_name}{m.discontinued && <span className="block text-sm">{m.first_sold_at === null ? "chưa bán" : "đang ngừng bán"}</span>}</span>
            {nut(m.item_name, k, c.items.length, (j) => setXep(nhom.map((x) => x === c ? { ...x, items: doiCho(x.items, k, j) } : x)), "món thứ")}</li>)}</ul>}
      </li>)}</ul>
      {data.uncategorized_items.length > 0 && <p className="text-muted-foreground">{data.uncategorized_items.length} món chưa xếp danh mục đứng sau các nhóm này.</p>}
    </div></NganDay>{giu.hoi}</>;
}
