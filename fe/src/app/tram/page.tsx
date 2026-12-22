import type { Metadata } from "next";
import { ManTram } from "@/components/shared/man-tram";
import { GhiChuTram } from "./_components/ghi-chu-tram";

export const metadata: Metadata = { title: "Trạm" };

// T-524: bảng sản xuất vẫn chỉ đọc; dưới bảng là ghi chú phiên bàn của chính người đứng trạm (ADR-173).
export default function Page() {
  return <><ManTram /><GhiChuTram /></>;
}
