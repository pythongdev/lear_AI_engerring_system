"use client";
// Bắt đầu bán (SMN-14, ADR-190 điểm 8): một chạm, không hỏi lý do; cửa tự khai lý do cho vết.
import { useRef, useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import type { ApiResult } from "@/lib/api/client";

export function NutBatDauBan<T>({ gui, loi, xong, dangGui, className }: { gui: () => Promise<ApiResult<T>>; loi: (f: Extract<ApiResult<T>, { ok: false }>["failure"]) => string; xong: () => void; dangGui: boolean; className?: string }) {
  const chot = useRef(false);
  const [chu, setChu] = useState("");
  async function bam() {
    if (chot.current) return;
    chot.current = true; setChu("");
    try {
      const r = await gui();
      if (r.ok) xong(); else setChu(loi(r.failure));
    } finally { chot.current = false; }
  }
  return <div className={cn("space-y-2", className)}>{chu && <p role="alert" className="text-destructive">{chu}</p>}
    <Button className="min-h-11 w-full bg-brand text-base text-brand-foreground hover:bg-brand/90" disabled={dangGui} onClick={() => void bam()}>{dangGui ? "Đang lưu…" : "Bắt đầu bán"}</Button></div>;
}
