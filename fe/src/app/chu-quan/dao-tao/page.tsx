import type { Metadata } from "next";
import { Suspense } from "react";
import { KhungTaiTrang } from "@/components/shared/khung-tai";
import { TrangDaoTao } from "../_components/dao-tao";

export const metadata: Metadata = { title: "Đào tạo" };
export default function Page() {
  return <Suspense fallback={<KhungTaiTrang chu="Đang đọc đào tạo…" />}><TrangDaoTao /></Suspense>;
}
