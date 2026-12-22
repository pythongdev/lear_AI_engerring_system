"use client";
// Hộp báo tài khoản khách đã xoá (TKK-05, ADR-156 Sửa đổi 2026-12-10): khung chủ quán đọc GET /customer-account-deletions
// khi mở trang và khi thẻ được nhìn lại; có dòng thì bật hộp; *Đã biết* ghi đúng các id đang hiện rồi chỉ đọc lại
// (ADR-102 điểm 2–3, không ghi tay cache). Không đẩy tin thời gian thực.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { loiTaiKhoan } from "@/lib/auth/messages";

type DaXoa = components["schemas"]["DeletedCustomer"];
const KHOA = ["customer-account-deletions"] as const;
const gioVN = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });
const gioXoa = (iso: string) => {
  const p = Object.fromEntries(gioVN.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.hour}:${p.minute} ${p.day}/${p.month}/${p.year}`;
};

function useDaXoa() {
  const api = useApi();
  return useQuery<DaXoa[], ApiFailure>({ queryKey: KHOA, retry: false, refetchOnWindowFocus: true, queryFn: async () => {
    const r = await call(api.GET("/customer-account-deletions"));
    if (!r.ok) throw r.failure;
    // Thân 200 không có mảng deletions là sai hợp đồng: không đoán, không bật hộp.
    if (!Array.isArray(r.data?.deletions)) throw { kind: "unexpected", status: 200 } satisfies ApiFailure;
    return r.data.deletions;
  } });
}

export function HopBaoXoaKhach() {
  const api = useApi();
  const qc = useQueryClient();
  const ds = useDaXoa();
  const khoa = useRef(false);
  const [dangGui, setDangGui] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  // Đóng tay (Esc, chạm ra ngoài) chỉ ẩn tới lần đọc sau — dòng chưa *đã biết* vẫn hiện lại khi thẻ được nhìn lại.
  const [dongLuc, setDongLuc] = useState<number | null>(null);
  const dong = ds.data ?? [];
  const mo = dong.length > 0 && dongLuc !== ds.dataUpdatedAt;

  async function daBiet() {
    if (khoa.current) return;
    khoa.current = true; setDangGui(true); setLoi(null);
    try {
      const r = await call(api.POST("/customer-account-deletions/acknowledgements", { body: { customer_account_ids: dong.map((d) => d.customer_account_id) } }));
      if (!r.ok) { setLoi(loiTaiKhoan(r.failure, { owner_only: "Chỉ chủ quán ghi được đã biết." })); return; }
      await qc.invalidateQueries({ queryKey: KHOA });
      if (qc.getQueryState(KHOA)?.status === "error") setLoi("Đã ghi nhưng chưa đọc lại được danh sách. Danh sách sẽ đọc lại khi bạn quay lại trang.");
    } finally { khoa.current = false; setDangGui(false); }
  }

  return <Dialog open={mo} onOpenChange={(v) => { if (!v) setDongLuc(ds.dataUpdatedAt); }}>
    {/* Bỏ nút X mặc định (28 px, dưới vùng chạm 44 px — ADR-152); Esc và chạm ra ngoài vẫn đóng. */}
    <DialogContent showCloseButton={false}>
      <DialogHeader>
        <DialogTitle>Khách đã xoá tài khoản</DialogTitle>
        <DialogDescription>Số và Gmail cũ chỉ để bạn đối chiếu với đơn đã có. Bấm Đã biết để không báo lại.</DialogDescription>
      </DialogHeader>
      <ul className="max-h-[50dvh] space-y-2 overflow-y-auto">
        {dong.map((d) => <li key={d.customer_account_id} className="rounded-lg border border-border p-3">
          <p className="font-semibold">{d.display_name}</p>
          <p className="text-sm">{d.deleted_phone ?? "Không có số"} · {d.deleted_email ?? "Không có Gmail"}</p>
          <p className="text-sm text-muted-foreground">Xoá lúc {gioXoa(d.deleted_at)}</p>
        </li>)}
      </ul>
      {loi && <p role="alert" className="text-sm text-destructive">{loi}</p>}
      <DialogFooter>
        <Button type="button" className="min-h-11" disabled={dangGui} onClick={() => void daBiet()}>{dangGui ? "Đang ghi…" : "Đã biết"}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}
