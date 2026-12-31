import type { Metadata } from "next";
import { Suspense } from "react";

import { KhungTaiTrang } from "@/components/shared/khung-tai";
import { TrangDaoTao } from "@/app/chu-quan/_components/dao-tao";

export const metadata: Metadata = { title: "Đào tạo" };

// T-212: POS ghi nhận xét và gắn hướng dẫn từ quầy — cùng trang với chủ quán; backend chặn theo lớp quay_hoac_chu_quan. Bài học thì quầy chỉ đọc (DTN-03).
export default function Page() {
  return <Suspense fallback={<KhungTaiTrang chu="Đang đọc đào tạo…" />}><TrangDaoTao chiDoc /></Suspense>;
}
