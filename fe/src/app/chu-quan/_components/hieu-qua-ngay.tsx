"use client";
// TQ3-15 (ADR-175 điểm 6): câu của bảy đề xuất N1–N7 trong ngày, và ba số hiệu quả của ngày. Ba số và mọi đề xuất là của backend; màn chỉ ghép câu từ
// `rule_code` và `params`, không giữ ngưỡng. Mỗi đề xuất nằm ở khối của nó (HNG-08): N1 *Chuẩn bị ngày mai*, N2 *Người và việc*, N3 *Đóng ngày*, N4–N7 *Bán hàng*.

import { useQuery } from "@tanstack/react-query";
import { type ReactNode } from "react";

import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import { tenThu, type ViecNgay } from "./du-lieu-hom-nay";
import type { useTongKetKy } from "./du-lieu-tong-ket-ky";
import { khoaDeXuatNgay } from "./du-lieu-tong-quan";
import { BaSo, dinhDangSo, dinhDangTien, soThapPhan } from "./khoi-doanh-thu-ky";
import { KhoiNgay, TheKhoi } from "./khoi-ngay";
import { soBan, tenBanHien } from "./nhan-ban";

type DeXuatNgay = components["schemas"]["OwnerDayProposals"];
type DeXuat = DeXuatNgay["proposals"][number];

/** `bat`: dải năm số chờ có ngày bán, để mọi khối dùng câu đề xuất chung một lượt đọc (HNG-02). */
export function useDeXuatNgay(bat = true) {
  const api = useApi();
  return useQuery<DeXuatNgay, ApiFailure>({
    queryKey: khoaDeXuatNgay, enabled: bat,
    queryFn: async () => {
      const r = await call(api.GET("/owner-day-proposals"));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

const ngayThang = (ngay: string) => ngay.split("-").slice(1).reverse().join("/");
/** Việc nên làm, và con số căn cứ của nó. */
export function cauDeXuatNgay({ rule_code, params: p }: DeXuat, sale_date: string): { chinh: string; phu: string } {
  const don = dinhDangSo(p.order_count ?? 0);
  const thuong = p.usual_orders === null ? "" : `, thường ${soThapPhan(p.usual_orders)}`;
  switch (rule_code) {
    case "N7": return { chinh: `Làm món cho ${p.tables.map((b) => tenBanHien(b.table_labels.map(soBan).join(" + "))).join(", ")} trước`,
      phu: `Đợi ${p.tables.map((b) => b.waiting_minutes).join(", ")} phút, còn thiếu món` };
    case "N4": return { chinh: `Cho một người đi giao từ ${p.quiet_from}`, phu: `${don} đơn giao đang chờ, ${tenThu(sale_date)} thường vắng từ lúc ấy` };
    case "N6": return { chinh: "Hôm nay vắng hơn hẳn thường ngày", phu: `${don} đơn đầu buổi${thuong}` };
    case "N5": return { chinh: "Hôm nay bán ít hơn hẳn thường ngày", phu: `${don} đơn cả ngày${thuong}` };
    case "N2": return { chinh: "Gọi thêm người hôm nay", phu: `POS khai ${p.worker_count} người, cần ${p.minimum_workers}` };
    case "N1": return { chinh: `Xếp người thay ${p.people.map((n) => n.display_name).join(", ")} ngày mai`, phu: "Đã báo nghỉ ngày mai" };
    case "N3": return { chinh: `Đối soát ${p.dates.length} ngày cũ`, phu: `${p.dates.length <= 4 ? p.dates.map(ngayThang).join(", ") : `${p.dates.slice(0, 3).map(ngayThang).join(", ")} và ${p.dates.length - 3} ngày khác`} chưa đối soát` };
  }
}

/** Ba số của ngày; `children` là thẻ từng người. */
export function HieuQuaNgay({ ky, viec, children }: { ky: ReturnType<typeof useTongKetKy>; viec: { ds: ViecNgay[] | undefined; loi: boolean }; children: ReactNode }) {
  const nay = ky.data?.current;
  const chuaCo = (loi: boolean) => loi ? "Chưa đọc được" : "Đang đọc…";
  const so = (v: string | null | undefined) => v === undefined ? chuaCo(ky.isError) : v ?? "Chưa tính được";
  const tien = so(nay && (nay.revenue_per_work_day_vnd === null ? null : dinhDangTien(nay.revenue_per_work_day_vnd)));
  const don = so(nay && (nay.orders_per_person === null ? null : soThapPhan(nay.orders_per_person)));
  return <KhoiNgay id="ng-hq" ma="HieuQuaNgay" ten="Kết quả từng người"
    tom={!nay ? `${chuaCo(ky.isError)} số của ngày`.replace("… số", " số") : nay.revenue_per_work_day_vnd === null ? "Có số khi có người đi làm và có đơn" : `${tien} và ${don} đơn mỗi người`}>
    <div className="space-y-3">
      <TheKhoi>
        <ul aria-label="Hiệu quả của ngày" className="grid grid-cols-3 divide-x">
          <BaSo ten="Tiền mỗi người" so={tien} />
          <BaSo ten="Đơn mỗi người" so={don} />
          <BaSo ten="Việc giao xong" so={!viec.ds ? chuaCo(viec.loi) : viec.ds.length === 0 ? "Không có việc" : `${viec.ds.filter((v) => v.done).length}/${viec.ds.length}`} />
        </ul>
      </TheKhoi>
      {children}
    </div>
  </KhoiNgay>;
}
