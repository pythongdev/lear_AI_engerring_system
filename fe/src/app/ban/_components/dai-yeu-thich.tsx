"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Heart, Plus } from "lucide-react";
import { AnhSanPham } from "@/app/chu-quan/_components/anh-san-pham";
import { guiDong, hienDong, KHOA, soanDong, useGiaCacNhom, type Menu } from "@/components/khach/yeu-thich/du-lieu";
import { anhDong, moTaNgan, tenDong, tienDong } from "@/components/khach/yeu-thich/the";
import type { DongSoan } from "@/components/shared/bo-soan-mon";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { hetPhien } from "@/lib/khach/session";
import { ThemCaBo } from "./them-ca-bo";

// QR-09: dải "Yêu thích của bạn" trên Combo của màn QR. Đọc cùng khoá với trang Yêu thích và nút tim nên dùng chung cache;
// giá mỗi thẻ là line_total_vnd của báo giá backend cho đúng dòng đã lưu. Bấm + thêm một dòng giỏ đúng option_ids /
// portions và số lượng đã lưu. 401 ⇒ thẻ mời đăng nhập; lỗi khác ⇒ menu vẫn dùng được, dải chỉ báo không đọc được.
// VDB-19: có `gio` (giỏ của bàn) thì hiện thêm các bộ món với Thêm cả bộ; trang đặt web không truyền nên giữ như cũ.
export function DaiYeuThich({ menu, menuReadAt, gio, them }: { menu: Menu; menuReadAt: number; gio?: DongSoan[]; them: (...dong: DongSoan[]) => void }) {
  const api = useApi();
  const doc = useQuery({ queryKey: KHOA, retry: false, queryFn: async () => {
    const r = await call(api.GET("/customer-accounts/current/favourites"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
  const lines = doc.data?.lines ?? [];
  const [gia] = useGiaCacNhom([{ id: "qr-tim", lines }], doc.dataUpdatedAt, menuReadAt);
  const conBan = lines.filter((d) => d.available);
  const loi = doc.error as ApiFailure | null;
  const sets = gio ? doc.data?.sets ?? [] : [];
  if (doc.isSuccess && !lines.length && !sets.length) return null;
  // T-474: chưa đăng nhập thì cả dải chỉ còn một dải mời (tiêu đề chỉ cho trình đọc màn hình), câu mời giữ nguyên.
  const moi = hetPhien(loi);
  return <section data-component="DaiYeuThich" className="menu-section dai-yt" aria-labelledby="dai-yt-tieu-de">
    {moi ? <h2 id="dai-yt-tieu-de" className="sr-only">Yêu thích của bạn</h2>
    : <div className="dai-yt__dau"><h2 id="dai-yt-tieu-de" className="menu-section-title">Yêu thích của bạn</h2>
      {doc.isSuccess && <Link href="/khach/yeu-thich" className="dai-yt__het">Xem hết</Link>}</div>}
    {moi ? <div className="dai-yt__moi"><Heart aria-hidden="true" size={18} />
      <span>Đăng nhập để thấy món bạn hay gọi và thêm nhanh một chạm.</span>
      <Link href="/dang-nhap" className="dai-yt__dang-nhap">Đăng nhập</Link></div>
    : loi ? <p className="dai-yt__loi">Chưa đọc được món yêu thích. Thực đơn bên dưới vẫn gọi được bình thường.
      <button type="button" onClick={() => void doc.refetch()}>Đọc lại</button></p>
    : doc.isPending ? <p className="dai-yt__loi">Đang tải món yêu thích…</p>
    : <>{gio && sets.length > 0 && <ThemCaBo sets={sets} menu={menu} menuReadAt={menuReadAt} readAt={doc.dataUpdatedAt} gio={gio} them={them} />}
    {lines.length > 0 && <ul className="dai-yt__hang">{lines.map((dong) => {
      const d = guiDong(dong), h = hienDong(dong);
      const ten = tenDong(h, menu);
      const moTa = moTaNgan(h, menu);
      const anh = anhDong(h, menu);
      const i = conBan.indexOf(dong);
      const tienDongNay = i < 0 ? undefined : gia.data?.lines[i]?.line_total_vnd;
      const soan = dong.available ? soanDong(d, menu) : undefined;
      return <li key={dong.favourite_line_id} className="dai-yt__the" data-available={dong.available}>
        <AnhSanPham ten={ten} combo={dong.menu_combo_id !== null} imageUrl={anh} className="dai-yt__anh" />
        <span className="dai-yt__tim" aria-hidden="true"><Heart size={14} /></span>
        <h3>{ten}</h3>
        <p className="dai-yt__mo-ta">{moTa || " "}{dong.quantity > 1 ? ` · ×${dong.quantity}` : ""}</p>
        <div className="dai-yt__chan">
          <b>{!dong.available ? "Tạm hết hôm nay" : gia.error ? "Chưa tính được giá" : tienDongNay === undefined ? "Đang tính…" : tienDong(tienDongNay)}</b>
          <button type="button" className="dai-yt__them" disabled={!soan}
            aria-label={soan ? `Thêm ${ten}${moTa ? ` ${moTa}` : ""} từ yêu thích` : `Tạm hết hôm nay: ${ten}`}
            onClick={() => soan && them(soan)}><Plus aria-hidden="true" size={18} /></button>
        </div>
      </li>;
    })}</ul>}</>}
  </section>;
}
