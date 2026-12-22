"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useGhiNhan } from "./du-lieu-dao-tao";
import { useCongNhanVien, useHoSoNhanVien, useTaiKhoan } from "./du-lieu-nhan-vien";
import { DanhSachNhanVien, HoSoNhanVien, TongQuanNhanVien } from "./nhan-vien-danh-sach";
import { leChu, voTrang } from "./khung-trang";
import { canDaoTao, lienKetCham, ngayVietNam, vungCham } from "./nhan-vien-hien-thi";
import { TaiKhoanNhanVien } from "./nhan-vien-tai-khoan";

function NoiDungNhanVien() {
  const router = useRouter();
  const thamSo = useSearchParams();
  const homNay = ngayVietNam(new Date());
  const hoSo = useHoSoNhanVien();
  const cong = useCongNhanVien(homNay, homNay);
  const daoTao = useGhiNhan(undefined, false);
  const taiKhoan = useTaiKhoan();
  const canHoc = canDaoTao(daoTao.data?.training_records ?? []);
  const oCong = cong.data?.attendance_days.filter((o) => o.cancelled_at === null);
  const ma = thamSo.get("nguoi");
  const id = ma && /^[1-9]\d*$/.test(ma) && Number.isSafeInteger(Number(ma)) ? Number(ma) : undefined;
  const nguoi = hoSo.data?.staff_profiles.find((p) => p.person_id === id);
  const duongHoSo = (personId?: number) => {
    const query = new URLSearchParams(thamSo.toString());
    if (personId === undefined) query.delete("nguoi"); else query.set("nguoi", String(personId));
    return `/chu-quan/nhan-vien${query.size ? `?${query}` : ""}`;
  };
  const duLieu = { hoSo, cong, daoTao, taiKhoan, canHoc, oCong, homNay };
  const choDuyet = taiKhoan.isError ? 0 : taiKhoan.data?.accounts.filter((t) => t.status === "cho_duyet").length ?? 0;
  return <div className={`${voTrang} max-w-7xl space-y-6 ${vungCham}`}>
    <h1 className={`text-2xl font-semibold ${leChu}`}>Nhân viên</h1>
    {/* ADR-152 điểm 1: việc chờ đứng trước khối số; chỉ hiện khi có việc. */}
    {choDuyet > 0 && <section aria-label="Việc cần xử lý" className={`flex flex-wrap items-center gap-x-3 ${leChu}`}>
      <p className="font-medium">{choDuyet} tài khoản chờ duyệt.</p>
      <a href="#tai-khoan" className={`${lienKetCham} text-primary underline underline-offset-4`}>Xem tài khoản chờ duyệt</a>
    </section>}
    <TongQuanNhanVien {...duLieu} />
    <DanhSachNhanVien {...duLieu} chon={id} duongHoSo={duongHoSo} mo={(url) => router.replace(url)} />
    {nguoi && <HoSoNhanVien nguoi={nguoi} taiKhoan={taiKhoan} homNay={homNay} dong={() => router.replace(duongHoSo())} />}
    {ma !== null && hoSo.isSuccess && !nguoi && <p className={leChu}>Không tìm thấy người này trong danh sách.</p>}
    <TaiKhoanNhanVien query={taiKhoan} />
  </div>;
}

export function TrangNhanVien() {
  return <Suspense fallback={<p role="status">Đang đọc nhân viên…</p>}><NoiDungNhanVien /></Suspense>;
}
