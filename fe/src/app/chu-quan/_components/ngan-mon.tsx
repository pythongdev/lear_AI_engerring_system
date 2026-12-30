"use client";
// Một món mở từng phần (SMN-06, san-pham.md §6 *Mở một món*): mỗi lúc một biểu mẫu, đang ghi dở thì hỏi trước khi bỏ.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useGiuPhanDangGhi, useNutLuiDong } from "@/components/shared/giu-phan-dang-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { AnhSanPham } from "./anh-san-pham";
import { NutBatDauBan } from "./bat-dau-ban";
import { tenCacTram } from "./chon-tram";
import type { NguonPhu } from "./danh-sach-san-pham";
import { tienGia, useMenuChuaBan, useMenuGia, useNhomGia } from "./du-lieu-menu-gia";
import { loiSanPham, TEN_TRANG_THAI, trangThaiMon, useBanLai, type DanhSachMon, type Mon } from "./du-lieu-san-pham";
import { FormAnhSanPham } from "./form-anh-san-pham";
import { FormKhachChon, FormSoPhan, FormTram } from "./form-bep-lam";
import { comboTheoMon, FormBanNgung } from "./form-ngung-ban";
import { FormTenDanhMuc } from "./form-ten-danh-muc";
import { FormThemThanhPhan } from "./form-them-thanh-phan";
import { vienRo } from "./khung-trang";

type Phan = "ten" | "bep" | "chon" | "anh" | "ban";
/** `con` là biểu mẫu nào của phần Bếp làm: vắng là sửa cả phần, *them* là tạo thành phần, số là mã thành phần cần sửa trạm. */
type DangMo = { phan: Phan; con?: "them" | number } | null;

/** Giá món chưa bán, để soát trước khi bán: số của chính hàm giá khách sẽ gặp. */
export function GiaChuaBan({ monId }: { monId: number }) {
  return <BangGiaMon monId={monId} gia={useMenuChuaBan()} />;
}
function GiaBan({ mon, gia }: { mon: Mon; gia: NguonPhu["gia"] }) {
  if (trangThaiMon(mon) === "chua-ban") return <GiaChuaBan monId={mon.menu_item_id} />;
  if (mon.discontinued) return <p>Món đang ngừng bán nên không có trên bảng giá.</p>;
  return <BangGiaMon monId={mon.menu_item_id} gia={gia} />;
}
function BangGiaMon({ monId, gia }: { monId: number; gia: ReturnType<typeof useMenuGia> }) {
  if (gia.isError) return <div className="flex flex-wrap items-center gap-3"><p role="alert">Chưa đọc được giá.</p><Button variant="outline" className="min-h-11" disabled={gia.isFetching} onClick={() => void gia.refetch()}>Đọc lại giá</Button></div>;
  if (gia.isPending) return <p role="status">Đang đọc giá…</p>;
  const m = gia.data.items.find((i) => i.menu_item_id === monId);
  // Món vừa thêm mà bản đọc mới chưa về thì chưa được nói là không có giá.
  if (!m?.prices.length) return gia.isFetching ? <p role="status">Đang đọc giá…</p> : <p>Chưa có giá.</p>;
  const ten = new Map(m.option_groups.flatMap((g) => g.options.map((o) => [o.menu_option_id, o.option_name] as const)));
  return <ul aria-label="Giá bán" className="divide-y rounded-xl border">{m.prices.map((p) => <li key={p.option_ids.join("-")} className="flex justify-between gap-3 px-3 py-2">
    <span>{p.option_ids.map((id) => ten.get(id)).join(" · ") || "Một giá"}</span><span className="font-semibold tabular-nums">{p.unit_price_vnd === 0 ? "Không tính tiền" : tienGia(p.unit_price_vnd)}</span></li>)}</ul>;
}

