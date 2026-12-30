"use client";

import { Suspense, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useViec } from "./du-lieu-giao-viec";
import { useRouter, useSearchParams } from "next/navigation";
import { useGhiNhan } from "./du-lieu-dao-tao";
import { useKhoBai } from "./du-lieu-kho-bai";
import { useTienDo } from "./du-lieu-tien-do";
import { loiNhanVien, useCongNhanVien, useHoSoNhanVien, useTaiKhoan } from "./du-lieu-nhan-vien";
import { NguoiLamNhanVien } from "./nhan-vien-danh-sach";
import { HangNguoiHomNay } from "./nhan-vien-hang-nguoi";
import { ViecCanXuLy } from "./nhan-vien-can-xu-ly";
import { HoSoNhanVien, type Muc } from "./nhan-vien-ho-so";
import { leChu, voTrang } from "./khung-trang";
import { canDaoTao, ngayVietNam, vungCham } from "./nhan-vien-hien-thi";
import { TaiKhoanNhanVien } from "./nhan-vien-tai-khoan";

function NoiDungNhanVien() {
  const router = useRouter();
  const thamSo = useSearchParams();
  const homNay = ngayVietNam(new Date());
  const hoSo = useHoSoNhanVien();
  const cong = useCongNhanVien(homNay, homNay);
  const daoTao = useGhiNhan(undefined, false);
  const taiKhoan = useTaiKhoan();
  const viec = useViec();
  const tienDo = useTienDo(), kho = useKhoBai();
  const [moTaiKhoan, datMoTaiKhoan] = useState(false);
  const [mucDau, datMucDau] = useState<Muc | null>(null);
  // Ngăn đóng mà nút đã mở không còn (đã xử lý hết) thì focus về tiêu đề *Người làm*.
  const tieuDe = useRef<HTMLHeadingElement>(null);
  const veTieuDe = () => tieuDe.current;
  const moHoSo = (url: string, muc: Muc | null = null) => { datMucDau(muc); router.replace(url); };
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
  const duLieu = { hoSo, cong, daoTao, taiKhoan, viec, canHoc, oCong, homNay, tienDo, kho };
  // ADR-172 điểm 4: một nút đọc lại mọi nguồn trang chính; nguồn lỗi báo đúng tên, kèm mốc bản cũ.
  const nguon = [[hoSo, "danh sách nhân viên"], [cong, "ô công hôm nay"], [daoTao, "đào tạo"], [taiKhoan, "tài khoản"], [viec, "việc được giao"], [tienDo, "tiến độ học"], [kho, "bài học"]] as const;
  const dangDoc = nguon.some(([q]) => q.isFetching);
  const loi = nguon.filter(([q]) => q.isError);
  const thu = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"][new Date(`${homNay}T00:00:00Z`).getUTCDay()];
  const docLuc = hoSo.dataUpdatedAt ? new Date(hoSo.dataUpdatedAt).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }) : null;
  return <div className={`${voTrang} max-w-7xl space-y-6 ${vungCham}`}>
    <header data-component="DauTrang" className={`flex items-start justify-between gap-3 ${leChu}`}>
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold">Nhân viên</h1>
        <p className="text-sm text-muted-foreground">{thu}, {homNay.split("-").reverse().join("/")}{docLuc && ` · đọc lúc ${docLuc} giờ Việt Nam`}</p>
      </div>
      <Button variant="outline" size="icon" className="size-11 shrink-0" aria-label="Đọc lại nhân viên" disabled={dangDoc}
        onClick={() => nguon.forEach(([q]) => { void q.refetch(); })}><RefreshCw aria-hidden="true" className={dangDoc ? "motion-safe:animate-spin" : undefined} /></Button>
    </header>
    {dangDoc && hoSo.data && <p role="status" className={`text-sm text-muted-foreground ${leChu}`}>Đang cập nhật…</p>}
    {loi.length > 0 && <Alert role="alert" className={leChu}><AlertDescription>
      {loi.map(([q, ten]) => <p key={ten}>Chưa đọc được {ten}.{q.error && "kind" in q.error && ` ${loiNhanVien(q.error, true)}`}
        {q.dataUpdatedAt > 0 && ` Đang giữ bản đọc trước, lúc ${new Date(q.dataUpdatedAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}.`}</p>)}
    </AlertDescription></Alert>}
    {hoSo.data && !cong.isPending && <HangNguoiHomNay ds={hoSo.data.staff_profiles} oCong={cong.isError ? undefined : oCong} tienDo={tienDo.data?.people} mo={(p) => moHoSo(duongHoSo(p))} />}
    <ViecCanXuLy hoSo={hoSo} tienDo={tienDo} moHoSo={(p) => moHoSo(duongHoSo(p))} taiKhoan={taiKhoan} viec={viec} moTaiKhoan={() => datMoTaiKhoan(true)} moViec={(p) => moHoSo(duongHoSo(p), "viec")} />
    <NguoiLamNhanVien {...duLieu} chon={id} duongHoSo={duongHoSo} mo={(url) => moHoSo(url)} tieuDe={tieuDe} />
    {nguoi && <HoSoNhanVien key={nguoi.person_id} nguoi={nguoi} taiKhoan={taiKhoan} homNay={homNay} congHomNay={cong.isError ? undefined : cong.data?.attendance_days} dong={() => moHoSo(duongHoSo())} mucDau={mucDau} focusThay={veTieuDe}
      moTaiKhoan={() => { moHoSo(duongHoSo()); datMoTaiKhoan(true); }} />}
    {ma !== null && hoSo.isSuccess && !nguoi && <p className={leChu}>Không tìm thấy người này trong danh sách.</p>}
    <TaiKhoanNhanVien query={taiKhoan} mo={moTaiKhoan} datMo={datMoTaiKhoan} focusThay={veTieuDe} />
  </div>;
}

export function TrangNhanVien() {
  return <Suspense fallback={<p role="status">Đang đọc nhân viên…</p>}><NoiDungNhanVien /></Suspense>;
}
