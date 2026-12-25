"use client";
// Đầu trang đi theo một ngày bán (TQ3-01, dùng chung từ T-551): tên trang, thứ ngày và giờ đọc backend trả, một nút đọc lại mọi nguồn.

import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { tenThu } from "./du-lieu-hom-nay";
import { useTongQuan } from "./du-lieu-tong-quan";
import { gioPhut, ngayDu } from "./khoi-ngay";
import { leChu } from "./khung-trang";

// Mọi nguồn trang đọc; nút đọc lại làm mất hiệu lực đúng các khoá ấy (TQ3-01), không đụng phiên đăng nhập.
const NGUON_TRANG = new Set(["owner-overview", "owner-period-summary", "service-board", "counter/queue", "supply-items", "expense-categories",
  "staff-profiles", "accounts", "attendance-days", "arrival-notices", "leave-notices", "assigned-tasks", "weather-days",
  "day-rhythm", "daily-minimums", "next-day-prep", "owner-day-proposals", "quick-notes", "quick-reminders", "wage-book", "day-wages", "day-profit", "monthly-expenses", "staff-reviews"]);

export function DauTrang({ ten }: { ten: string }) {
  const query = useTongQuan();
  const queryClient = useQueryClient();
  const [dangDocLai, setDangDocLai] = useState(false);
  const khoaDocLai = useRef(false);

  async function docLai() {
    if (khoaDocLai.current) return;
    khoaDocLai.current = true;
    setDangDocLai(true);
    try {
      await queryClient.invalidateQueries({ predicate: (q) => NGUON_TRANG.has(String(q.queryKey[0])) });
    } finally {
      khoaDocLai.current = false;
      setDangDocLai(false);
    }
  }

  return <header data-component="DauTrang" className={`flex items-center justify-between gap-4 ${leChu}`}>
    <div className="min-w-0">
      <h1 className="text-2xl font-semibold">{ten}</h1>
      {query.data && <p className="text-sm text-muted-foreground">
        {tenThu(query.data.sale_date)} {ngayDu(query.data.sale_date)}, đọc lúc {gioPhut(query.data.read_at)}
      </p>}
    </div>
    <Button type="button" variant="outline" size="icon" className="min-h-11 min-w-11 shrink-0"
      aria-label="Đọc lại số liệu" aria-busy={dangDocLai} disabled={dangDocLai} onClick={docLai}>
      <RefreshCw className={`size-5 ${dangDocLai ? "animate-spin motion-reduce:animate-none" : ""}`} aria-hidden="true" />
    </Button>
  </header>;
}
