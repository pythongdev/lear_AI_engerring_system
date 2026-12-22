"use client";

import { useId } from "react";
import { Button } from "@/components/ui/button";
import { ngayHien, ngayVietNam } from "./nhan-vien-hien-thi";
import { useKhoanNhanVien, useNgayCongTrongKy } from "./nhan-vien-tien-cong-du-lieu";
import { TrangThaiDocNhanVien } from "./nhan-vien-tien-cong-trang-thai";

export function TienCong({ nguoi }: { nguoi: number }) {
  const id = useId();
  const to = ngayVietNam(new Date());
  const from = `${to.slice(0, 7)}-01`;
  const cong = useNgayCongTrongKy(from, to, nguoi);
  const khoan = useKhoanNhanVien(from, to, nguoi);
  const soNgay = cong.data?.attendance_days.filter((o) => o.worker_person_id === nguoi && o.cancelled_at === null).length;
  return <section aria-labelledby={id} className="space-y-3 border-t pt-6">
    <h3 id={id} className="text-base font-semibold">Tiền công</h3>
    <p className="text-sm text-muted-foreground">Kỳ {ngayHien(from).slice(0, 5)}–{ngayHien(to)} · Chỉ chủ quán xem.</p>
    <section aria-label="Ngày công" className="space-y-2">
      <h4 className="font-medium">Ngày công</h4>
      <TrangThaiDocNhanVien query={cong} docLai={false} />
      {soNgay !== undefined && <p>{soNgay} ngày</p>}
    </section>
    <section aria-label="Tạm ứng và thưởng lễ Tết" className="space-y-3">
      <TrangThaiDocNhanVien query={khoan} docLai={false} />
      {khoan.data && <div className="grid gap-4 sm:grid-cols-2">
        <section aria-label="Tạm ứng" className="space-y-2">
          <h4 className="font-medium">Tạm ứng</h4>
          {khoan.data.advances.length === 0 ? <p>Không có khoản nào trong kỳ.</p> : <ul className="space-y-2">
            {khoan.data.advances.map((k) => <li key={k.staff_advance_id}>{ngayHien(k.paid_date)} · <span className="tabular-nums">{k.amount_vnd.toLocaleString("vi-VN")} đ</span></li>)}
          </ul>}
        </section>
        <section aria-label="Thưởng lễ Tết" className="space-y-2">
          <h4 className="font-medium">Thưởng lễ Tết</h4>
          {khoan.data.holiday_bonuses.length === 0 ? <p>Không có khoản nào trong kỳ.</p> : <ul className="space-y-2">
            {khoan.data.holiday_bonuses.map((k) => <li key={k.holiday_bonus_id}>{ngayHien(k.paid_date)} · <span className="tabular-nums">{k.amount_vnd.toLocaleString("vi-VN")} đ</span></li>)}
          </ul>}
        </section>
      </div>}
    </section>
    <p>Đơn giá và tổng tiền công: chờ chủ quán chốt (C26).</p>
    <p className="text-sm text-muted-foreground">Tạm ứng do chủ quán duyệt; tạm ứng và thưởng lễ Tết lấy từ két bán hàng.</p>
    <Button variant="outline" disabled={cong.isFetching || khoan.isFetching}
      onClick={() => { void cong.refetch(); void khoan.refetch(); }}>Đọc lại tiền công</Button>
  </section>;
}
