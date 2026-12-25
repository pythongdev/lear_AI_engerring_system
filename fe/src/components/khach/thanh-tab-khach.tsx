"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Heart, MessageCircle, ReceiptText, UserRound, UtensilsCrossed } from "lucide-react";
import { chatKhachBat, datChatMo, ID_BANG_CHAT, useChatMo } from "@/lib/khach/chat-mo";
import { banTrenMay } from "@/lib/khach/don-tren-may";

export const MUC_TAB_KHACH = [
  { nhan: "Đặt món", href: "/dat-mon", bieuTuong: UtensilsCrossed, tienTo: ["/dat-mon"] },
  { nhan: "Đơn đã đặt", href: "/khach/don", bieuTuong: ReceiptText, tienTo: ["/khach/don"] },
  {
    nhan: "Tài khoản", href: "/khach/tai-khoan", bieuTuong: UserRound,
    tienTo: ["/khach/tai-khoan", "/dang-nhap", "/dang-ky", "/khach/quen-mat-khau", "/khach/dat-lai-mat-khau", "/khach/xac-nhan-gmail"],
  },
  { nhan: "Yêu thích", href: "/khach/yeu-thich", bieuTuong: Heart, tienTo: ["/khach/yeu-thich"] },
] as const;

export function coThanhTabKhach(path: string | null): boolean {
  return path === "/dat-mon" || path === "/dang-nhap" || path === "/dang-ky" || path?.startsWith("/khach/") === true || /^\/ban\/[^/]+(\/theo-doi)?$/.test(path ?? "");
}

// T-470 (chủ repo 2026-12-12): máy đã nhớ bàn thì *Đơn đã đặt* mở trang theo dõi của bàn; /khach/don vẫn giữ.
const THEO_DOI = /^\/ban\/[^/]+\/theo-doi$/;
const khongDoi = () => () => {};

export function ThanhTabKhach() {
  const path = usePathname();
  // Đọc sau hydrate (server không có localStorage) để không lệch HTML.
  const ban = useSyncExternalStore(khongDoi, banTrenMay, () => null);
  const coChat = chatKhachBat(path);
  const chatMo = useChatMo();
  const muc = MUC_TAB_KHACH.map(({ nhan, href: goc, bieuTuong: BieuTuong, tienTo }) => {
    const laDon = goc === "/khach/don";
    const href = laDon && ban ? `/ban/${encodeURIComponent(ban)}/theo-doi` : goc;
    const dangMo = tienTo.some((p) => path === p || path?.startsWith(`${p}/`)) || (laDon && THEO_DOI.test(path ?? ""));
    return <Link key={goc} href={href} aria-current={dangMo ? "page" : undefined}
      className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] ${dangMo ? "text-brand" : "text-muted-foreground"}`}>
      <BieuTuong className="size-5" aria-hidden="true" />
      <span>{nhan}</span>
    </Link>;
  });
  // T-502 (chủ repo 2026-12-16): khi chat bật, mục *Chat* đứng giữa (thứ 3) thay nút nổi tròn — mở/đóng bảng Trợ lý bánh cuốn.
  if (coChat) muc.splice(2, 0, <button key="chat" type="button" data-muc="chat" title="Trợ lý bánh cuốn"
    aria-expanded={chatMo} aria-controls={chatMo ? `${ID_BANG_CHAT}-bang` : undefined} onClick={() => datChatMo(!chatMo)}
    className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] focus-visible:outline-2 focus-visible:outline-brand ${chatMo ? "text-brand" : "text-muted-foreground"}`}>
    <MessageCircle className="size-5" aria-hidden="true" />
    <span>Chat</span>
  </button>);
  return <nav aria-label="Điều hướng khách" data-component="ThanhTabKhach"
    className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)]">
    <div className={`mx-auto grid max-w-lg ${coChat ? "grid-cols-5" : "grid-cols-4"}`}>{muc}</div>
  </nav>;
}
