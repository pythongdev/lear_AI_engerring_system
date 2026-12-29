"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { NganDay } from "@/components/shared/ngan-day";
import { useApi } from "@/lib/api/provider";
import { call } from "@/lib/api/client";
import { loiDuyetDon } from "./du-lieu-van-hanh";

// VDB-08: duyệt và từ chối một lượt, dùng chung cho thẻ bàn (lượt của bàn) và *Việc tiếp theo* (đơn web). Một lần bấm một lời gọi; từ chối
// luôn hỏi lại; mất phản hồi không gửi lại ngầm; ghi xong chỉ đọc lại (ADR-102).
type Hoi = { id: number; ten: string; /** Chạy khi ngăn đóng, dù giữ hay từ chối. */ sau?: () => void };
export function useTraLoiDon(bao: (cau: string) => void) {
  const api = useApi();
  const qc = useQueryClient();
  const chot = useRef(false);
  const [dangGhi, setDangGhi] = useState(false);
  const [hoi, setHoi] = useState<Hoi | null>(null);
  const dong = () => { hoi?.sau?.(); setHoi(null); };
  async function gui(loai: "duyet" | "tu-choi", id: number, ten: string) {
    if (chot.current) return;
    chot.current = true; setDangGhi(true); bao("");
    try {
      const params = { params: { path: { sales_order_id: id } } };
      const r = loai === "duyet" ? await call(api.POST("/orders/{sales_order_id}/approval", params)) : await call(api.POST("/orders/{sales_order_id}/rejection", params));
      bao(r.ok ? `Đã ${loai === "duyet" ? "duyệt" : "từ chối"} ${ten}.` : loiDuyetDon(r.failure));
      if (loai === "tu-choi") dong();
      await qc.invalidateQueries();
    } finally { chot.current = false; setDangGhi(false); }
  }
  const ngan = <NganDay open={hoi !== null} onOpenChange={(open) => { if (!open && !dangGhi) dong(); }} className="trang-van-hanh"
    tieuDe={`Từ chối ${hoi?.ten ?? ""}`} moTa="Đơn chưa xác nhận sẽ bị huỷ. Bạn có muốn tiếp tục?" nhanChan="Từ chối đơn"
    chan={<><Button variant="outline" disabled={dangGhi} onClick={dong}>Giữ đơn</Button>
      <Button className="vh-danger" disabled={dangGhi} aria-busy={dangGhi} onClick={() => void gui("tu-choi", hoi!.id, hoi!.ten)}>Xác nhận từ chối</Button></>} />;
  return { dangGhi, dangHoi: hoi !== null, duyet: (id: number, ten: string) => void gui("duyet", id, ten), tuChoi: setHoi, ngan };
}
