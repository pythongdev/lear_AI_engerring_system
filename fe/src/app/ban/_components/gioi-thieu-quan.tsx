"use client";

import Image from "next/image";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock, Copy, Info, MapPin, MessageCircle, Phone, Wifi } from "lucide-react";
import { NganDay } from "@/components/shared/ngan-day";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { SHOP_DELIVERY_HOURS, SHOP_DIA_CHI, SHOP_HOTLINE, SHOP_OPENING_HOURS, SHOP_WIFI, SHOP_ZALO_URL, SITE_NAME, gioNgan, gioTron, hienSoDienThoai } from "@/lib/seo";

// QR-10: hàng bốn nút ở đầu màn QR mở cùng một ngăn Giới thiệu quán. Mọi giá trị đọc từ hằng số một chỗ ở lib/seo.ts
// (ADR-153 điểm 3); trạng thái Đang mở đọc GET /order-intake/status — chính phép xét nhận lượt gọi QR của server
// (ADR-153 điểm 2), không suy từ đồng hồ máy khách. Chưa đọc được thì chỉ hiện giờ bán, không đoán mở hay đóng.
const LY_DO: Record<string, string> = {
  order_intake_paused: "Tạm dừng nhận món",
  outside_selling_hours: "Ngoài giờ bán",
  shop_not_seeing_orders: "Tạm chưa nhận món",
};
/** Một nhãn cho trang bàn và trang đặt web. */
export const nhanTrangThai = (t: components["schemas"]["IntakeStatus"]) => t.accepting_orders ? "Đang mở" : LY_DO[t.reason ?? ""] ?? "Tạm chưa nhận món";
const GIO_BAN = `${gioNgan(SHOP_OPENING_HOURS.opens)}–${gioNgan(SHOP_OPENING_HOURS.closes)}`;

// T-604: trang đặt web dùng chung hàng nút, bỏ nút Wifi vì khách không ngồi ở quán (wifi vẫn đọc được trong ngăn).
export function GioiThieuQuan({ web = false }: { web?: boolean }) {
  const api = useApi();
  const [mo, setMo] = useState(false);
  const [bao, setBao] = useState("");
  const trangThai = useQuery({ queryKey: ["order-intake", "status"], retry: false, queryFn: async () => {
    const r = await call(api.GET("/order-intake/status"));
    if (!r.ok) throw new Error("Chưa đọc được trạng thái quán.");
    return r.data;
  } });
  const dangMo = trangThai.data?.accepting_orders;
  const nhanMo = trangThai.data ? nhanTrangThai(trangThai.data) : "Giờ mở cửa";
  async function chepMatKhau() {
    try { await navigator.clipboard.writeText(SHOP_WIFI.matKhau); setBao("Đã chép mật khẩu wifi"); }
    catch { setBao("Chưa chép được — bạn gõ tay mật khẩu giúp quán nhé"); }
  }
  const moNgan = () => { setBao(""); setMo(true); };
  return <>
    <div className="qr-thong-tin" role="group" aria-label="Thông tin quán">
      <button type="button" className="qr-thong-tin__nut" data-trang-thai={trangThai.data ? (dangMo ? "mo" : "dong") : undefined} onClick={moNgan}>
        {trangThai.data && <span className="qr-thong-tin__cham" aria-hidden="true" />}{nhanMo} · {GIO_BAN}</button>
      {!web && <button type="button" className="qr-thong-tin__nut" onClick={moNgan}><Wifi aria-hidden="true" size={16} />Wifi</button>}
      <button type="button" className="qr-thong-tin__nut" onClick={moNgan}><Phone aria-hidden="true" size={16} />Ship trước {gioTron(SHOP_DELIVERY_HOURS.truoc)} · sau {gioTron(SHOP_DELIVERY_HOURS.sau)}</button>
      <button type="button" className="qr-thong-tin__nut" onClick={moNgan}><Info aria-hidden="true" size={16} />Giới thiệu quán</button>
    </div>
    <NganDay open={mo} onOpenChange={setMo} tieuDe={SITE_NAME} className="khach-menu gioi-thieu-quan">
      <Image src="/images/gioi-thieu/banh-cuon-ba-thanh.png" alt="Minh họa đĩa bánh cuốn cùng bát canh và rau ăn kèm" width={1264} height={841} className="gioi-thieu-quan__anh" />
      <dl className="gioi-thieu-quan__ds">
        <div><dt><Clock aria-hidden="true" size={18} />Giờ mở cửa</dt>
          <dd><b>{SHOP_OPENING_HOURS.opens} – {SHOP_OPENING_HOURS.closes}</b> · mọi ngày<br /><small>Nghỉ Tết âm lịch, quán báo trước</small>
            {trangThai.data && <span className="gioi-thieu-quan__nhan" data-trang-thai={dangMo ? "mo" : "dong"}>{nhanMo}</span>}</dd></div>
        <div><dt><Wifi aria-hidden="true" size={18} />Wifi</dt>
          <dd>Tên <b>{SHOP_WIFI.ten}</b><br />Mật khẩu <b>{SHOP_WIFI.matKhau}</b>
            <button type="button" className="gioi-thieu-quan__nut" aria-label="Chép mật khẩu wifi" onClick={() => void chepMatKhau()}><Copy aria-hidden="true" size={16} />Chép</button>
            {bao && <span role="status" className="gioi-thieu-quan__bao">{bao}</span>}</dd></div>
        <div><dt><Phone aria-hidden="true" size={18} />Gọi ship, đặt trước</dt>
          <dd><b>{hienSoDienThoai(SHOP_HOTLINE)}</b><br /><small>Nhận ship trước {gioNgan(SHOP_DELIVERY_HOURS.truoc)} và sau {gioNgan(SHOP_DELIVERY_HOURS.sau)}</small>
            <a className="gioi-thieu-quan__nut gioi-thieu-quan__nut--chinh" href={`tel:${SHOP_HOTLINE}`}>Gọi</a></dd></div>
        <div><dt><MessageCircle aria-hidden="true" size={18} />Nhắn Zalo</dt>
          <dd><b>{hienSoDienThoai(SHOP_HOTLINE)}</b>
            <a className="gioi-thieu-quan__nut" href={SHOP_ZALO_URL} target="_blank" rel="noopener noreferrer">Mở Zalo</a></dd></div>
        <div><dt><MapPin aria-hidden="true" size={18} />Địa chỉ</dt><dd>{SHOP_DIA_CHI}</dd></div>
      </dl>
    </NganDay>
  </>;
}
