"use client";

import { useRef, useState } from "react";
import { loiCombo } from "@/components/shared/bo-soan-mon";
import { useQuery } from "@tanstack/react-query";
import { call, type ApiFailure, type ApiResult } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";

export function useMenuSoan() {
  const api = useApi();
  return useQuery({ queryKey: ["menu"], queryFn: async () => {
    const r = await call(api.GET("/menu"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
/** Gửi một phiếu đúng một lần (P4-07; tách khỏi `soan-don.tsx` ở VDB-11 để ngăn *Gọi hộ* dùng chung). Mất phản hồi thì giữ nguyên thân và dấu,
 *  `choGuiLai` bật, lần `gui` sau gửi lại đúng phiếu ấy nên không ra hai đơn; bị từ chối thì bỏ phiếu để người bấm sửa. `xong` trả câu cần báo nếu đã ghi mà còn việc chưa ổn. */
export function useGuiMotLan<P, R>(goi: (p: P) => Promise<ApiResult<R>>, cauLoi: (f: ApiFailure) => string, xong: (p: P, data: R) => Promise<string | void>) {
  const chot = useRef(false), phieu = useRef<P | null>(null);
  const [dangGui, setDangGui] = useState(false);
  const [choGuiLai, setChoGuiLai] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  async function gui(lap: () => P) {
    if (chot.current) return;
    chot.current = true; setDangGui(true); setLoi(null);
    try {
      const p = phieu.current ??= lap();
      const r = await goi(p);
      const chuaRo = !r.ok && r.failure.kind !== "rejected";
      setChoGuiLai(chuaRo);
      if (!chuaRo) phieu.current = null;
      setLoi(r.ok ? await xong(p, r.data) ?? null : cauLoi(r.failure));
    } finally { chot.current = false; setDangGui(false); }
  }
  return { gui, dangGui, choGuiLai, loi };
}
export function loiSoanDon(f: ApiFailure) {
  if (f.kind === "no_response") return "Chưa xác nhận được kết quả… Bấm Gửi lại để kiểm tra cùng lượt gửi.";
  if (f.kind === "unexpected") return "Phản hồi không đúng hợp đồng. Chưa xác nhận được kết quả…";
  const combo = loiCombo(f.code);
  if (combo) return combo;
  switch (f.code) {
    case "dining_table_needs_cleaning": return "Bàn đang chờ dọn. Phiếu vẫn được giữ lại.";
    case "menu_item_discontinued": return "Món đã ngừng bán. Hãy kiểm tra lại phiếu.";
    case "not_on_counter_duty": return "Bạn phải đứng quầy để gửi phiếu.";
    case "outside_selling_hours": return "Giờ cần hàng nằm ngoài giờ bán. Hãy kiểm tra lại.";
    default: return "Chưa gửi được phiếu. Mã: " + f.code;
  }
}
