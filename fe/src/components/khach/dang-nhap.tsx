"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipboardList, MapPin } from "lucide-react";
import { z } from "zod";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { useDonPhienKhach } from "@/lib/khach/session";
import { GoogleKhach } from "./google";
import { KhungKhach } from "./khung";
import { FormKhach, batBuoc, matKhau } from "./form";
import "./yeu-thich/yeu-thich.css";
import "./dang-nhap.css";

const login = z.object({ identifier: batBuoc, password: batBuoc });
const register = z.object({ display_name: batBuoc, phone: z.string(), email: z.string(), password: matKhau })
  .refine((v) => !!(v.phone.trim() || v.email.trim()), { path: ["phone"], message: "Nhập số điện thoại hoặc Gmail." });

// T-484: kiểu trang khách ui-ux-pro-max (phạm vi yt-theme như trang tài khoản); chữ, đường gọi và form giữ nguyên.
const CAU_NHOM = "Khai ít nhất số điện thoại hoặc Gmail.";

export function DangNhapKhach({ dangKy = false }: { dangKy?: boolean }) {
  const api = useApi(); const router = useRouter(); const don = useDonPhienKhach();
  async function xong() { await don(); router.replace("/khach/tai-khoan"); }
  return <KhungKhach title={dangKy ? "Đăng ký tài khoản khách" : "Đăng nhập dành cho khách"} vien={false}>
    <div className="yt-theme dn-page space-y-6">
      <ul className="dn-loi-ich" aria-label="Lợi ích khi có tài khoản">
        <li><MapPin aria-hidden="true" />Nhớ thông tin giao</li>
        <li><ClipboardList aria-hidden="true" />Xem lại đơn đã đặt</li>
      </ul>
      <section aria-label={dangKy ? "Đăng ký" : "Đăng nhập"} className="yt-card dn-the space-y-4">
        <GoogleKhach success={xong} />
        {dangKy ? <FormKhach schema={register} defaults={{ display_name: "", phone: "", email: "", password: "" }} fields={[
          { name: "display_name", label: "Tên", autoComplete: "name" }, { name: "phone", label: "Số điện thoại", type: "tel", autoComplete: "tel", nhom: CAU_NHOM },
          { name: "email", label: "Gmail", type: "email", autoComplete: "email", nhom: CAU_NHOM }, { name: "password", label: "Mật khẩu (ít nhất 8 ký tự)", type: "password", autoComplete: "new-password" },
        ]} submit={(body) => call(api.POST("/customer-accounts", { body }))} success={xong} label="Đăng ký" />
          : <FormKhach schema={login} defaults={{ identifier: "", password: "" }} fields={[
            { name: "identifier", label: "Số điện thoại hoặc Gmail", autoComplete: "username" },
            { name: "password", label: "Mật khẩu", type: "password", autoComplete: "current-password" },
          ]} submit={(body) => call(api.POST("/customer-sessions", { body }))} success={xong} label="Đăng nhập" />}
      </section>
      <nav aria-label="Tài khoản" className="dn-nav">
        <Link href={dangKy ? "/dang-nhap" : "/dang-ky"} className="dn-chuyen">{dangKy ? "Đã có tài khoản — đăng nhập" : "Đăng ký tài khoản"}</Link>
        <Link href="/khach/quen-mat-khau" className="dn-quen">Quên mật khẩu</Link>
      </nav>
      <p className="dn-ghi yt-muted">Bạn vẫn có thể đặt món khi chưa đăng nhập.</p>
      <p className="dn-ghi"><Link href="/nhan-vien/dang-nhap" className="dn-nhan-vien">Dành cho nhân viên quán</Link></p>
    </div>
  </KhungKhach>;
}
