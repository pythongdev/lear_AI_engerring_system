import { Suspense } from "react";
import { KhungTaiTrang } from "@/components/shared/khung-tai";
import { QuenMatKhauKhach } from "@/components/khach/quen-mat-khau";

export const metadata = { title: "Quên mật khẩu" };
export default function Page() {
  return <Suspense fallback={<KhungTaiTrang kieu="khach" />}><QuenMatKhauKhach /></Suspense>;
}
