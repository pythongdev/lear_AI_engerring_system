import { Suspense } from "react";
import { KhungTaiTrang } from "@/components/shared/khung-tai";
import { DonKhach } from "@/components/khach/don";

export const metadata = { title: "Đơn của bạn" };
export default function Page() {
  return <Suspense fallback={<KhungTaiTrang kieu="khach" />}><DonKhach /></Suspense>;
}
