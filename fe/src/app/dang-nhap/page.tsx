import { Suspense } from "react";
import { KhungTaiTrang } from "@/components/shared/khung-tai";
import { DangNhapKhach } from "@/components/khach/dang-nhap";

export const metadata = { title: "Đăng nhập khách" };
export default function Page() {
  return <Suspense fallback={<KhungTaiTrang kieu="khach" />}><DangNhapKhach /></Suspense>;
}
