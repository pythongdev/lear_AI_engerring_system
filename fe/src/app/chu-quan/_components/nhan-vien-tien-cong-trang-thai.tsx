"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { ApiFailure } from "@/lib/api/client";
import { loiNhanVien } from "./du-lieu-nhan-vien";

// Các hook đọc của NV-12 đều ném ApiFailure qua call(); useViec giữ kiểu Error mặc định của Query.
// docLai=false khi khối có một nút đọc lại chung cho nhiều nguồn (Tiền công, NV-14).
export function TrangThaiDocNhanVien({ query, docLai = true }: { docLai?: boolean; query: {
  isPending: boolean; isError: boolean; isFetching: boolean; fetchStatus: string;
  data: unknown; error: unknown; dataUpdatedAt: number; refetch: () => unknown;
} }) {
  return <>
    {query.isPending && <p role="status">{query.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc…"}</p>}
    {!query.isPending && query.isFetching && <p role="status" className="text-sm text-muted-foreground">Đang cập nhật…</p>}
    {query.isError && <Alert role="alert"><AlertDescription>
      <p>Chưa đọc được</p>
      {!!query.error && <p>{loiNhanVien(query.error as ApiFailure, true)}</p>}
      {query.data !== undefined && <p>Đang giữ bản đọc trước, lúc {new Date(query.dataUpdatedAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}.</p>}
    </AlertDescription></Alert>}
    {docLai && <Button variant="outline" disabled={query.isFetching} onClick={() => { void query.refetch(); }}>Đọc lại</Button>}
  </>;
}
