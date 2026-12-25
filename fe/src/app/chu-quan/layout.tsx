// Vỏ chung của mọi trang /chu-quan/* (P4A-01): một chỗ gác theo phiên (KhungTheoVai — tiện, không phải bảo vệ;
// backend vẫn chặn từng cửa theo lớp quyền) và thanh điều hướng giữa các trang admin. Không bảng quyền thứ hai.
// T-468: vai quầy được ở lại trang Vận hành; phần vỏ theo vai nằm ở KhungChuQuan.
import type { ReactNode } from "react";

import { KhungChuQuan } from "./_components/khung-chu-quan";

export default function Layout({ children }: { children: ReactNode }) {
  return <KhungChuQuan>{children}</KhungChuQuan>;
}
