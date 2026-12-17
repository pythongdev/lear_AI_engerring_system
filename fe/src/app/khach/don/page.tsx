import { Suspense } from "react";
import { DonKhach } from "@/components/khach/don";

export const metadata = { title: "Đơn của bạn" };
export default function Page() {
  return <Suspense fallback={<p role="status">Đang tải…</p>}><DonKhach /></Suspense>;
}
