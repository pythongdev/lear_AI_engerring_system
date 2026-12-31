"use client";
// Trang Topping (T-210, dựng lại SMN-08, master_plan/shop-facts.md §8.9 *QUẢN LÝ TOPPING*): mỗi nhóm một thẻ gọn, chạm một lựa chọn để
// đổi mức cộng cho MỖI phần nhận nhân, ẩn hay bật lại. Màn không tính giá; mọi con số là số backend trả.
import { KhungXuongDoc } from "@/components/shared/khung-tai";
import { ChevronRight, Plus } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "cn";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { BiaTrang } from "./bia-trang";
import { tienGia } from "./du-lieu-menu-gia";
import { useSanPham } from "./du-lieu-san-pham";
import { useTopping, type LuaChonTopping, type NhomTopping } from "./du-lieu-topping";
import { leChu, vienRo } from "./khung-trang";
import { NganLuaChon, NganThemLuaChon } from "./ngan-lua-chon";

type Mo = { nhom: number; luaChon?: number } | null;

function DongLuaChon({ o, phu, tinhTien, dang, mo }: { o: LuaChonTopping; phu: string; tinhTien: boolean; dang: DangXem; mo: () => void }) {
  return <li className={cn("relative flex min-h-11 items-center gap-3 px-3 transition-colors hover:bg-muted/60 active:bg-muted has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring",
    dang === "gon" ? "py-1" : "py-3", dang === "the" && "flex-col items-start justify-between gap-1 rounded-xl border bg-card")}>
    <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
      <button type="button" onClick={mo} className="text-left font-semibold outline-none after:absolute after:inset-0 after:content-['']">{o.name}</button>
      {phu && <p className="text-sm text-muted-foreground">{phu}</p>}</div>
    <div className={cn("flex shrink-0", dang === "the" ? "flex-wrap items-center gap-2" : "flex-col items-end gap-1 text-right")}>{tinhTien && <span className="font-semibold tabular-nums">{o.surcharge_vnd > 0 && "+"}{tienGia(o.surcharge_vnd)}</span>}
      {o.is_default && <span className="rounded-md bg-muted px-2 text-sm">Mặc định</span>}</div>
    {dang !== "the" && <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />}
  </li>;
}

function KhoiNhom({ nhom, tatCa, tenMon, tinhTien, dang, mo }: { nhom: NhomTopping; tatCa: NhomTopping[]; tenMon: string; tinhTien: boolean; dang: DangXem; mo: (m: Mo) => void }) {
  const id = useId();
  const nhomSau = tatCa.filter((g) => g.option_group_id !== nhom.option_group_id && nhom.options.some((o) => g.prerequisite_option_ids.includes(o.menu_option_id)));
  const phu = (o: LuaChonTopping) => nhomSau.map((g) => `${g.prerequisite_option_ids.includes(o.menu_option_id) ? "Chọn được" : "Không chọn"} ${g.name.toLocaleLowerCase("vi-VN")}`).join(", ");
  const khiChon = tatCa.flatMap((g) => g.options).filter((o) => o.hidden_at === null && nhom.prerequisite_option_ids.includes(o.menu_option_id)).map((o) => o.name);
  const dong = (cac: LuaChonTopping[]) => <ul className={cn(dang === "the" ? "grid grid-cols-2 gap-2 lg:grid-cols-4" : "divide-y rounded-xl border bg-card")}>{cac.map((o) =>
    <DongLuaChon key={o.menu_option_id} o={o} phu={phu(o)} tinhTien={tinhTien} dang={dang} mo={() => mo({ nhom: nhom.option_group_id, luaChon: o.menu_option_id })} />)}</ul>;
  const hien = nhom.options.filter((o) => o.hidden_at === null), an = nhom.options.filter((o) => o.hidden_at !== null);
  return <section aria-labelledby={id} className="space-y-2">
    <div className="flex items-center justify-between gap-3"><div className="min-w-0"><h2 id={id} className="text-xl font-semibold">{nhom.name}</h2>
      <p className="text-sm text-muted-foreground">{[!tinhTien && "Không tính tiền", nhom.prerequisite_option_ids.length ? `Hiện khi khách chọn ${khiChon.join(", ") || "một lựa chọn đang ẩn"}` : "Luôn hiện", tenMon].filter(Boolean).join(". ")}</p></div>
      <Button variant="outline" className="min-h-11 shrink-0" aria-label={`Thêm vào ${nhom.name}`} onClick={() => mo({ nhom: nhom.option_group_id })}><Plus aria-hidden="true" />Thêm</Button></div>
    {hien.length === 0 ? <p>Chưa có lựa chọn nào đang hiện.</p> : dong(hien)}
    {an.length > 0 && <details><summary className="flex min-h-11 cursor-pointer items-center text-muted-foreground">Đã ẩn {an.length}: {an.map((o) => o.name).join(", ")}</summary>{dong(an)}</details>}
  </section>;
}