export function NganMon({ mon, danhMuc, categories, thanhPhan, nguon, dong, daLuuAnh, focusThay }: {
  mon: Mon; danhMuc?: DanhSachMon["categories"][number]; categories: DanhSachMon["categories"]; thanhPhan: Mon["components"];
  nguon: NguonPhu; dong: () => void; daLuuAnh: () => void; focusThay: () => HTMLElement | null;
}) {
  const [mo, setMo] = useState<DangMo>(null);
  const [daLuu, setDaLuu] = useState<{ phan: Phan; chu: string } | null>(null);
  const router = useRouter();
  const giu = useGiuPhanDangGhi();
  const trangGia = `/chu-quan/menu-gia#mon-${mon.menu_item_id}`;
  const nhom = useNhomGia();
  const roi = () => giu.thu(dong);
  useNutLuiDong(true, roi);
  const moPhan = (v: DangMo) => giu.thu(() => { setMo(v); setDaLuu(null); });
  const thoi = () => { giu.sach(); setMo(null); };
  const xong = (phan: Phan) => (chu: string) => { giu.sach(); setMo(null); setDaLuu({ phan, chu }); };
  const cuaMon = nhom.data?.option_groups.filter((g) => g.menu_item_ids.includes(mon.menu_item_id)) ?? [];
  const combo = nguon.combo.data && comboTheoMon(mon, nguon.combo.data.combos);
  const cacCombo = combo && [...combo.theo, ...combo.vuong];
  const nutSua = (phan: Phan, ten: string, chu = "Sửa") => mo?.phan !== phan && <Button variant="outline" className="min-h-11 shrink-0" aria-label={`${chu} ${ten}`} onClick={() => moPhan({ phan })}>{chu}</Button>;
  const muc = (ten: string, nut: ReactNode, than: ReactNode, phan?: Phan) => <section aria-label={ten} className="space-y-2 border-t py-3 first:border-t-0">
    <div className="flex min-h-11 items-center justify-between gap-3"><h3 className="font-semibold">{ten}</h3>{nut}</div>
    {than}
    {phan && daLuu?.phan === phan && <p role="status" className="font-medium text-success">Đã lưu. {daLuu.chu}</p>}
  </section>;
  const viec = mon.discontinued ? "Bán lại" : "Ngừng bán";
  const tt = trangThaiMon(mon), soan = tt === "chua-ban";
  const lenBan = useBanLai(mon.menu_item_id);
  const tpTram = mo?.phan === "bep" && typeof mo.con === "number" ? mon.components.find((c) => c.menu_component_id === mo.con) : undefined;

  return <><NganDay open onOpenChange={(v) => { if (!v) roi(); }} tieuDe={mon.item_name} focusThay={focusThay}
    className={cn(vienRo, "sm:inset-y-0 sm:right-0 sm:left-auto sm:h-dvh sm:max-h-dvh sm:w-[460px] sm:max-w-[460px] sm:translate-x-0 sm:translate-y-0 sm:rounded-none sm:rounded-l-2xl")}
    nhanChan={soan ? "Bắt đầu bán" : viec} chan={mo !== null ? undefined : soan ? <NutBatDauBan className="col-span-2" dangGui={lenBan.isPending} gui={() => lenBan.mutateAsync({})} loi={loiSanPham} xong={() => xong("ban")(`Khách đã thấy ${mon.item_name} trên menu.`)} />
      : <Button variant="outline" className={cn("col-span-2 text-base", !mon.discontinued && "text-destructive")} onClick={() => moPhan({ phan: "ban" })}>{viec} món này</Button>}>
    <div {...giu.vung} className="text-base">
      {mo?.phan === "ban" ? <FormBanNgung mon={mon} combos={nguon.combo.data?.combos} xong={xong("ban")} thoi={thoi} /> : <>
        <div className="relative"><AnhSanPham ten={mon.item_name} imageUrl={mon.image_url} anhVersion={nguon.anhVersion} chuAnh="text-sm" className="h-40 w-full" />
          <span className="absolute bottom-2 left-2 rounded-lg bg-overlay px-2 py-1 text-sm font-medium text-overlay-foreground">{TEN_TRANG_THAI[tt]}</span></div>
        {daLuu?.phan === "ban" && <p role="status" className="pt-3 font-medium text-success">{daLuu.chu}</p>}
        {muc("Tên và danh mục", nutSua("ten", "tên và danh mục"), mo?.phan === "ten"
          ? <FormTenDanhMuc mon={mon} categories={categories} danhMucId={danhMuc?.menu_category_id} xong={xong("ten")} thoi={thoi} />
          : <p>{mon.item_name}<span className="block text-sm text-muted-foreground">{danhMuc?.name ?? "Chưa xếp danh mục"}</span></p>, "ten")}
        {muc("Bếp làm", !!mon.components.length && nutSua("bep", "bếp làm"), mo?.phan === "bep"
          ? tpTram ? <FormTram tp={tpTram} xong={xong("bep")} thoi={thoi} />
            : mo.con === "them" ? <FormThemThanhPhan mon={mon} components={thanhPhan} xong={xong("bep")} thoi={thoi} />
            : <FormSoPhan mon={mon} thanhPhan={thanhPhan} themDuoc={tt !== "ngung"} xong={xong("bep")} thoi={thoi} />
          : <><ul className="space-y-2">{mon.components.map((c) => <li key={c.menu_component_id} className="flex flex-wrap items-center justify-between gap-2">
              <p>{c.quantity} × {c.component_name}<span className="block text-sm text-muted-foreground">
                {[tenCacTram(c.station_codes) || "Chưa có trạm nào, bếp không thấy việc", c.takes_filling && "nhận nhân"].filter(Boolean).join(", ")}</span></p>
              <Button variant="outline" className="min-h-11" aria-label={`${c.station_codes.length ? "Sửa" : "Gắn"} trạm ${c.component_name}`} onClick={() => moPhan({ phan: "bep", con: c.menu_component_id })}>{c.station_codes.length ? "Sửa trạm" : "Gắn trạm"}</Button></li>)}</ul>
            {tt !== "ngung" && <Button variant="outline" className="min-h-11" onClick={() => moPhan({ phan: "bep", con: "them" })}>Thêm thành phần</Button>}</>, "bep")}
        {muc("Khách chọn", !!nhom.data?.option_groups.length && nutSua("chon", "khách chọn"), mo?.phan === "chon"
          ? <FormKhachChon mon={mon} xong={xong("chon")} thoi={thoi} />
          : nhom.isError ? <p role="alert">Chưa đọc được nhóm lựa chọn.</p> : nhom.isPending ? <p role="status">Đang đọc nhóm lựa chọn…</p>
          : <p>{cuaMon.map((g) => g.name).join(" · ") || "Khách không phải chọn gì."}</p>, "chon")}
        {muc("Giá", tt !== "ngung" && <Button asChild variant="outline" className="min-h-11"><Link href={trangGia} onClick={(e) => { e.preventDefault(); giu.thu(() => router.push(trangGia)); }}>Đổi ở Menu &amp; giá</Link></Button>, <GiaBan mon={mon} gia={nguon.gia} />)}
        {muc(cacCombo?.length ? `Trong ${cacCombo.length} combo` : "Trong combo", null, nguon.combo.isError ? <p role="alert">Chưa đọc được combo.</p> : !cacCombo ? <p role="status">Đang đọc combo…</p>
          : cacCombo.length === 0 ? <p>Chưa có trong combo nào.</p> : <ul className="flex flex-wrap gap-2">{cacCombo.map((c) => <li key={c.id} className="rounded-lg bg-muted px-3 py-1.5">{c.ten}</li>)}</ul>)}
        {muc("Ảnh", nutSua("anh", "ảnh", "Đổi"), mo?.phan === "anh"
          ? <FormAnhSanPham monId={mon.menu_item_id} ten={mon.item_name} thoi={thoi} daLuu={() => { daLuuAnh(); xong("anh")(soan ? "" : "Khách thấy ảnh mới."); }} />
          : <p className="text-sm text-muted-foreground">{soan ? "Khách sẽ thấy ảnh ở trên khi món bắt đầu bán." : "Khách đang thấy ảnh ở trên."}</p>, "anh")}
      </>}
    </div>
  </NganDay>{giu.hoi}</>;
}
