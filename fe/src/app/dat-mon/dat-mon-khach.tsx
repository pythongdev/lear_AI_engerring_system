"use client";

import Link from "next/link";
import { ThanhTabKhach } from "@/components/khach/thanh-tab-khach";
import type { components } from "@/lib/api/schema";
import { usePhienKhach } from "@/lib/khach/session";
import { useSoDiaChi } from "@/lib/khach/so-dia-chi";
import { SHOP_DELIVERY_HOURS, SHOP_OPENING_HOURS } from "@/lib/seo";
import { nhanTrangThai } from "../ban/_components/gioi-thieu-quan";
import { PhieuKhach } from "../ban/_components/phieu-khach";
import { useTrangThaiNhanDon } from "./du-lieu-dat-mon";

export function DatMonKhach({ initialMenu }: { initialMenu: components["schemas"]["Menu"] }) {
  const phien = usePhienKhach();
  const trangThai = useTrangThaiNhanDon();
  // TKK-05: có phiên thì đọc sổ địa chỉ (cùng khoá với trang tài khoản) để điền sẵn địa chỉ mặc định và cho chọn địa chỉ khác.
  const so = useSoDiaChi(!!phien.data);
  // Chờ lần đọc đầu của phiên và sổ để giá trị điền sẵn thực sự là giá trị khởi tạo. Refetch không ghi đè nháp.
  const dangDoc = phien.isPending || (!!phien.data && so.isPending);
  return <><div className="pb-[calc(9rem+env(safe-area-inset-bottom))]">
    {dangDoc ? <section className="mx-auto max-w-lg space-y-3 px-4" aria-label="Thực đơn">
      <h1 className="text-xl font-semibold">Đặt món</h1>
      <p role="status">Đang đọc thông tin giao…</p>
      {initialMenu.items.map((m) => <p key={m.menu_item_id}><Link href={`/thuc-don/mon/${m.menu_item_id}`}>{m.item_name}</Link></p>)}
      {initialMenu.combos.map((m) => <p key={`combo-${m.menu_combo_id}`}><Link href={`/thuc-don/combo/${m.menu_combo_id}`}>{m.name}</Link></p>)}
    </section> : <>
      {phien.error && <p role="alert">Chưa đọc được thông tin đã nhớ. Bạn vẫn có thể nhập thông tin để đặt món.</p>}
      {so.isError && <p role="alert">Chưa đọc được địa chỉ đã nhớ. Bạn vẫn có thể nhập địa chỉ để đặt món.</p>}
      {!trangThai.isError && trangThai.data?.accepting_orders === false && <p role="status" className="mx-auto max-w-[472px] px-4 pt-3 text-sm">
        <b>{nhanTrangThai(trangThai.data)}.</b> Quán chưa nhận đơn lúc này, bạn vẫn xem được menu. Giờ bán {SHOP_OPENING_HOURS.opens}–{SHOP_OPENING_HOURS.closes}.
      </p>}
      {!trangThai.isError && trangThai.data?.delivery_deferred === true && <p role="status" className="mx-auto max-w-[472px] px-4 py-3 text-sm">
        Quán đi giao trước {SHOP_DELIVERY_HOURS.truoc} và sau {SHOP_DELIVERY_HOURS.sau}. Đơn giao tận nơi đặt lúc này sẽ được giao sau {SHOP_DELIVERY_HOURS.sau}.
      </p>}
      <PhieuKhach key={phien.data?.customer_account_id ?? "an-danh"} initialMenu={initialMenu} soDiaChi={phien.data ? so.data : undefined} />
    </>}
  </div><ThanhTabKhach /></>;
}
