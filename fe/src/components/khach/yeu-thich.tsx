"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Heart, Plus, ShoppingCart, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoChonLocCham } from "@/components/shared/bo-chon-loc-cham";
import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { ChuyenGiaoDien } from "@/components/shared/chuyen-giao-dien";
import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { hetPhien } from "@/lib/khach/session";
import { KhungKhach, LoiDocKhach } from "./khung";
import { KHOA, themVaoGio, useGiaCacNhom, type Dong, type Menu } from "./yeu-thich/du-lieu";
import { nhanBuoc } from "./yeu-thich/dung-dia";
import { HopSuaBo, type HopBo } from "./yeu-thich/hop-bo";
import { DongBo, DongMon, Gia, TheBo, TheDong } from "./yeu-thich/the";
import "./yeu-thich/yeu-thich.css";

export function YeuThichKhach() {
  const api = useApi(); const [matPhien, setMatPhien] = useState(false);
  const doc = useQuery({ queryKey: KHOA, retry: false, queryFn: async () => {
    const r = await call(api.GET("/customer-accounts/current/favourites"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
  const menu = useQuery({ queryKey: ["menu"], retry: false, queryFn: async () => {
    const r = await call(api.GET("/menu"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
  const loiDoc = doc.error as ApiFailure | null; const loiMenu = menu.error as ApiFailure | null;
  const canDangNhap = matPhien || hetPhien(loiDoc) || hetPhien(loiMenu);
  const docLai = () => { void doc.refetch(); void menu.refetch(); };
  return <KhungKhach title="Yêu thích" vien={false} hanhDong={<ChuyenGiaoDien />}>
    <div className="yt-theme yt-page min-w-0 space-y-6">
    <header className="yt-hero"><p className="yt-eyebrow">MÓN QUEN, LUÔN Ở ĐÂY</p>
      <h2>Hôm nay ăn món mình thích <Heart aria-hidden="true" /></h2><p className="yt-muted">Lưu món ngon, chọn lại thật nhanh cho bữa sau.</p>
      {/* YEUTHICHMOI-01: chỉ đếm dòng của GET favourites, không tính tiền; ẩn khi chưa đăng nhập và lúc tải lần đầu. */}
      {!canDangNhap && doc.data && <DemNhanh data={doc.data} />}
    </header>
    {canDangNhap ? <section className="yt-create yt-guest">
      <Heart aria-hidden="true" />
      <h2>Đăng nhập để giữ món yêu thích</h2>
      <p className="yt-muted">Đăng nhập để xem và lưu món yêu thích của bạn.</p>
      <ul className="yt-guest-benefits">
        <li><Check aria-hidden="true" />Thả tim món ở thực đơn, lần sau gọi lại ngay</li>
        <li><Check aria-hidden="true" />Gom món quen thành bộ, thêm cả bộ vào giỏ</li>
      </ul>
      <Button asChild className="yt-create-button"><Link href="/khach/dang-nhap">Đăng nhập</Link></Button>
    </section> : <>
      <KhoiTrangThaiDoc dangTaiLanDau={doc.isPending || menu.isPending}
        chuTai={<span className="sr-only">Đang tải món yêu thích…</span>}
        khungXuong={<div aria-hidden="true" className="yt-loading-cards">{Array.from({ length: 4 }, (_, i) =>
          <div key={i} className="yt-favourite-card">
            <div className="yt-photo yt-skeleton" />
            <div className="yt-body"><div className="yt-skeleton yt-skeleton-title" /><div className="yt-skeleton yt-skeleton-text" /><div className="yt-skeleton yt-skeleton-quantity" /></div>
            <div className="yt-skeleton yt-skeleton-action" />
          </div>)}</div>}
        dangCapNhat={!!doc.data && !!menu.data && (doc.isFetching || menu.isFetching)} chuCapNhat="Đang cập nhật…" />
      {loiDoc && <div className="yt-read-error"><TriangleAlert aria-hidden="true" /><LoiDocKhach error={loiDoc} docLai={docLai} readAt={doc.dataUpdatedAt} /></div>}
      {loiMenu && <div className="yt-read-error"><TriangleAlert aria-hidden="true" /><LoiDocKhach error={loiMenu} docLai={docLai} readAt={menu.dataUpdatedAt} /></div>}
      {(doc.data && menu.data) && <>
        <NoiDung data={doc.data} menu={menu.data} readAt={doc.dataUpdatedAt} menuReadAt={menu.dataUpdatedAt} moiDangNhap={() => setMatPhien(true)} />
      </>}
    </>}
    </div>
  </KhungKhach>;
}

function DemNhanh({ data }: { data: components["schemas"]["Favourites"] }) {
  return <ul className="yt-stats" aria-label="Tóm tắt yêu thích">
    <li><b>{data.lines.length}</b><span>món yêu thích</span></li>
    <li data-tone="ok"><b>{data.lines.filter((d) => d.available).length}</b><span>còn bán hôm nay</span></li>
    <li><b>{data.sets.length}</b><span>bộ món</span></li>
  </ul>;
}

function NoiDung({ data, menu, readAt, menuReadAt, moiDangNhap }: {
  data: components["schemas"]["Favourites"]; menu: Menu; readAt: number; menuReadAt: number; moiDangNhap: () => void;
}) {
  const [tab, setTab] = useState("all"); const [moBo, setMoBo] = useState(false);
  const [dangBo, setDangBo] = useState<DangXem>("the"); const [dangMon, setDangMon] = useState<DangXem>("the");
  const [hop, setHop] = useState<HopBo | null>(null); const [bao, setBao] = useState("");
  const queries = useGiaCacNhom([{ id: "tim", lines: data.lines }, ...data.sets.map((b) => ({ id: b.favourite_set_id, lines: b.lines }))], readAt, menuReadAt);
  const conBan = data.lines.filter((d) => d.available);
  const soMonLe = data.lines.filter((d) => d.menu_combo_id === null).length;
  const soCombo = data.lines.length - soMonLe;
  const boRieng = data.sets.filter((b) => b.kind === "rieng"); const boLuu = data.sets.filter((b) => b.kind === "da_luu");
  function them(lines: Dong[], ten: string) { themVaoGio(lines, menu); setBao(`Đã thêm ${ten} vào giỏ hàng.`); }
  // Câu báo thêm giỏ nổi trên thanh dính rồi tự ẩn, như bản thiết kế (YEUTHICHMOI-03).
  useEffect(() => { if (!bao) return; const t = setTimeout(() => setBao(""), 5000); return () => clearTimeout(t); }, [bao]);
  const theBo = (bo: components["schemas"]["FavouriteSet"]) => <TheBo key={bo.favourite_set_id} bo={bo} menu={menu}
    query={queries[data.sets.indexOf(bo) + 1]} moiDangNhap={moiDangNhap} them={them} sua={() => setHop({ kind: "rieng", bo })} />;
  // Ba dạng cùng dữ liệu, cùng thứ tự; dạng chỉ giữ trong lần mở (YEUTHICH-05).
  const dsBo = (list: components["schemas"]["FavouriteSet"][], nhan: string) => <>
    <div className="yt-views-row"><span aria-hidden="true">Hiển thị</span>
      <ChuyenDangXem nhan={`Dạng hiển thị ${nhan}`} className="yt-views" dangChon={dangBo} chon={setDangBo} /></div>
    {dangBo === "the" ? list.map(theBo) : <ul className="yt-rows">{list.map((bo) => <DongBo key={bo.favourite_set_id} bo={bo} menu={menu}
      query={queries[data.sets.indexOf(bo) + 1]} them={them} gon={dangBo === "gon"} />)}</ul>}
  </>;
  const hienMon = data.lines.filter((d) => tab === "all" || (tab === "mon" ? d.menu_combo_id === null : d.menu_combo_id !== null));
  const dongMon = (d: Dong) => <DongMon key={d.favourite_line_id} dong={d} query={queries[0]} index={conBan.indexOf(d)} menu={menu} them={them} gon={dangMon === "gon"} />;
  const conBanHien = hienMon.filter((d) => d.available); const hetHien = hienMon.filter((d) => !d.available);
  return <>
    <section className="yt-create">
      <p className="yt-eyebrow">THEO KHẨU VỊ CỦA BẠN</p><h2 className="text-lg font-semibold">Một bộ món, đúng ý mình</h2>
      <p className="yt-muted">Tự chọn món quen, đặt tên riêng và lưu lại cho lần sau.</p>
      <ol className="yt-create-steps" aria-label="Bốn bước dựng bộ món">{nhanBuoc.map((b) => <li key={b}>{b}</li>)}</ol>
      <Button className="yt-create-button" onClick={() => setHop({ kind: "rieng" })}><Plus aria-hidden="true" />Tạo món yêu thích</Button>
    </section>
    <section aria-label="Bộ món của bạn" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-semibold">Bộ món của bạn</h2><span className="yt-muted">{boRieng.length} bộ</span></div>
      {boRieng.length ? dsBo(boRieng, "bộ món của bạn") : <p className="yt-empty">Chưa có bộ món riêng. Tạo bộ món đầu tiên để lần sau chọn món nhanh hơn.</p>}
    </section>
    <div className="yt-favourite-heading"><h2>{data.lines.length} món yêu thích</h2><Dialog open={moBo} onOpenChange={setMoBo}>
      <DialogTrigger asChild><Button variant="outline">Bộ đã lưu ({boLuu.length})</Button></DialogTrigger><DialogContent showCloseButton={false} className="yt-theme yt-dialog yt-sheet max-h-[calc(100dvh-2rem)] min-w-0 overflow-y-auto">
      <div className="yt-sheet-head"><DialogTitle>Bộ đã lưu</DialogTitle>
        <Button type="button" variant="ghost" size="icon" className="yt-sheet-close" aria-label="Đóng Bộ đã lưu" onClick={() => setMoBo(false)}><X aria-hidden="true" /></Button></div>
      <DialogDescription>Các bộ món đã lưu từ danh sách yêu thích.</DialogDescription>
      {boLuu.length ? dsBo(boLuu, "bộ đã lưu") : <p>Bạn chưa lưu bộ nào.</p>}
      {bao && <p role="status">{bao} <Link className="underline" href="/dat-mon">Xem giỏ hàng</Link></p>}
    </DialogContent></Dialog></div>
    <BoChonLocCham nhan="Lọc món yêu thích" className="yt-tabs" dangChon={tab} chon={setTab}
      cacMuc={[{ ma: "all", ten: `Tất cả (${data.lines.length})` }, { ma: "mon", ten: `Món lẻ (${soMonLe})` }, { ma: "combo", ten: `Combo (${soCombo})` }]} />
    <section aria-label="Món yêu thích" className="space-y-3">
      {data.lines.length > 0 && <div className="yt-views-row"><span aria-hidden="true">Hiển thị</span>
        <ChuyenDangXem nhan="Dạng hiển thị món yêu thích" className="yt-views" dangChon={dangMon} chon={setDangMon} /></div>}
      {dangMon === "the" ? hienMon.map((d) =>
        <TheDong key={d.favourite_line_id} dong={d} query={queries[0]} index={conBan.indexOf(d)} menu={menu} moiDangNhap={moiDangNhap} them={them} />)
        : dangMon === "danh-sach" ? hienMon.length > 0 && <ul className="yt-rows">{hienMon.map(dongMon)}</ul>
        : <>
          {conBanHien.length > 0 && <><h3 className="yt-group-heading">Còn bán ({conBanHien.length})</h3><ul className="yt-rows" aria-label={`Còn bán (${conBanHien.length})`}>{conBanHien.map(dongMon)}</ul></>}
          {hetHien.length > 0 && <><h3 className="yt-group-heading">Tạm hết ({hetHien.length})</h3><ul className="yt-rows" aria-label={`Tạm hết (${hetHien.length})`}>{hetHien.map(dongMon)}</ul></>}
        </>}
      {data.lines.length > 0 && !hienMon.length && <p className="yt-empty">Không có món nào trong nhóm này.</p>}
      {!data.lines.length && <div className="yt-empty yt-empty-favourites"><Heart aria-hidden="true" /><h3>Bạn chưa lưu món yêu thích</h3>
        <p>Bấm tim ở món bất kỳ trong thực đơn, món sẽ hiện ở đây.</p>
        <Button asChild variant="outline"><Link href="/dat-mon">Xem thực đơn</Link></Button>
      </div>}
    </section>
    {/* YEUTHICHMOI-03: thanh dính ngay trên ThanhTabKhach; tổng là total_vnd của báo giá danh sách tim, FE không cộng tiền. */}
    {data.lines.length > 0 && <div className="yt-bar" data-khoi="ThanhHanhDongDay · Thêm tất cả">
      {bao && <p role="status" className="yt-toast">{bao} <Link href="/dat-mon">Xem giỏ hàng</Link></p>}
      <div className="yt-bar-row"><span className="yt-muted">{conBan.reduce((n, d) => n + d.quantity, 0)} phần · {conBan.length} món còn bán</span>
        {conBan.length > 0 ? <Gia query={queries[0]} /> : <span>Chưa có món còn bán</span>}</div>
      <div className="yt-bar-btns">
        <Button variant="outline" disabled={!conBan.length} onClick={() => setHop({ kind: "da_luu", lines: data.lines })}>Lưu thành bộ</Button>
        <Button className="yt-add-all" disabled={!conBan.length} onClick={() => them(conBan, "các món yêu thích")}><ShoppingCart aria-hidden="true" />Thêm tất cả vào giỏ</Button>
      </div>
    </div>}
    {!data.lines.length && bao && <p role="status" className="yt-toast yt-toast-day">{bao} <Link href="/dat-mon">Xem giỏ hàng</Link></p>}
    {hop && <HopSuaBo hop={hop} menu={menu} yeuThich={data.lines} moiDangNhap={moiDangNhap} dong={() => setHop(null)} />}

  </>;
}
