import { Suspense } from "react";
import { KhungTaiTrang } from "@/components/shared/khung-tai";
import { XacNhanGmail } from "@/components/khach/xac-nhan-gmail";

export default function Page() {
  return <Suspense fallback={<KhungTaiTrang kieu="khach" />}><XacNhanGmail /></Suspense>;
}
