"use client";

import { KhungXuongDoc } from "@/components/shared/khung-tai";
import Link from "next/link";
import { ThanhTabKhach } from "@/components/khach/thanh-tab-khach";
import type { components } from "@/lib/api/schema";
import { usePhienKhach } from "@/lib/khach/session";
import { useSoDiaChi } from "@/lib/khach/so-dia-chi";
import { SHOP_DELIVERY_HOURS, SHOP_OPENING_HOURS, SITE_NAME } from "@/lib/seo";
import { nhanTrangThai } from "../ban/_components/gioi-thieu-quan";
import { PhieuKhach } from "../ban/_components/phieu-khach";
import { useTrangThaiNhanDon } from "./du-lieu-dat-mon";
import "../ban/_components/thuc-don-khach.css";

export function DatMonKhach({ initialMenu }: { initialMenu: components["schemas"]["Menu"] }) {
  const phien = usePhienKhach();
  const trangThai = useTrangThaiNhanDon();
  // TKK-05: có phiên thì đọc sổ địa chỉ (cùng khoá với trang tài khoản) để điền sẵn địa chỉ mặc định và cho chọn địa chỉ khác.
  const so = useSoDiaChi(!!phien.data);
  // Chờ lần đọc đầu của phiên và sổ để giá trị điền sẵn thực sự là giá trị khởi tạo. Refetch không ghi đè nháp.
  const dangDoc = phien.isPending || (!!phien.data && so.isPending);
  return <><div className="pb-[calc(9rem+env(safe-area-inset-bottom))]">
    {dangDoc ? <main className="khach-menu min-h-dvh bg-[var(--page)] text-[12px] leading-[1.45] text-[var(--text)]"><section className="phone mx-auto max-w-[472px] bg-[var(--bg)] px-[15px] pb-4" aria-label="Thực đơn">
      {/* Khung chờ cùng dáng với màn thật để lúc đọc xong trang không nhảy; tên món vẫn có trong HTML cho máy tìm kiếm. */}
      <header className="qr-dau"><div className="qr-dau__hang"><div className="qr-dau__chu"><span className="qr-dau__ten">{SITE_NAME}</span><h1 className="qr-dau__ban">Đặt món</h1></div></div></header>
      <KhungXuongDoc dong={4} className="pt-3" chu="Đang đọc thông tin giao…" />
      <ul className="sr-only">
        {initialMenu.combos.map((m) => <li key={`combo-${m.menu_combo_id}`}><Link href={`/thuc-don/combo/${m.menu_combo_id}`}>{m.name}</Link></li>)}
        {initialMenu.items.map((m) => <li key={m.menu_item_id}><Link href={`/thuc-don/mon/${m.menu_item_id}`}>{m.item_name}</Link></li>)}
      </ul>
    </section></main> : <PhieuKhach key={phien.data?.customer_account_id ?? "an-danh"} initialMenu={initialMenu} soDiaChi={phien.data ? so.data : undefined} thongBao={<>
      {phien.error && <p role="alert" className="dat-mon-bao">Chưa đọc được thông tin đã nhớ. Bạn vẫn có thể nhập thông tin để đặt món.</p>}
      {so.isError && <p role="alert" className="dat-mon-bao">Chưa đọc được địa chỉ đã nhớ. Bạn vẫn có thể nhập địa chỉ để đặt món.</p>}
      {!trangThai.isError && trangThai.data?.accepting_orders === false && <p role="status" className="dat-mon-bao">
        <b>{nhanTrangThai(trangThai.data)}.</b> Quán chưa nhận đơn lúc này, bạn vẫn xem được menu. Giờ bán {SHOP_OPENING_HOURS.opens}–{SHOP_OPENING_HOURS.closes}.
      </p>}
      {!trangThai.isError && trangThai.data?.delivery_deferred === true && <p role="status" className="dat-mon-bao">
        Quán đi giao trước {SHOP_DELIVERY_HOURS.truoc} và sau {SHOP_DELIVERY_HOURS.sau}. Đơn giao tận nơi đặt lúc này sẽ được giao sau {SHOP_DELIVERY_HOURS.sau}.
      </p>}
    </>} />}
  </div><ThanhTabKhach /></>;
}
