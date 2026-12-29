"use client";
// Cách viết số, tiền, tên kênh và vài mảnh bày số dùng chung cho Quản lý hôm nay và Tổng kết. Các phần của kỳ từng ở đây (TQ-10, HNG-09) nay ở trang Tổng
// kết (TKY-16). Mọi số là số backend trả (ADR-086, ADR-149); ở đây chỉ định dạng.

import type { ReactNode } from "react";

import type { components } from "@/lib/api/schema";

import type { TongKetKyData } from "./du-lieu-tong-ket-ky";

type MaKenh = components["schemas"]["ChannelRevenue"]["group_code"];

/** Neo của khối *Nguyên liệu* một ngày (sau-khoi.tsx): đích của R3 và của trang Tổng kết. */
export const KHOI_NGUYEN_LIEU = "nl";

const so = new Intl.NumberFormat("vi-VN");
/** Số đếm có dấu chấm hàng nghìn. */
export function dinhDangSo(n: number) { return so.format(n); }
export function dinhDangTien(vnd: number) { return `${so.format(vnd)} đ`; }
export function ngayBanKy(ngay: string) { return ngay.split("-").reverse().join("/"); }
// T-407: mỗi ngày bán trong kỳ dẫn sang sổ một ngày; ngày đi nguyên chuỗi backend trả.
export function duongSoNgay(ngay: string) { return `/chu-quan/tong-ket?ngay=${ngay}`; }

export const tenKenh: Record<MaKenh, string> = {
  table_session: "Tại bàn (quét QR và nhân viên đặt hộ)",
  delivery: "Web giao hàng",
  pickup: "Web đến lấy",
  phone_preorder: "Đặt trước qua điện thoại",
};

/** Chuỗi thập phân backend ("2.5") chỉ đổi dấu chấm sang dấu phẩy, không đổi thành số. */
export function soThapPhan(chuoi: string) { return chuoi.replace(".", ","); }

export function BaSo({ ten, so: giaTri, phu }: { ten: string; so: ReactNode; phu?: ReactNode }) {
  return <li className="flex min-w-0 flex-col p-3"><span className="text-sm text-muted-foreground">{ten}</span>
    <strong className="text-base font-bold tabular-nums [overflow-wrap:anywhere]">{giaTri}</strong>
    {phu && <span className="text-sm text-muted-foreground">{phu}</span>}</li>;
}

/** Suất hay món lẻ theo cờ backend trả; thứ tự trong mỗi nhóm giữ của backend, nhóm rỗng thì bỏ. */
export function nhomBan({ items, combos }: TongKetKyData["current"]["best_sellers"]) {
  const mon = (suat: boolean) => items.filter((m) => m.is_portion === suat).map((m) => ({ ma: m.menu_item_id, ten: m.name, so: m.quantity }));
  return [
    { ten: "Suất", ds: mon(true) }, { ten: "Món lẻ", ds: mon(false) },
    { ten: "Combo", ds: combos.map((m) => ({ ma: m.menu_combo_id, ten: m.name, so: m.quantity })) },
  ].filter((n) => n.ds.length > 0);
}
