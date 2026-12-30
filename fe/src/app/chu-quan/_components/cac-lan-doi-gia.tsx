"use client";
// "Các lần đổi trước" ở cuối ngăn đổi giá (SMN-16, ADR-190 điểm 10), chung cho giá gốc, phụ thu và giá combo. Đọc từ vết, màn chỉ bày.
import { useInfiniteQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { ngayCuaMoc } from "./du-lieu-hom-nay";
import { tienGia } from "./du-lieu-menu-gia";
import { gioPhut, ngayDu } from "./khoi-ngay";

/** Khoá nằm dưới "menu" nên lần ghi giá nào cũng làm nó đọc lại. */
export function CacLanDoiGia({ loai, id }: { loai: components["schemas"]["PriceChangeKind"]; id: number }) {
  const api = useApi();
  const q = useInfiniteQuery({ queryKey: ["menu", "lan-doi-gia", loai, id], retry: false, initialPageParam: undefined as number | undefined,
    queryFn: async ({ pageParam }) => {
      const r = await call(api.GET("/price-changes", { params: { query: { kind: loai, target_id: id, before_id: pageParam } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    }, getNextPageParam: (t) => t.next_before_id ?? undefined });
  const ds = q.data?.pages.flatMap((t) => t.changes);
  return <section aria-label="Các lần đổi trước" className="space-y-3 border-t pt-4"><h3 className="text-xl font-semibold">Các lần đổi trước</h3>
    {!ds ? q.isError ? <div role="alert" className="space-y-2"><p>Chưa đọc được các lần đổi trước.</p><Button variant="outline" className="min-h-11" onClick={() => void q.refetch()}>Đọc lại</Button></div>
      : <p role="status">Đang đọc các lần đổi trước…</p>
      : ds.length === 0 ? <p className="text-muted-foreground">Chưa đổi giá lần nào.</p>
      : <ul className="divide-y">{ds.map((d) => <li key={d.price_change_id} className="py-3 first:pt-0">
        <p className="font-medium tabular-nums">{tienGia(d.from_vnd)} thành {tienGia(d.to_vnd)}</p>
        <p className="[overflow-wrap:anywhere]">{d.reason}</p>
        <p className="text-sm text-muted-foreground">{ngayDu(ngayCuaMoc(d.changed_at))}, {gioPhut(d.changed_at)}, {d.person_name}</p></li>)}</ul>}
    {ds && q.isError && <p role="alert">Chưa đọc được thêm. Phần trên là bản đọc trước.</p>}
    {ds && q.hasNextPage && <Button variant="outline" className="min-h-11 w-full" disabled={q.isFetching} onClick={() => void q.fetchNextPage()}>{q.isFetchingNextPage ? "Đang đọc…" : "Xem thêm"}</Button>}
  </section>;
}
