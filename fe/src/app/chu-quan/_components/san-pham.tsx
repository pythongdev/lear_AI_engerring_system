"use client";
// Sản phẩm: thứ tự và trạng thái từ /menu-categories, giá từ /menu, số combo đếm từ /menu-combos; không tính giá tại FE.

import { KhungXuongDoc } from "@/components/shared/khung-tai";
import { ArrowUpDown, ExternalLink, Plus, Search } from "lucide-react";
import { useState } from "react";
import { cn } from "cn";
import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { boDau } from "@/lib/bo-dau";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TEN_TRANG_THAI as TEN_LOC, trangThaiMon, useSanPham, type DanhSachMon, type Mon, type TrangThaiMon as Loc } from "./du-lieu-san-pham";
import { useCombo, useDanhMucAn } from "./du-lieu-danh-muc-combo";
import { useMenuGia } from "./du-lieu-menu-gia";
import { NhomMon } from "./danh-sach-san-pham";
import { BiaTrang } from "./bia-trang";
import { NganDanhMuc, NganHienDanhMuc, NganThemDanhMuc } from "./danh-muc";
import { NganMon } from "./ngan-mon";
import { NganXepThuTu } from "./ngan-xep-thu-tu";
import { FormThemMon } from "./form-them-mon";
import { leChu, vienRo } from "./khung-trang";

const CAC_LOC = ["ban", "chua-ban", "ngung"] as const;
const thuoc = (m: Mon, loc: Loc) => trangThaiMon(m) === loc;

