import type { Metadata } from "next";

import { TrangBaiHocCuaToi } from "@/components/shared/bai-hoc-cua-toi";

export const metadata: Metadata = { title: "Bài học của tôi" };

export default function Page() {
  return <TrangBaiHocCuaToi khung="/quay" />;
}
