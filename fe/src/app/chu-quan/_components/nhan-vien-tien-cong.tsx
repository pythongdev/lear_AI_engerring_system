"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";
import { lienKetCham, ngayHien, ngayVietNam } from "./nhan-vien-hien-thi";
import { useKhoanNhanVien, useNgayCongTrongKy, useSoTienCongTrongKy } from "./nhan-vien-tien-cong-du-lieu";
import { useMucGio } from "./du-lieu-cong-ngay";
import { MucGioCuaNguoi } from "./muc-gio";
import { SuaThuong, ThemThuong } from "./nhan-vien-thuong";
import { TrangThaiDocNhanVien } from "./nhan-vien-tien-cong-trang-thai";

type SoTienCong = components["schemas"]["WageBook"];
type DongTienCong = components["schemas"]["WageEntry"];

// NV-16 (shop-facts §8.12 điểm 5, ADR-166): chủ quán tự điền tiền công; máy chỉ gợi ý theo mức mỗi giờ (TQ3-22). Khối bày nhịp trả và nguyên từng dòng sống chủ quán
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

/** Ngày cuối của một tháng YYYY-MM theo lịch. */
const cuoiThang = (thang: string) => { const [y, m] = thang.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); };
const doiThang = (thang: string, buoc: number) => { const [y, m] = thang.split("-").map(Number); return new Date(Date.UTC(y, m - 1 + buoc, 1)).toISOString().slice(0, 7); };

export function TienCong({ nguoi, ten = "người này" }: { nguoi: number; ten?: string }) {
  const id = useId();
  const [baoThuong, setBaoThuong] = useState("");
  const [baoMuc, setBaoMuc] = useState("");
  const homNay = ngayVietNam(new Date());
  // Thưởng ghi hay sửa được cho ngày trả đã qua, nên phải xem được tháng cũ (T-563); mặc định là tháng này.
  const [thang, setThang] = useState(homNay.slice(0, 7));
  const thangNay = thang === homNay.slice(0, 7);
  const from = `${thang}-01`, to = thangNay ? homNay : cuoiThang(thang);
  const dongBao = useRef<HTMLParagraphElement>(null);
  const daGhiThuong = (chu: string, ngayTra: string) => { setBaoThuong(chu); setThang(ngayTra.slice(0, 7)); };
  // Đổi tháng thì nút mở ngăn bị gỡ trong lúc đọc, nên focus về câu báo thay vì rơi về body.
  useEffect(() => { if (document.activeElement === document.body) dongBao.current?.focus(); }, [thang, baoThuong]);
  const chuyen = (buoc: number) => { setBaoThuong(""); setThang(doiThang(thang, buoc)); };
  const cong = useNgayCongTrongKy(from, to, nguoi);
  const khoan = useKhoanNhanVien(from, to, nguoi);
  const so = useSoTienCongTrongKy(from, to);
  const muc = useMucGio();
  const soNgay = cong.data?.attendance_days.filter((o) => o.worker_person_id === nguoi && o.cancelled_at === null).length;
  return <section aria-labelledby={id} className="space-y-3">
    <h3 id={id} className="text-base font-semibold">Tiền công</h3>
    <div className="flex items-center justify-between gap-2">
      <Button variant="outline" size="icon" className="size-11" aria-label="Kỳ tháng trước" onClick={() => chuyen(-1)}><ChevronLeft aria-hidden="true" /></Button>
      <p className="font-medium">Tháng {thang.slice(5)}/{thang.slice(0, 4)}</p>
      <Button variant="outline" size="icon" className="size-11" aria-label="Kỳ tháng sau" disabled={thangNay} onClick={() => chuyen(1)}><ChevronRight aria-hidden="true" /></Button>
    </div>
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
      <p className="text-sm text-muted-foreground">Máy gợi ý từ giờ làm; chủ quán tự điền từng ngày hoặc từng tuần theo nhịp trả của người.</p>
      <a className={`${lienKetCham} text-primary underline underline-offset-4`} href="/chu-quan/hom-nay#ng-cong">Điền tiền công ở trang Hôm nay, khối Người và việc</a>
    </section>
    <section aria-label="Mức mỗi giờ" className="space-y-2">
      <h4 className="font-medium">Mức mỗi giờ</h4>
      {baoMuc && <p role="status">{baoMuc}</p>}
      <MucGioCuaNguoi nguoi={nguoi} ten={ten} homNay={homNay} bao={setBaoMuc} />
    </section>
    <section aria-label="Tạm ứng và thưởng lễ Tết" className="space-y-3">
      {/* Đứng ngoài khối đọc: đổi sang tháng chưa đọc được vẫn phải thấy khoản đã lưu. */}
      {baoThuong && <p ref={dongBao} tabIndex={-1} role="status">{baoThuong}</p>}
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
            {khoan.data.holiday_bonuses.map((k) => <li key={k.holiday_bonus_id} className="flex min-h-11 items-center justify-between gap-2">
              <span>{ngayHien(k.paid_date)} · <span className="tabular-nums">{k.amount_vnd.toLocaleString("vi-VN")} đ</span>{k.spread_days > 1 && ` · chia ${k.spread_days} ngày`}</span>
              <SuaThuong khoan={k} nguoi={nguoi} nhom={so.data?.people ?? []} bao={daGhiThuong} />
            </li>)}
          </ul>}
          <ThemThuong nguoi={nguoi} homNay={homNay} bao={daGhiThuong} />
        </section>
      </div>}
    </section>
    <p className="text-sm text-muted-foreground">Tạm ứng do chủ quán duyệt; tạm ứng và thưởng lễ Tết lấy từ két bán hàng.</p>
    <Button variant="outline" disabled={cong.isFetching || khoan.isFetching || so.isFetching || muc.isFetching}
      onClick={() => { void cong.refetch(); void khoan.refetch(); void so.refetch(); void muc.refetch(); }}>Đọc lại tiền công</Button>
  </section>;
}