export function TrangSanPham() {
  const query = useSanPham();
  const gia = useMenuGia();
  const combo = useCombo();
  const data = query.data;
  const [loc, setLoc] = useState<Loc>("ban");
  const [tim, setTim] = useState("");
  const [dang, setDang] = useState<DangXem>("the");
  const [chon, setChon] = useState<Mon | null>(null);
  const [themDm, setThemDm] = useState(false);
  const [xepTt, setXepTt] = useState(false);
  const daAn = useDanhMucAn();
  const [hienDm, setHienDm] = useState<DanhSachMon["categories"][number]>();
  const [suaDm, setSuaDm] = useState<DanhSachMon["categories"][number]>();
  const [anhVersion, setAnhVersion] = useState(0);
  const [thongBao, setThongBao] = useState("");
  // Ngăn ở cấp trang: món chuyển nhóm không làm mất form và câu báo sau ghi.
  const danhMuc = data?.categories.find((c) => c.items.some((m) => m.menu_item_id === chon?.menu_item_id));
  const mon = chon && (danhMuc?.items.find((m) => m.menu_item_id === chon.menu_item_id)
    ?? data?.uncategorized_items.find((m) => m.menu_item_id === chon.menu_item_id) ?? chon);
  const thanhPhan = [...new Map((data ? [...data.categories.flatMap((c) => c.items), ...data.uncategorized_items] : [])
    .flatMap((m) => m.components ?? []).map((c) => [c.menu_component_id, c] as const)).values()];
  const tatCa = data ? [...data.categories.flatMap((c) => c.items), ...data.uncategorized_items] : [];
  const dem = (l: Loc) => tatCa.filter((m) => thuoc(m, l)).length;
  const khop = (m: Mon) => boDau(m.item_name).includes(boDau(tim));
  const hien = (items: Mon[]) => items.filter((m) => thuoc(m, loc) && khop(m));
  const dangTim = boDau(tim) !== "";
  // Danh mục trống chỉ nói ở ô Đang bán; lọc hay tìm mà không có món nào thì bỏ cả nhóm cho gọn.
  const nhom = data ? [
    ...data.categories.map((c) => ({ id: String(c.menu_category_id), ten: c.name, c, items: hien(c.items), trong: c.items.length === 0 })),
    { id: "chua-xep", ten: "Chưa xếp danh mục", c: undefined, items: hien(data.uncategorized_items), trong: false },
  ].filter((n) => n.items.length > 0 || (n.trong && loc === "ban" && !dangTim)) : [];
  const oKhac = dangTim ? CAC_LOC.filter((l) => l !== loc).map((l) => ({ l, mon: tatCa.filter((m) => thuoc(m, l) && khop(m)) })).filter((x) => x.mon.length > 0) : [];
  const coMon = nhom.some((n) => n.items.length > 0);
  const nguon = { gia, combo, anhVersion };
  return <div className={cn("mx-auto w-full min-w-0 max-w-[1240px] space-y-4 pb-6", vienRo)}>
    <BiaTrang anh="/images/san-pham/bia-san-pham.webp" ten="Sản phẩm" phu={data && `${dem("ban")} món đang bán`}
      nut={!!data?.categories.length && <FormThemMon categories={data.categories} mons={tatCa} daThem={() => setLoc("chua-ban")}
        daLuuAnh={(ten) => { setAnhVersion(Date.now()); setThongBao(`Đã cập nhật ảnh ${ten}.`); }} />} />
    <div className={cn("space-y-4", leChu)}>
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" className="min-h-11"><a href="/dat-mon" target="_blank" rel="noopener">Xem như khách<ExternalLink aria-hidden="true" /><span className="sr-only"> (mở thẻ mới)</span></a></Button>
        <Button variant="outline" className="min-h-11" disabled={query.isFetching || gia.isFetching || combo.isFetching || daAn.isFetching} onClick={() => {
          void query.refetch(); void gia.refetch(); void combo.refetch(); void daAn.refetch();
        }}>Đọc lại danh sách</Button>
      </div>
      {query.isPending && <KhungXuongDoc chu={query.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc danh sách món…"} />}
      {query.isError && <Alert role="alert"><AlertDescription>
        Chưa đọc được danh sách món.{data ? " Đang hiện bản đọc trước." : " Hãy thử lại."}
      </AlertDescription></Alert>}
      {thongBao && <p role="status">{thongBao}</p>}
      {data && <>
        <div className="grid gap-2 lg:flex lg:items-center">
          <div role="group" aria-label="Lọc món" className="flex flex-wrap gap-2 lg:mr-auto">
            {CAC_LOC.map((l) => <Button key={l} variant={l === loc ? "default" : "outline"} aria-pressed={l === loc} className="min-h-11"
              onClick={() => setLoc(l)}>{TEN_LOC[l]} <span className="tabular-nums">{dem(l)}</span></Button>)}
          </div>
          <div className="relative lg:w-64"><Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Tìm tên món" placeholder="Tìm tên món" value={tim} onChange={(e) => setTim(e.target.value)} className="h-11 bg-background pl-10 text-base md:text-base" /></div>
          <ChuyenDangXem nhan="Dạng xem món" dangChon={dang} chon={setDang} className="[&_button]:text-foreground lg:w-80" />
        </div>
        {query.isFetching && <p role="status">Đang đọc lại danh sách…</p>}
        {nhom.map((n) => <NhomMon key={n.id} ten={n.ten} items={n.items} dang={dang} moMon={setChon} nguon={nguon} moViec={n.c && (() => setSuaDm(n.c))} />)}
        {!coMon && (dangTim ? <p>Không có món nào tên “{tim.trim()}” ở ô {TEN_LOC[loc]}.</p>
          : loc !== "ban" && <p className="text-muted-foreground">{loc === "ngung" ? "Không có món nào đang ngừng bán." : "Không có món nào chờ bán. Món mới thêm nằm ở đây tới khi bạn bấm Bắt đầu bán."}</p>)}
        {oKhac.map(({ l, mon: ds }) => <div key={l} role="status" className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3">
          <p className="min-w-0 flex-1 basis-56">{ds.map((m) => m.item_name).join(", ")} ở ô {TEN_LOC[l]}.</p>
          <Button variant="outline" className="min-h-11" onClick={() => setLoc(l)}>Sang ô {TEN_LOC[l]}</Button>
        </div>)}
        {data.categories.length === 0 && <p>Chưa có danh mục. Hãy thêm danh mục trước khi thêm món.</p>}
        <div className="flex flex-wrap gap-2"><Button variant="outline" className="min-h-11" onClick={() => setThemDm(true)}><Plus aria-hidden="true" />Thêm danh mục</Button>
          {(data.categories.length > 1 || data.categories.some((c) => c.items.length > 1)) &&
            <Button variant="outline" className="min-h-11" onClick={() => { setThongBao(""); setXepTt(true); }}><ArrowUpDown aria-hidden="true" />Xếp thứ tự</Button>}</div>
        {daAn.isError && <p role="status">Chưa đọc được danh mục đã ẩn.</p>}
        {!!daAn.data?.length && <details className="rounded-xl border bg-card"><summary className="flex min-h-11 cursor-pointer items-center px-3 font-medium">{daAn.data.length} danh mục đã ẩn</summary>
          <ul aria-label="Danh mục đã ẩn" className="divide-y border-t">{daAn.data.map((c) => <li key={c.menu_category_id} className="flex flex-wrap items-center gap-3 p-3">
            <p className="min-w-0 flex-1 basis-40 wrap-anywhere"><b className="font-semibold">{c.name}</b> <span className="text-sm text-muted-foreground">{c.items.length === 0 ? "không còn món" : `${c.items.length} món`}</span></p>
            <Button variant="outline" className="min-h-11" aria-label={`Hiện lại ${c.name}`} onClick={() => { setThongBao(""); setHienDm(c); }}>Hiện lại</Button></li>)}</ul></details>}
      </>}
    </div>
    {themDm && <NganThemDanhMuc bao={setThongBao} dong={() => setThemDm(false)} />}
    {xepTt && data && <NganXepThuTu data={data} bao={setThongBao} dong={() => setXepTt(false)} />}
    {hienDm && <NganHienDanhMuc c={hienDm} bao={setThongBao} dong={() => setHienDm(undefined)} />}
    {suaDm && <NganDanhMuc c={suaDm} bao={setThongBao} dong={() => setSuaDm(undefined)} />}
    {mon && <NganMon key={mon.menu_item_id} mon={mon} danhMuc={danhMuc} categories={data?.categories ?? []} nguon={nguon} dong={() => setChon(null)}
      thanhPhan={thanhPhan.filter((c) => !mon.components?.some((x) => x.menu_component_id === c.menu_component_id))}
      daLuuAnh={() => { setAnhVersion(Date.now()); setThongBao(`Đã cập nhật ảnh ${mon.item_name}.`); }}
      focusThay={() => document.querySelector<HTMLElement>("input[type=search]")} />}
  </div>;
}
