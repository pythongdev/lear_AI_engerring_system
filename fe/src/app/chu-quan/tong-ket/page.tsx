import type { Metadata } from "next";
import { Suspense } from "react";

import { KhungTaiTrang } from "@/components/shared/khung-tai";
import { TrangTongKet } from "../_components/tong-ket";

export const metadata: Metadata = { title: "Tổng kết" };

export default function Page() {
  return <Suspense fallback={<KhungTaiTrang chu="Đang đọc tổng kết…" />}><TrangTongKet /></Suspense>;
}
