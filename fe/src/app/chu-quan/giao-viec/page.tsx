import type { Metadata } from "next";
import { Suspense } from "react";
import { KhungTaiTrang } from "@/components/shared/khung-tai";
import { TrangGiaoViec } from "../_components/giao-viec";

export const metadata: Metadata = { title: "Giao việc" };

export default function Page() {
  return (
    <Suspense fallback={<KhungTaiTrang chu="Đang mở trang giao việc…" />}>
      <TrangGiaoViec />
    </Suspense>
  );
}
