"use client";
// Vỏ /chu-quan/* (T-468, chủ repo 2026-12-11): trang Vận hành là nơi nhận và duyệt đơn cho cả chủ quán lẫn người đứng quầy.
// Vai quầy chỉ được ở lại dưới /chu-quan/van-hanh; trang chủ quán khác vẫn đưa về /quay. Backend chặn từng cửa theo lớp.
// Vai lấy từ khung KhungTheoVai đang bày (useKhungDau), không đọc phiên lần hai (T-528).
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { OChat } from "@/components/shared/o-chat";
import { useKhungDau } from "@/components/tai-khoan/khung-dau";
import { KhungTheoVai } from "@/components/tai-khoan/khung-theo-vai";
import { TuNhaDonHen } from "@/components/shared/tu-nha-don-hen";

import { HopBaoXoaKhach } from "./hop-bao-xoa-khach";
import { ThanhDieuHuong } from "./thanh-dieu-huong";

const VAN_HANH = "/chu-quan/van-hanh";
const CHO_QUAY = ["/quay"] as const;

export function KhungChuQuan({ children }: { children: ReactNode }) {
  const duongDan = usePathname() ?? "";
  const oVanHanh = duongDan === VAN_HANH || duongDan.startsWith(`${VAN_HANH}/`);
  return (
    <KhungTheoVai khung="/chu-quan" cungVao={oVanHanh ? CHO_QUAY : undefined}>
      {/* VDB-06: chỉ mở trang Vận hành thì đơn hẹn vẫn tự xuống bếp, không cần máy nào mở trang Quầy. */}
      <VoTheoVai>{oVanHanh && <TuNhaDonHen />}{children}</VoTheoVai>
    </KhungTheoVai>
  );
}

function VoTheoVai({ children }: { children: ReactNode }) {
  const laQuay = useKhungDau() === "/quay";
  return (
    <>
      {laQuay ? (
        <nav aria-label="Trang quầy" className="mb-3 border-b px-4 pb-2 sm:px-0">
          <Link href="/quay" className="inline-flex min-h-11 items-center text-sm underline">Về quầy</Link>
        </nav>
      ) : (
        <>
          <ThanhDieuHuong />
          {/* TKK-05: hộp báo tài khoản khách đã xoá đọc cửa chỉ chủ quán — vai quầy không gọi. */}
          <HopBaoXoaKhach />
        </>
      )}
      {children}
      {/* T-572: chừa chỗ cho thanh ở đáy và nút Trò chuyện nổi trên nó, để dòng cuối trang không bị che. */}
      {!laQuay && <div aria-hidden="true" data-dem-day className="h-[calc(7.5rem+env(safe-area-inset-bottom))] sm:hidden" />}
      <OChat khung={laQuay ? "/quay" : "/chu-quan"} />
    </>
  );
}