export function TrangTopping() {
  const query = useTopping();
  const sanPham = useSanPham();
  const data = query.data;
  const [thongBao, bao] = useState<string | null>(null);
  const [dang, setDang] = useState<DangXem>("danh-sach");
  const [mo, setMo] = useState<Mo>(null);
  const mon = sanPham.data && !sanPham.isError ? [...sanPham.data.categories.flatMap((c) => c.items), ...sanPham.data.uncategorized_items] : null;
  const cuaNhom = (g: NhomTopping) => mon?.filter((m) => !m.discontinued && g.menu_item_ids.includes(m.menu_item_id));
  // Backend nhân mức với số phần nhận nhân: nhóm mà không món nào có phần ấy thì đặt mức nào khách cũng trả 0đ. Chưa đọc được món thì chưa kết luận.
  const tinhTien = (g: NhomTopping) => { const cac = mon?.filter((m) => g.menu_item_ids.includes(m.menu_item_id)); return !cac?.length || cac.some((m) => m.components.some((c) => c.takes_filling)); };
  const tenMon = (g: NhomTopping) => { const cac = cuaNhom(g); return !cac ? "Chưa đọc được món nào dùng" : cac.length === 0 ? "Chưa món đang bán nào dùng" : cac.length > 3 ? `${cac.length} món dùng` : `Dùng cho ${cac.map((m) => m.item_name).join(", ")}`; };
  const nhomMo = data?.option_groups.find((g) => g.option_group_id === mo?.nhom);
  const luaChonMo = nhomMo?.options.find((o) => o.menu_option_id === mo?.luaChon);
  const dong = () => setMo(null);
  return <div className={cn("mx-auto w-full min-w-0 max-w-[1240px] space-y-4 pb-6", vienRo)}>
    <BiaTrang anh="/images/san-pham/bia-topping.webp" ten="Topping" phu="Cộng cho mỗi phần nhận nhân. Combo có mức riêng." />
    <div className={cn("space-y-4", leChu)}>
      <div className="flex flex-wrap gap-2">{data && <ChuyenDangXem nhan="Dạng xem lựa chọn" dangChon={dang} chon={setDang} className="w-full sm:w-80 [&_button]:text-foreground" />}
        <Button variant="outline" className="min-h-11 sm:ml-auto" disabled={query.isFetching} onClick={() => { void query.refetch(); void sanPham.refetch(); }}>Đọc lại danh sách</Button></div>
      {query.isPending && <KhungXuongDoc chu={query.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc topping…"} />}
      {query.isError && <Alert role="alert"><AlertDescription>Chưa đọc được topping.
        {data ? ` Đang hiện bản đọc trước, lúc ${new Date(query.dataUpdatedAt).toLocaleTimeString("vi-VN")}.` : " Hãy thử lại."}</AlertDescription></Alert>}
      {thongBao && <p role="status" className="font-medium text-success">{thongBao}</p>}
      {data?.option_groups.length === 0 && <p>Chưa có nhóm tuỳ chọn.</p>}
      {data?.option_groups.map((g) => <KhoiNhom key={g.option_group_id} nhom={g} tatCa={data.option_groups} tenMon={tenMon(g)} tinhTien={tinhTien(g)} dang={dang} mo={(m) => { bao(null); setMo(m); }} />)}
    </div>
    {nhomMo && luaChonMo && <NganLuaChon key={luaChonMo.menu_option_id} o={luaChonMo} nhom={nhomMo} tinhTien={tinhTien(nhomMo)} dong={dong} bao={bao} />}
    {nhomMo && data && mo?.luaChon === undefined && <NganThemLuaChon nhom={nhomMo} tinhTien={tinhTien(nhomMo)} dong={dong} bao={bao}
      nhomMo={data.option_groups.filter((g) => g.option_group_id !== nhomMo.option_group_id && nhomMo.options.some((o) => g.prerequisite_option_ids.includes(o.menu_option_id)))} />}
  </div>;
}
