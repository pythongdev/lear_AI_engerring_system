import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { TrangHomNay } from "../_components/hom-nay";

export const metadata: Metadata = { title: "Quản lý hôm nay" };

// TKY-16: tuần, tháng dời sang Tổng kết; `?ky=` cũ còn trong dấu trang hay lịch sử thì tới đúng kỳ ấy ở đó.
export default async function Page({ searchParams }: { searchParams: Promise<{ ky?: string | string[] }> }) {
  const { ky } = await searchParams;
  if (ky === "tuan" || ky === "thang") redirect(`/chu-quan/tong-ket?ky=${ky}`);
  return <TrangHomNay />;
}
