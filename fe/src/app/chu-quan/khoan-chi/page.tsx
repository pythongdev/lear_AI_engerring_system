import type { Metadata } from "next";
import { Suspense } from "react";
import { KhungTaiTrang } from "@/components/shared/khung-tai";
import { TrangKhoanChi } from "../_components/khoan-chi";

export const metadata: Metadata = { title: "Khoản chi" };
export default function Page() {
  return <Suspense fallback={<KhungTaiTrang chu="Đang đọc khoản chi…" />}><TrangKhoanChi /></Suspense>;
}
