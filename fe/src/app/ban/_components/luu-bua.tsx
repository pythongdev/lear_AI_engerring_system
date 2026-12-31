"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookmarkPlus } from "lucide-react";
import { useGhiYeuThich, type Menu } from "@/components/khach/yeu-thich/du-lieu";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { usePhienKhach } from "@/lib/khach/session";
import { useTheoDoi, type TienDoBan } from "@/lib/khach/tien-do-ban";
import { buaSau, chuDong, docBua, ghiBua, type Bua } from "./bua-da-an";
import "./bo-mon-ban.css";

const TOI_DA_DONG = 20;
const TOI_DA_SO = 99;
// Giờ Việt Nam của lúc gọi lượt đầu (giờ backend), làm tên bộ; khách đổi tên ở trang Yêu thích.
const ngayVN = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit" });
const gioVN = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hour12: false });
type DaLuu = { ref: string; ten: string };

// Ghi bữa đang ăn vào máy theo mỗi lần đọc tiến độ (cùng khoá Query với khối Bữa này và /theo-doi, không đọc thêm).
function useGhiBua(ma: string, data: TienDoBan | undefined) {
  useEffect(() => { if (data) ghiBua(ma, buaSau(docBua(ma), data, Date.now())); }, [ma, data]);
}

// Trang Theo dõi món: khách ngồi xem ở đó cả bữa thì bữa vẫn được giữ.
export function GhiBua({ ma }: { ma: string }) {
  useGhiBua(ma, useTheoDoi(ma).data);
  return null;
}

// VDB-19 A2: bữa vừa ăn hiện khi phiên của nó không còn mở ở bàn này.
export function BuaVuaAn({ ma, menu }: { ma: string; menu: Menu }) {
  const { data } = useTheoDoi(ma);
  useGhiBua(ma, data);
  const [daLuu, setDaLuu] = useState<DaLuu | null>(null);
  if (!data) return null;
  const bua = buaSau(docBua(ma), data, 0);
  if (bua && bua.ref === data.session?.rating_ref) return null;
  const moi = bua && !bua.daLuu ? bua : null;
  const ref = moi?.ref ?? daLuu?.ref;
  if (!ref) return null;
  return <KhoiBua key={ref} ma={ma} menu={menu} bua={moi} daLuu={daLuu?.ref === ref ? daLuu : null} luuXong={setDaLuu} />;
}

function KhoiBua({ ma, menu, bua, daLuu, luuXong }: { ma: string; menu: Menu; bua: Bua | null; daLuu: DaLuu | null; luuXong: (d: DaLuu) => void }) {
  const api = useApi();
  const phien = usePhienKhach();
  const [hetPhien, setHetPhien] = useState(false);
  const ghi = useGhiYeuThich(() => setHetPhien(true));
  const chuaDangNhap = hetPhien || phien.data === null;
  const xemBo = <Link href="/khach/yeu-thich" className="bua-vua-an__lk">Xem bộ món đã lưu</Link>;
  async function luu(b: Bua) {
    const ten = `Bữa ${ngayVN.format(new Date(b.an))} ${gioVN.format(new Date(b.an))}`;
    const ok = await ghi.gui(() => call(api.POST("/customer-accounts/current/favourite-sets", { body: { kind: "da_luu", name: ten, lines: b.lines } })));
    if (!ok) return;
    ghiBua(ma, { ...b, lines: [], daLuu: true });
    luuXong({ ref: b.ref, ten });
  }
  const quaGioiHan = !bua ? null : bua.lines.length > TOI_DA_DONG ? `Bữa này có ${bua.lines.length} dòng món, một bộ chỉ lưu tối đa ${TOI_DA_DONG} dòng.`
    : bua.lines.some((d) => d.quantity > TOI_DA_SO) ? `Mỗi dòng của bộ chỉ lưu tối đa ${TOI_DA_SO} phần.` : null;
  return <section data-component="BuaVuaAn" className="bua-vua-an" aria-labelledby="bua-vua-an-tieu-de">
    <h2 id="bua-vua-an-tieu-de">Bữa vừa ăn ở bàn này</h2>
    {daLuu ? <><p role="status">Đã lưu thành bộ “{daLuu.ten}”. Lần sau thêm cả bộ bằng một lần chạm.</p>{xemBo}</>
    : bua && <>
      <p className="bua-vua-an__mon">{bua.lines.map((d) => chuDong(d, menu)).join(", ")}</p>
      {quaGioiHan ? <><p>{quaGioiHan}</p><Link href="/khach/yeu-thich" className="bua-vua-an__lk">Lập bộ ở trang Yêu thích</Link></>
      : chuaDangNhap ? <>
        <Link href="/dang-nhap" className="bua-vua-an__nut">Đăng nhập để lưu bữa này thành bộ món</Link>
        <p className="bua-vua-an__phu">Đăng nhập xong, bạn quay lại trang bàn này để lưu. Máy này giữ bữa trong ba giờ.</p>
      </> : !phien.isPending && <button type="button" className="bua-vua-an__nut" disabled={ghi.busy} onClick={() => void luu(bua)}>
        <BookmarkPlus aria-hidden="true" size={20} />{ghi.busy ? "Đang lưu…" : "Lưu bữa này thành bộ món"}</button>}
      {ghi.loi && <><p role="alert" className="bua-vua-an__loi">{ghi.loi}</p>{xemBo}</>}
    </>}
  </section>;
}
