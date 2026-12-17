"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { coThanhTabKhach } from "@/components/khach/thanh-tab-khach";
import { chatKhachBat, datChatMo, ID_BANG_CHAT, useChatMo } from "@/lib/khach/chat-mo";
import { usePhienKhach } from "@/lib/khach/session";
import { HoiQuan } from "./hoi-quan";

export function OChatKhach() {
  const path = usePathname();
  if (!chatKhachBat(path)) return null;
  return <OChatTheoKhach />;
}
function OChatTheoKhach() {
  const phien = usePhienKhach();
  return <VoOChatKhach key={phien.data?.customer_account_id ?? "khach-vang"} />;
}
// T-502 (chủ repo 2026-12-16): trang có ThanhTabKhach mở chat bằng mục *Chat* của thanh — không còn nút nổi che nội dung;
// bảng nằm ngay trên thanh (trên thanh giỏ khi có). Trang không có thanh giữ nút nổi tròn như CHAT-07.
function VoOChatKhach() {
  const path = usePathname();
  const coThanhTab = coThanhTabKhach(path);
  const mo = useChatMo();
  const [daMo, setDaMo] = useState(false);
  const nutMo = useRef<HTMLButtonElement>(null);
  const id = ID_BANG_CHAT;
  if (mo && !daMo) setDaMo(true); // mở lười: dựng bảng ở lần mở đầu, rồi giữ để không mất hội thoại
  useEffect(() => () => datChatMo(false), []);
  function dong() {
    datChatMo(false);
    (coThanhTab ? document.querySelector<HTMLElement>("[data-component=ThanhTabKhach] [data-muc=chat]") : nutMo.current)?.focus();
  }
  return <>
    {!coThanhTab && <button ref={nutMo} type="button"
      className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 flex size-14 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-lg hover:bg-brand/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      aria-label="Trợ lý bánh cuốn" title="Trợ lý bánh cuốn" aria-expanded={mo}
      aria-controls={mo ? `${id}-bang` : undefined} onClick={() => { if (mo) dong(); else datChatMo(true); }}>
      {mo ? <X className="size-7" aria-hidden="true" /> : <MessageCircle className="size-7" aria-hidden="true" />}
    </button>}
    {(daMo || mo) && <section id={`${id}-bang`} role="dialog" aria-modal={false} aria-labelledby={`${id}-tieu-de`} hidden={!mo}
      className={`fixed right-4 ${coThanhTab ? "bottom-[calc(5rem+env(safe-area-inset-bottom))] max-h-[calc(100dvh-6.5rem)]" : "bottom-[calc(5.5rem+env(safe-area-inset-bottom))] max-h-[calc(100dvh-7rem)]"} [body:has([data-component=ThanhTabKhach]):has([data-component=ThanhGio])_&]:bottom-[calc(8.75rem+env(safe-area-inset-bottom))] [body:has([data-component=ThanhTabKhach]):has([data-component=ThanhGio])_&]:max-h-[calc(100dvh-10.25rem)] z-50 w-80 max-w-[calc(100vw-2rem)] space-y-4 overflow-y-auto rounded-xl border bg-background p-4 text-foreground shadow-lg`}
      onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); dong(); } }}>
      <div className="flex items-center justify-between gap-3">
        <h2 id={`${id}-tieu-de`} className="font-semibold">Trợ lý bánh cuốn</h2>
        <Button type="button" variant="ghost" onClick={dong} aria-label="Đóng trợ lý bánh cuốn">Đóng</Button>
      </div>
      <HoiQuan mo={mo} />
    </section>}
  </>;
}
