"use client";
// Đầu trang đi theo một ngày bán (TQ3-01): tên trang, thứ ngày và giờ đọc backend trả, một nút đọc lại mọi nguồn.
// HNG-02: đầu trang và dải năm số dính khi cuộn, thêm nút mở Ghi nhanh. Đứng trong `KhungAnHien` vì dải mở khối.

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Pencil, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useToi } from "./an-hien";
import { DaiNamSo } from "./dai-nam-so";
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
  const toi = useToi();
  const dinh = useRef<HTMLDivElement>(null);
  // Chỗ cuộn tới, và ô nhận focus bằng bàn phím, không được nằm sau phần dính: báo cho trình duyệt chiều cao thật của nó.
  useEffect(() => {
    const el = dinh.current, goc = document.documentElement;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => { goc.style.scrollPaddingTop = `${el.offsetHeight}px`; });
    ro.observe(el);
    return () => { ro.disconnect(); goc.style.scrollPaddingTop = ""; };
  }, []);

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

  return <div ref={dinh} className="sticky top-0 z-20 border-b bg-background max-sm:-mt-4 sm:-mx-2 sm:px-2">
  <header data-component="DauTrang" className={`flex items-center gap-2 py-2 ${leChu}`}>
    <div className="min-w-0 flex-1">
      <h1 className="text-2xl font-semibold">{ten}</h1>
      {query.data && <p className="text-sm text-muted-foreground">
        {tenThu(query.data.sale_date)} {ngayDu(query.data.sale_date)}, đọc lúc {gioPhut(query.data.read_at)}
      </p>}
    </div>
    <Button type="button" variant="outline" size="icon" className="min-h-11 min-w-11 shrink-0" aria-label="Ghi nhanh" disabled={!query.data} onClick={() => toi("cuoi-ghi", "textarea")}>
      <Pencil className="size-5" aria-hidden="true" />
    </Button>
    <Button type="button" variant="outline" size="icon" className="min-h-11 min-w-11 shrink-0"
      aria-label="Đọc lại số liệu" aria-busy={dangDocLai} disabled={dangDocLai} onClick={docLai}>
      <RefreshCw className={`size-5 ${dangDocLai ? "animate-spin motion-reduce:animate-none" : ""}`} aria-hidden="true" />
    </Button>
  </header>
  <DaiNamSo />
  </div>;
}
