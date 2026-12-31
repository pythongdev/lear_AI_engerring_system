"use client";

import { KhungXuongDoc } from "@/components/shared/khung-tai";
import { ExternalLink, Plus, Search } from "lucide-react";
import { useState } from "react";
import { cn } from "cn";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSanPham } from "./du-lieu-san-pham";
import { useCombo, useGoiYMuc } from "./du-lieu-danh-muc-combo";
import { useTopping } from "./du-lieu-topping";
import { FormLapCombo } from "./form-lap-combo";
import { leChu, vienRo } from "./khung-trang";
import { BiaTrang } from "./bia-trang";
import { DanhSachCombo, NganXemCombo, oCua, type OCombo } from "./danh-sach-combo";
import { NganAnCombo, NganHienCombo, NganSuaCombo } from "./ngan-sua-combo";
import { useGiaCombo } from "./gia-theo-nhan";
import { KhoiXemGia } from "./khoi-xem-gia";
import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { boDau } from "@/lib/bo-dau";

const TEN_O: Record<OCombo, string> = { ban: "Đang bán", "chua-ban": "Chưa bán", "khong-thay": "Khách không thấy", an: "Đã ẩn" };
const CAC_O = ["ban", "chua-ban", "khong-thay", "an"] as const;
export function TrangCombo() {
  const query = useCombo();
  const sanPham = useSanPham();
  const topping = useTopping();
  const goiY = useGoiYMuc();
  // Lựa chọn bán lẻ có cộng tiền mà combo chưa đặt mức cho món ấy.
  const chuaDat = (m: { menu_item_id: number; surcharges: { menu_option_id: number }[] }) => (goiY.data?.items.find((x) => x.menu_item_id === m.menu_item_id)?.surcharges ?? [])
    .filter((o) => o.surcharge_vnd > 0 && !m.surcharges.some((s) => s.menu_option_id === o.menu_option_id)).map((o) => o.option_name);
  const [thongBao, bao] = useState<string | null>(null);
  const [loc, setLoc] = useState<OCombo>("ban");
  const [tim, setTim] = useState("");
  const [dang, setDang] = useState<DangXem>("the");
  const gia = useGiaCombo();
  const [chon, setChon] = useState<number | null>(null);
  const [sua, setSua] = useState<"lap" | "cap-nhat" | "an" | "hien" | "vua-hien" | null>(null);
  const data = query.data;
  const combos = data?.combos ?? [];
  const dem = (o: OCombo) => combos.filter((x) => oCua(x) === o).length;
  const dangTim = boDau(tim) !== "";
  const khop = combos.filter((x) => boDau(x.name).includes(boDau(tim)));
  const hien = khop.filter((x) => oCua(x) === loc);
  const c = combos.find((item) => item.menu_combo_id === chon);
  const mon = sanPham.data && [...sanPham.data.categories.flatMap((c) => c.items), ...sanPham.data.uncategorized_items].filter((m) => !m.discontinued);
  const dong = () => setSua(null);
  const mucMoi = { data: goiY.data, luc: goiY.dataUpdatedAt, loi: goiY.isError, docLai: () => void goiY.refetch() };
  const docLai = () => { void query.refetch(); void sanPham.refetch(); void topping.refetch(); void goiY.refetch(); gia.docLai(); };
  return <div className={cn("mx-auto w-full min-w-0 max-w-[1240px] space-y-4 pb-6", vienRo)}>
    <BiaTrang anh="/images/san-pham/bia-combo.webp" ten="Combo" phu={data && `${dem("ban")} combo khách đang thấy`}
      nut={<Button className="min-h-11 bg-brand px-4 text-base text-brand-foreground hover:bg-brand/90" disabled={!mon} onClick={() => { void goiY.refetch(); setChon(null); setSua("lap"); }}><Plus aria-hidden="true" />Lập combo</Button>} />
    <div className={cn("flex flex-wrap items-center gap-2", leChu)}><Button asChild variant="outline" className="min-h-11"><a href="/dat-mon" target="_blank" rel="noopener">Xem như khách<ExternalLink aria-hidden="true" /><span className="sr-only"> (mở thẻ mới)</span></a></Button>
      <Button variant="outline" className="min-h-11" disabled={query.isFetching || sanPham.isFetching} onClick={docLai}>Đọc lại danh sách</Button></div>
    {query.isPending && <KhungXuongDoc className={leChu} chu={query.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc danh sách combo…"} />}
    {query.isError && <Alert role="alert"><AlertDescription>Chưa đọc được danh sách combo.
      {data ? ` Đang hiện bản đọc trước, lúc ${new Date(query.dataUpdatedAt).toLocaleTimeString("vi-VN")}.` : " Hãy thử lại."}
      {thongBao && " Đã ghi, chưa cập nhật được dữ liệu."}
    </AlertDescription></Alert>}
    {thongBao && <p className={cn("font-medium text-success", leChu)} role="status">{thongBao}</p>}
    {data && <>
      {query.isFetching && <p role="status" className={leChu}>Đang đọc lại danh sách combo…</p>}
      <KhoiXemGia suaDuoc={!!mon} sua={(id) => { bao(null); void goiY.refetch(); setChon(id); setSua("cap-nhat"); }} />
      <section className={cn("space-y-4", leChu)} aria-label="Combo của quán">
        <div className="grid gap-2 lg:flex lg:items-center">
          <div role="group" aria-label="Lọc combo" className="flex flex-wrap gap-2 lg:mr-auto">{CAC_O.map((o) => <Button key={o} variant={o === loc ? "default" : "outline"} aria-pressed={o === loc} className="min-h-11"
            onClick={() => setLoc(o)}>{TEN_O[o]} <span className="tabular-nums">{dem(o)}</span></Button>)}</div>
          <div className="relative lg:w-64"><Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Tìm tên combo" placeholder="Tìm tên combo" value={tim} onChange={(e) => setTim(e.target.value)} className="h-11 bg-background pl-10 text-base md:text-base" /></div>
          <ChuyenDangXem nhan="Dạng xem combo" dangChon={dang} chon={setDang} className="[&_button]:text-foreground lg:w-80" />
        </div>
        {gia.loi && <p role="alert">Chưa đọc được giá theo nhân, trang đang hiện giá đặt của từng combo.</p>}
        {hien.length > 0 ? <DanhSachCombo combos={hien} dang={dang} mo={(id) => { dong(); setChon(id); }} gia={gia} anhVersion={query.dataUpdatedAt} />
          : <p className="text-muted-foreground">{combos.length === 0 ? "Chưa có combo." : dangTim ? `Không có combo nào tên “${tim.trim()}” ở ô ${TEN_O[loc]}.` : `Không có combo nào ở ô ${TEN_O[loc]}.`}</p>}
        {dangTim && CAC_O.filter((o) => o !== loc).map((o) => { const khac = khop.filter((x) => oCua(x) === o); return khac.length > 0 && <div key={o} role="status" className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3">
          <p className="min-w-0 flex-1 basis-56">{khac.map((x) => x.name).join(", ")} ở ô {TEN_O[o]}.</p>
          <Button variant="outline" className="min-h-11" onClick={() => setLoc(o)}>Sang ô {TEN_O[o]}</Button></div>; })}
      </section>
    </>}
    {sanPham.isPending && <p role="status" className={leChu}>{sanPham.fetchStatus === "paused" ? "Đang chờ kết nối để đọc món." : "Đang đọc danh sách món…"}</p>}
    {sanPham.isError && <Alert role="alert"><AlertDescription>Chưa đọc được danh sách món.
      {sanPham.data && ` Đang hiện bản đọc trước, lúc ${new Date(sanPham.dataUpdatedAt).toLocaleTimeString("vi-VN")}.`}
    </AlertDescription></Alert>}
    {c && sua === null && <NganXemCombo key={c.menu_combo_id} c={c} gia={gia} anhVersion={query.dataUpdatedAt} chuaDat={chuaDat} suaDuoc={!!mon} sua={() => { bao(null); void goiY.refetch(); setSua("cap-nhat"); }} an={() => setSua("an")} hien={() => { bao(null); void goiY.refetch(); setSua("hien"); }} daBan={() => { const o = oCua({ ...c, hidden_at: null }); setLoc(o); setChon(null); bao(o === "ban" ? `Khách đã thấy ${c.name} trên menu.` : `${c.name} đã bán, nhưng khách chưa thấy vì có món đang ngừng bán.`); }} dong={() => setChon(null)} />}
    {sua === "lap" && mon && <FormLapCombo mon={mon} bao={(chu) => { bao(chu); setLoc("chua-ban"); }} dong={dong} goiY={mucMoi} />}
    {(sua === "cap-nhat" || sua === "vua-hien") && c && mon && <NganSuaCombo key={c.menu_combo_id} c={c} mon={mon} nhom={topping.data?.option_groups} loiNhom={topping.isError} goiY={mucMoi} anhVersion={query.dataUpdatedAt} vuaHien={sua === "vua-hien"} dong={dong} />}
    {sua === "hien" && c && <NganHienCombo key={c.menu_combo_id} c={c} dong={dong} xong={() => { setLoc(oCua({ ...c, hidden_at: null })); setSua("vua-hien"); }} />}
    {sua === "an" && c && <NganAnCombo key={c.menu_combo_id} c={c} dong={dong} bao={bao} />}
  </div>;
}
