"use client";

import { useId } from "react";
import { Button } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";
import { lienKetCham, ngayHien, ngayVietNam } from "./nhan-vien-hien-thi";
import { useKhoanNhanVien, useNgayCongTrongKy, useSoTienCongTrongKy } from "./nhan-vien-tien-cong-du-lieu";
import { TrangThaiDocNhanVien } from "./nhan-vien-tien-cong-trang-thai";

type SoTienCong = components["schemas"]["WageBook"];
type DongTienCong = components["schemas"]["WageEntry"];

// NV-16 (shop-facts §8.12 điểm 5, ADR-166): máy không tính tiền công. Khối chỉ bày nhịp trả và nguyên từng dòng sống chủ quán
// đã điền trong kỳ; lọc theo người là lọc, không cộng dòng thành tổng (cửa không có trường tổng).
const nhipHien = (nhip: SoTienCong["people"][number]["pay_rhythm"]) => nhip === null ? "chưa đặt"
  : nhip === "theo_ngay" ? "theo ngày" : "theo tháng (thứ Bảy điền số của tuần)";
const kyHien = (d: DongTienCong) => d.period_kind === "ngay" ? `Ngày ${ngayHien(d.period_date)}` : `Tuần kết thúc thứ Bảy ${ngayHien(d.period_date)}`;

function SoTienCongNguoi({ so, nguoi }: { so: SoTienCong; nguoi: number }) {
  const ban = so.people.find((p) => p.person_id === nguoi);
  const dong = so.entries.filter((d) => d.worker_person_id === nguoi);
  return <>
    <p>{ban ? `Nhịp trả: ${nhipHien(ban.pay_rhythm)}` : "Người này chưa có trong sổ tiền công."}</p>
    {dong.length === 0 ? <p>Chưa có dòng tiền công nào trong kỳ.</p> : <ul className="space-y-2">
      {dong.map((d) => <li key={d.wage_entry_id}>{kyHien(d)} · <span className="tabular-nums">{d.amount_vnd.toLocaleString("vi-VN")} đ</span></li>)}
    </ul>}
  </>;
}

export function TienCong({ nguoi }: { nguoi: number }) {
  const id = useId();
  const to = ngayVietNam(new Date());
  const from = `${to.slice(0, 7)}-01`;
  const cong = useNgayCongTrongKy(from, to, nguoi);
  const khoan = useKhoanNhanVien(from, to, nguoi);
  const so = useSoTienCongTrongKy(from, to);
  const soNgay = cong.data?.attendance_days.filter((o) => o.worker_person_id === nguoi && o.cancelled_at === null).length;
  return <section aria-labelledby={id} className="space-y-3 border-t pt-6">
    <h3 id={id} className="text-base font-semibold">Tiền công</h3>
    <p className="text-sm text-muted-foreground">Kỳ {ngayHien(from).slice(0, 5)}–{ngayHien(to)} · Chỉ chủ quán xem.</p>
    <section aria-label="Ngày công" className="space-y-2">
      <h4 className="font-medium">Ngày công</h4>
      <TrangThaiDocNhanVien query={cong} docLai={false} />
      {soNgay !== undefined && <p>{soNgay} ngày</p>}
    </section>
    <section aria-label="Sổ tiền công" className="space-y-2">
      <h4 className="font-medium">Sổ tiền công</h4>
      <TrangThaiDocNhanVien query={so} docLai={false} />
      {so.data && <SoTienCongNguoi so={so.data} nguoi={nguoi} />}
      <p className="text-sm text-muted-foreground">Máy không tính tiền công; chủ quán tự điền từng ngày hoặc từng tuần theo nhịp trả của người.</p>
      <a className={`${lienKetCham} text-primary underline underline-offset-4`} href="/chu-quan/hom-nay">Điền tiền công ở trang Hôm nay, khối Cuối buổi</a>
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
    <p className="text-sm text-muted-foreground">Tạm ứng do chủ quán duyệt; tạm ứng và thưởng lễ Tết lấy từ két bán hàng.</p>
    <Button variant="outline" disabled={cong.isFetching || khoan.isFetching || so.isFetching}
      onClick={() => { void cong.refetch(); void khoan.refetch(); void so.refetch(); }}>Đọc lại tiền công</Button>
  </section>;
}
