import { Suspense } from "react";
import { KhungTaiTrang } from "@/components/shared/khung-tai";
import { YeuThichKhach } from "@/components/khach/yeu-thich";

export const metadata = { title: "Yêu thích" };
export default function Page() {
  return <Suspense fallback={<KhungTaiTrang kieu="khach" />}><YeuThichKhach /></Suspense>;
}
