"use client";

import { Button } from "@/components/ui/button";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { useApi } from "@/lib/api/provider";
import { call, type ApiFailure } from "@/lib/api/client";
import { loiThuTien, type BangSanXuat, type HangChoChuQuan } from "./du-lieu-van-hanh";
import { KhungThuTien, cauNoGiam, cauPhanTien } from "./khung-thu-tien";

// VDB-05: đoạn cuối của đơn không bàn — đưa món, rời quán, trao hay giao xong kèm thu tiền, huỷ. Bốn cửa backend có sẵn; mọi số tiền
// (`remaining_due_vnd`, hai phần trả trước) và số việc còn lại là của GET /counter/queue, màn không cộng.
export type DonLam = HangChoChuQuan["active_orders"][number];
export type BuocDon = { viec: "dua" | "roi" | "trao" | "giao"; nhan: string; /** Vì sao chưa bấm được. */ vi: string | null };

/** Đơn chưa xuống bếp (tạm gác) chưa có bước nào ở đây. */
export function buocCuaDon(d: DonLam): BuocDon | null {
  const bep = d.pending_jobs > 0 ? `Bếp còn ${d.pending_jobs} việc chưa xong` : null;
  if (d.status === "delivering") return { viec: "giao", nhan: "Giao xong, thu tiền", vi: null };
  if (d.status !== "in_progress") return null;
  if (d.handover_code === "door_delivery") return { viec: "roi", nhan: "Rời quán", vi: bep };
  if (!bep && d.unserved_jobs > 0) return { viec: "dua", nhan: "Đã đưa đủ món", vi: null };
  return { viec: "trao", nhan: "Trao và thu tiền", vi: bep };
}
/** Phần bếp đã làm mà chưa đưa của một đơn, đúng hàng trạm của bảng sản xuất để gửi `POST /served-marks`. */
export const phanDaLam = (id: number, sx: BangSanXuat) => sx.rows.flatMap((h) => {
  const quantity = h.parts.filter((x) => x.sales_order_id === id).reduce((n, x) => n + x.made, 0);
  return quantity > 0 ? [{ station_code: h.station_code, menu_component_id: h.menu_component_id, filling_option_ids: h.filling_option_ids, quantity }] : [];
});

export function loiTraoDon(f: ApiFailure) {
  if (f.kind === "no_response") return "Chưa rõ máy chủ đã ghi hay chưa. Hãy đọc lại: đơn không còn ở đây nghĩa là đã ghi xong.";
  if (f.kind === "rejected") switch (f.code) {
    case "not_on_counter_duty": return "Bạn chưa đứng quầy. Hãy nhận ca quầy rồi làm lại.";
    case "order_transition_not_allowed": return "Đơn đã đổi trạng thái, có thể người khác vừa thu xong. Hãy xem lại đơn.";
    case "sales_order_not_found": return "Không còn đơn này. Hãy đọc lại hàng chờ.";
    case "order_jobs_not_served": return "Đơn còn món chưa đưa cho khách. Hãy đưa đủ món rồi thu tiền.";
    case "delivery_jobs_not_made": return "Bếp chưa làm xong đơn này nên chưa rời quán được.";
    case "served_quantity_exceeds_made": return "Bếp vừa đổi số đã làm. Hãy xem lại rồi bấm lại.";
    case "order_handover_mismatch": return "Cách trao của đơn không đúng với nút này. Hãy đọc lại.";
    case "debt_note_required": return "Cho nợ thì phải ghi chú khoản nợ.";
    case "prepayment_balance_exceeded": return "Tiền khách trả trước vừa đổi. Hãy đóng ngăn này, đọc lại rồi thu.";
  }
  return loiThuTien(f);
}

export function NganTraoDon({ don, laChu, dong, xong }: { don: DonLam; laChu: boolean; dong: () => void; xong: (cau: string) => void }) {
  const api = useApi();
  const giao = don.status === "delivering", id = don.sales_order_id;
  const daTra = [don.prepaid_cash_vnd > 0 && `${tien(don.prepaid_cash_vnd)} tiền mặt`, don.prepaid_transfer_vnd > 0 && `${tien(don.prepaid_transfer_vnd)} chuyển khoản`].filter(Boolean).join(" và ");
  return <KhungThuTien tieuDe={`Đơn ${id} · ${giao ? "giao xong" : "trao và thu tiền"}`} phaiThu={don.remaining_due_vnd} laChu={laChu} ghiChuNo dong={dong}
    nutGui={don.remaining_due_vnd > 0 ? "Xác nhận đã thu" : giao ? "Xác nhận giao xong" : "Xác nhận đã trao"} gui={async (p) => {
      const goi = { params: { path: { sales_order_id: id } }, body: { ...p, prepaid_cash_vnd: don.prepaid_cash_vnd, prepaid_transfer_vnd: don.prepaid_transfer_vnd } };
      const r = await call(giao ? api.POST("/orders/{sales_order_id}/delivered", goi) : api.POST("/orders/{sales_order_id}/handover", goi));
      if (!r.ok) return loiTraoDon(r.failure);
      xong(`${giao ? "Đã giao xong" : "Đã trao"} đơn ${id}, hoá đơn ${tien(r.data.due_vnd)}${cauNoGiam(p) && `${daTra && `, trả trước ${daTra}`}, ${cauPhanTien(p)}`}.`);
      return null;
    }}>
    {daTra && <p>Tổng đơn {tien(don.total_vnd)}. Khách đã trả trước {daTra}{don.remaining_due_vnd > 0 ? ", chỉ thu phần còn lại." : ", không phải thu thêm."}</p>}
    {don.prepaid_surplus_vnd > 0 && <p><b>Khách trả dư {tien(don.prepaid_surplus_vnd)}</b>, phần ấy không vào hoá đơn, quán còn phải trả lại khách.</p>}
  </KhungThuTien>;
}

export function NganHuyDon({ don, dangGhi, loi, dong, huy }: { don: DonLam; dangGhi: boolean; loi: string; dong: () => void; huy: () => void }) {
  const daTra = don.prepaid_cash_vnd > 0 || don.prepaid_transfer_vnd > 0;
  return <NganDay open onOpenChange={(open) => { if (!open && !dangGhi) dong(); }} className="trang-van-hanh" tieuDe={`Huỷ đơn ${don.sales_order_id}?`} nhanChan="Huỷ đơn"
    chan={<><Button variant="outline" disabled={dangGhi} onClick={dong}>Giữ đơn</Button>
      <Button variant="destructive" disabled={dangGhi} aria-busy={dangGhi} onClick={huy}>Huỷ đơn này</Button></>}>
    <p>{don.made_items.length > 0 ? `Bếp đã làm ${don.made_items.map((m) => `${m.quantity} ${m.component_name.toLowerCase()}`).join(", ")}. Huỷ thì phần ấy không thu được tiền.` : "Bếp chưa làm món nào của đơn này."}</p>
    {daTra && <p><b>Khách đã trả trước</b>, huỷ xong quán còn phải trả lại tiền cho khách.</p>}
    {don.channel_code !== "phone_preorder" && <p>Huỷ xong, đơn hiện ở Cần gọi lại để quán báo cho khách.</p>}
    {loi && <p role="alert">{loi}</p>}
  </NganDay>;
}
