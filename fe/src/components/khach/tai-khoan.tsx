"use client";

// Trang tài khoản khách /khach/tai-khoan (TKK-03) theo bản thiết kế
// docs/product/4-fe/thiet_ke/styke/tai-khoan-khach-ui-ux-pro-max-v2.html: thẻ danh tính, Của tôi, Thông tin đăng nhập,
// Địa chỉ giao, Bảo mật, Xoá tài khoản. Đường đọc/ghi: dòng /khach/tai-khoan của docs/product/4-fe/01-khung-fe.md §2.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ClipboardList, Heart, KeyRound } from "lucide-react";
import { ChuyenGiaoDien } from "@/components/shared/chuyen-giao-dien";
import { useChuyenDangNhap, usePhienKhach } from "@/lib/khach/session";
import { KhungKhach, LoiDocKhach } from "./khung";
import { BaoMat } from "./tai-khoan/bao-mat";
import { SoDiaChi } from "./tai-khoan/so-dia-chi";
import { ThongTinDangNhap } from "./tai-khoan/thong-tin";
import "./tai-khoan.css";

// Chỉ từ bắt đầu bằng chữ cái: "Khách thử (dev)" ⇒ "KT", không phải "T(".
const chuCaiDau = (ten: string) => ten.split(/\s+/).filter((tu) => /^\p{L}/u.test(tu)).slice(-2).map((tu) => tu[0]).join("")
  .toLocaleUpperCase("vi-VN") || "KH";

export function TaiKhoanKhach() {
  const phien = usePhienKhach();
  const [tin, setTin] = useState<{ text: string; lan: number } | null>(null);
  const hen = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useChuyenDangNhap(phien.data === null);
  useEffect(() => () => clearTimeout(hen.current), []);
  const bao = (text: string) => {
    clearTimeout(hen.current);
    setTin((cu) => ({ text, lan: (cu?.lan ?? 0) + 1 }));
    hen.current = setTimeout(() => setTin(null), 5000);
  };
  const p = phien.data;
  const ten = p?.display_name.trim() || "";
  return <KhungKhach title="Tài khoản" vien={false} hanhDong={<ChuyenGiaoDien />}>
    <div className="tk-theme tk-page">
      {phien.isPending && <div role="status" aria-label="Đang tải tài khoản…" className="tk-dang-tai">
        <div className="tk-khung" /><div className="tk-khung tk-khung-thap" /><div className="tk-khung" /></div>}
      {phien.error && <LoiDocKhach error={phien.error} docLai={() => void phien.refetch()} readAt={phien.dataUpdatedAt || undefined} />}
      {p && <>
        <section aria-label="Thông tin hồ sơ" className="tk-danh-tinh" data-component="TheDanhTinh">
          <div className="tk-chu-cai" aria-hidden="true">{chuCaiDau(ten)}</div>
          <div className="min-w-0">
            <h2>{ten || "Khách hàng"}</h2>
            <p>{p.phone || p.email || "Chưa có"}</p>
            <span className="tk-cach-vao"><KeyRound aria-hidden="true" />{p.has_password ? "Đăng nhập bằng mật khẩu" : "Đăng nhập bằng Google"}</span>
          </div>
        </section>
        <section aria-labelledby="tk-h-cua-toi" data-component="CuaToi">
          <h2 id="tk-h-cua-toi" className="tk-muc">Của tôi</h2>
          <div className="tk-o-tat">
            <Link href="/khach/don" className="tk-o"><span className="tk-o-icon" aria-hidden="true"><ClipboardList /></span>
              <span><strong>Đơn đã đặt</strong> <small>Theo dõi và đặt lại</small></span></Link>
            <Link href="/khach/yeu-thich" className="tk-o"><span className="tk-o-icon" aria-hidden="true"><Heart /></span>
              <span><strong>Yêu thích</strong> <small>Món và bộ đã lưu</small></span></Link>
          </div>
        </section>
        <ThongTinDangNhap p={p} bao={bao} />
        <SoDiaChi p={p} bao={bao} />
        <BaoMat p={p} bao={bao} />
      </>}
      <div className="tk-tin" role="status" aria-live="polite" data-hien={tin ? "" : undefined}>{tin && <span key={tin.lan}>{tin.text}</span>}</div>
    </div>
  </KhungKhach>;
}
