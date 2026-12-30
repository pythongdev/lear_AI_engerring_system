"use client";

import { useId, type ReactNode } from "react";
import { ChevronRight, TriangleAlert } from "lucide-react";
import type { useViec } from "./du-lieu-giao-viec";
import type { useHoSoNhanVien, useTaiKhoan } from "./du-lieu-nhan-vien";
import type { useTienDo } from "./du-lieu-tien-do";
import { theSatMep } from "./khung-trang";
import { demQuaHan } from "./nhan-vien-viec";

// NV2-08 (ADR-172 điểm 5, ADR-152 điểm 1): việc đang chờ chủ quán đứng trước danh sách, chạm là mở đúng ngăn; không có việc thì
// không hiện. Tính trên bản đọc đang giữ: đọc lại lỗi không làm việc biến mất, còn lỗi thì Alert đầu trang nói.
export function ViecCanXuLy({ hoSo, taiKhoan, viec, tienDo, moTaiKhoan, moViec, moHoSo }: {
  hoSo: ReturnType<typeof useHoSoNhanVien>; taiKhoan: ReturnType<typeof useTaiKhoan>; viec: ReturnType<typeof useViec>; tienDo: ReturnType<typeof useTienDo>;
  moTaiKhoan: () => void; moViec: (personId: number) => void; moHoSo: (personId: number) => void;
}) {
  const id = useId();
  const choDuyet = taiKhoan.data?.accounts.filter((t) => t.status === "cho_duyet").length ?? 0;
  const quaHan = demQuaHan(viec.data?.assigned_tasks ?? [], new Date());
  const nguoi = hoSo.data?.staff_profiles.filter((p) => quaHan.has(p.person_id)) ?? [];
  // DTN-07: chưa có vai và cũng chưa được chọn phần học nào thì máy chưa biết phải dạy gì.
  const chuaViTri = hoSo.data?.staff_profiles.filter((p) => tienDo.data?.people.some((x) => x.person_id === p.person_id && !x.role && x.sections.every((s) => s.section === "chung"))) ?? [];
  if (choDuyet === 0 && nguoi.length === 0 && chuaViTri.length === 0) return null;
  const dong = (khoa: string, viecGi: ReactNode, phu: string, mo: () => void) => <li key={khoa}>
    <button type="button" aria-haspopup="dialog" onClick={mo}
      className="flex min-h-13 w-full items-center gap-3 px-3 py-1 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
      <span className="min-w-0 flex-1 break-words"><span data-viec className="block font-medium">{viecGi}</span>{" "}<span className="block text-sm">{phu}</span></span>
      <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
    </button></li>;
  return <section aria-labelledby={id} data-component="ViecCanXuLy"
    className={`overflow-hidden rounded-lg border border-brand-soft-foreground/30 bg-brand-soft text-brand-soft-foreground ${theSatMep} max-sm:border-x-0`}>
    <h2 id={id} className="flex items-center gap-2 px-3 pt-3 pb-1 text-base font-semibold"><TriangleAlert aria-hidden="true" className="size-4 shrink-0" />Cần xử lý</h2>
    <ul className="divide-y divide-brand-soft-foreground/20">
      {choDuyet > 0 && dong("tai-khoan", `${choDuyet} tài khoản chờ duyệt`, "Duyệt và chọn vai, hoặc từ chối", moTaiKhoan)}
      {nguoi.map((p) => dong(String(p.person_id), `${p.display_name} · ${quaHan.get(p.person_id)} việc quá hạn`, "Mở việc được giao", () => moViec(p.person_id)))}
      {chuaViTri.map((p) => dong(`vi-tri-${p.person_id}`, `Chọn vị trí cho ${p.display_name}`, "Chưa có vị trí nên chưa biết phải dạy gì", () => moHoSo(p.person_id)))}
    </ul>
  </section>;
}
