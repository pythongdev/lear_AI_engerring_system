import { Suspense } from "react";
import { KhungTaiTrang } from "@/components/shared/khung-tai";
import { TaiKhoanKhach } from "@/components/khach/tai-khoan";

export const metadata = { title: "Tài khoản khách" };
export default function Page() {
  return <Suspense fallback={<KhungTaiTrang kieu="khach" />}><TaiKhoanKhach /></Suspense>;
}
