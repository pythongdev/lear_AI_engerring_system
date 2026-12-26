import type { Metadata } from "next";
import Link from "next/link";
import { HangCho } from "./_components/hang-cho";
import { SoNguoiDangLam } from "./_components/so-nguoi-dang-lam";

export const metadata: Metadata = { title: "Quầy" };

export default function Page() {
  return (
    <>
      <SoNguoiDangLam />
      <HangCho />
      {/* T-212: POS giao việc và ghi đào tạo từ quầy (U-089 · U-090); cùng trang với chủ quán. */}
      <nav aria-label="Việc ở quầy" className="mt-4 flex gap-4">
        <Link className="underline" href="/quay/goi-mon">Gọi món tại bàn</Link>
        <Link className="underline" href="/quay/dien-thoai">Đơn điện thoại</Link>
        <Link className="underline" href="/quay/san-xuat">Sản xuất</Link>
        <Link className="underline" href="/quay/giao-viec">Giao việc</Link>
        <Link className="underline" href="/quay/dao-tao">Đào tạo</Link>
        {/* T-468: nhận và duyệt đơn ở trang Vận hành chung với chủ quán (lời chủ repo 2026-12-11). */}
        <Link className="inline-flex min-h-11 items-center underline" href="/chu-quan/van-hanh">Vận hành</Link>
      </nav>
    </>
  );
}
