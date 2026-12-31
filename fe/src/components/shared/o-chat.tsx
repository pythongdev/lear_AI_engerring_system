"use client";

import { useId, useRef, useState } from "react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import type { Khung } from "@/lib/auth/khung";
import { BaoNghi } from "./bao-nghi";
import { HoiQuan } from "./hoi-quan";
import { HopTin } from "./hop-tin";
import { usePhien } from "@/lib/auth/session";

export function OChat({ khung }: { khung: Khung }) {
  if (process.env.NEXT_PUBLIC_CHAT_ENABLED !== "true") return null;
  return <OChatTheoPhien khung={khung} />;
}

function OChatTheoPhien({ khung }: { khung: Khung }) {
  const phien = usePhien();
  // Đọc lại phiên hỏng thì `data` vẫn là phiên cũ (T-615): giữ ô chat và nháp đang gõ.
  if (!phien.data?.ok) return null;

  // Đổi người thì tháo toàn bộ state, kể cả nháp và trạng thái mở bảng.
  return <VoOChat key={phien.data.data.person_id} khung={khung} personId={phien.data.data.person_id} nguoiBam={phien.data.data.display_name} />;
}

function VoOChat({ khung, personId, nguoiBam }: { khung: Khung; personId: number; nguoiBam: string }) {
  const [mo, setMo] = useState(false);
  const [daMo, setDaMo] = useState(false);
  const [muc, setMuc] = useState("tin");
  const [daMoHoi, setDaMoHoi] = useState(false);
  const [daMoBaoNghi, setDaMoBaoNghi] = useState(false);
  const nutMo = useRef<HTMLButtonElement>(null);
  const id = useId();
  // Khung chủ quán có thanh điều hướng ở đáy điện thoại (T-572): nút và bảng nằm trên thanh ấy.
  const trenThanhDay = khung === "/chu-quan";

  function dong() {
    setMo(false);
    nutMo.current?.focus();
  }

  return (
    <>
      <Button
        ref={nutMo}
        type="button"
        className={cn("fixed right-4 bottom-4 z-40 min-h-11", trenThanhDay && "max-sm:bottom-[calc(5rem+env(safe-area-inset-bottom))]")}
        aria-expanded={mo}
        aria-controls={mo ? `${id}-bang` : undefined}
        onClick={() => { setDaMo(true); setMo(true); }}
      >
        Mở trò chuyện
      </Button>
      {daMo && (
        <section
          id={`${id}-bang`}
          role="dialog"
          aria-modal={false}
          aria-labelledby={`${id}-tieu-de`}
          hidden={!mo}
          className={cn(
            "fixed right-4 bottom-16 z-40 max-h-[calc(100dvh-5rem)] w-80 max-w-[calc(100vw-2rem)] space-y-4 overflow-y-auto rounded-xl border bg-background p-4 text-foreground shadow-lg",
            trenThanhDay && "max-sm:bottom-[calc(8rem+env(safe-area-inset-bottom))] max-sm:max-h-[calc(100dvh-9rem-env(safe-area-inset-bottom))]",
          )}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              dong();
            }
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id={`${id}-tieu-de`} className="font-semibold">Trò chuyện</h2>
            <Button type="button" variant="ghost" className="min-h-11" onClick={dong} aria-label="Đóng trò chuyện">
              Đóng
            </Button>
          </div>
          <div role="tablist" aria-label="Mục trò chuyện" className="flex flex-wrap gap-2">
            <Button type="button" role="tab" className="min-h-11" id={`${id}-the-tin`} aria-selected={muc === "tin"} aria-controls={`${id}-tin`} onClick={() => setMuc("tin")}>Tin nhắn</Button>
            <Button type="button" role="tab" className="min-h-11" id={`${id}-the-nghi`} aria-selected={muc === "nghi"} aria-controls={`${id}-nghi`} onClick={() => { setDaMoBaoNghi(true); setMuc("nghi"); }}>Báo nghỉ</Button>
            <Button type="button" role="tab" className="min-h-11" id={`${id}-the-hoi`} aria-selected={muc === "hoi"} aria-controls={`${id}-hoi`} onClick={() => { setDaMoHoi(true); setMuc("hoi"); }}>Hỏi quán</Button>
          </div>
          <div role="tabpanel" id={`${id}-tin`} aria-labelledby={`${id}-the-tin`} hidden={muc !== "tin"}>
            <HopTin khung={khung} personId={personId} mo={mo} />
          </div>
          <div role="tabpanel" id={`${id}-nghi`} aria-labelledby={`${id}-the-nghi`} hidden={muc !== "nghi"}>
            {daMoBaoNghi && <BaoNghi khung={khung} personId={personId} mo={mo && muc === "nghi"} />}
          </div>
          <div role="tabpanel" id={`${id}-hoi`} aria-labelledby={`${id}-the-hoi`} hidden={muc !== "hoi"}>
            {daMoHoi && <HoiQuan mo={mo && muc === "hoi"} khung={khung} nguoiBam={nguoiBam} />}
          </div>
        </section>
      )}
    </>
  );
}
