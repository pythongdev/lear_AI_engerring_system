import type { Metadata } from "next";
import { redirect } from "next/navigation";

// Danh mục nằm trong trang Sản phẩm từ SMN-07; giữ đường dẫn cho dấu trang cũ.
export const metadata: Metadata = { title: "Danh mục" };
export default function Page() { redirect("/chu-quan/san-pham"); }
