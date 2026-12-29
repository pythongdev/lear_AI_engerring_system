"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";

// Đơn hẹn tới lần nhắc đầu thì máy tự gọi POST /preorder-releases (ADR-091), không ai phải bấm. Chạy ở trang Quầy và, từ VDB-06, ở trang
// Vận hành; nhiều máy cùng gọi vẫn nhả mỗi đơn một lần vì backend khoá dòng đơn. Bộ đếm giờ không dừng khi trang ẩn sau tab khác.
const CHUA_NHAN_CA = "Chưa ai nhận ca quầy trên máy này nên đơn hẹn chưa tự xuống bếp được. Hãy nhận ca quầy.";
const CHUA_GOI_DUOC = "Chưa nhả được đơn hẹn xuống bếp… Máy sẽ gọi lại theo chu kỳ.";

export function TuNhaDonHen({ chuKyMs = 20_000 }: { chuKyMs?: number }) {
  const api = useApi();
  const qc = useQueryClient();
  const [loi, setLoi] = useState<string | null>(null);
  useEffect(() => {
    let daRoi = false;
    let dangGui = false;
    const controller = new AbortController();
    async function nha() {
      if (dangGui || daRoi) return;
      dangGui = true;
      try {
        const r = await call(api.POST("/preorder-releases", { body: {}, signal: controller.signal }));
        if (daRoi) return;
        if (!r.ok || !Array.isArray(r.data?.released_order_ids)) {
          setLoi(!r.ok && r.failure.kind === "rejected" && r.failure.code === "not_on_counter_duty" ? CHUA_NHAN_CA : CHUA_GOI_DUOC);
          return;
        }
        setLoi(null);
        if (r.data.released_order_ids.length > 0) await qc.invalidateQueries();
      } finally { dangGui = false; }
    }
    void nha();
    const hen = setInterval(() => { void nha(); }, chuKyMs);
    return () => { daRoi = true; clearInterval(hen); controller.abort(); };
  }, [api, qc, chuKyMs]);
  return loi ? <Alert variant="destructive"><AlertDescription>{loi}</AlertDescription></Alert> : null;
}
