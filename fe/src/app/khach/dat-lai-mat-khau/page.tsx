import { Suspense } from "react";
import { KhungTaiTrang } from "@/components/shared/khung-tai";
import { DatLaiMatKhauKhach } from "@/components/khach/quen-mat-khau";

export const metadata = { title: "Đặt lại mật khẩu" };
export default function Page() {
  return <Suspense fallback={<KhungTaiTrang kieu="khach" />}><DatLaiMatKhauKhach /></Suspense>;
}
