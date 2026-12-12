import type { Metadata } from "next";
import { TrangHomNay } from "../_components/hom-nay";

export const metadata: Metadata = { title: "Quản lý hôm nay" };

export default function Page() {
  return <TrangHomNay />;
}
