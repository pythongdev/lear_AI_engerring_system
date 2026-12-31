"use client";
// Khung theo vai (P4-04): gác lối vào khung quầy · chủ quán · trạm theo phiên đăng nhập. Đây là TIỆN, không phải
// bảo vệ — mọi cửa vẫn do backend chặn theo lớp quyền (02-vai-va-quyen.md); khung chỉ chọn màn mặc định.
import { KhungTaiTrang } from "@/components/shared/khung-tai";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { ChuyenGiaoDien } from "@/components/shared/chuyen-giao-dien";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { khungCua, type Khung } from "@/lib/auth/khung";
import { loiTaiKhoan } from "@/lib/auth/messages";
import { ngheDoiPhien, useDangNhap, useDangXuat, usePhien } from "@/lib/auth/session";
import { taiKhoanVaoThang } from "@/lib/auth/vao-thang";

import { KhungDau } from "./khung-dau";

const TEN_KHUNG: Record<Khung, string> = { "/chu-quan": "Chủ quán", "/quay": "Quầy", "/tram": "Trạm (chỉ xem)" };

// cungVao (T-468): khung khác được ở lại trong khung này — vai quầy ở trang Vận hành của /chu-quan. Thanh đầu theo khung
// của người đăng nhập; quyền vẫn do backend chặn theo từng cửa.
export function KhungTheoVai({ khung, cungVao, children }: { khung: Khung; cungVao?: readonly Khung[]; children: ReactNode }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [daDoiPhien, setDaDoiPhien] = useState(false);
  const daThuVaoThang = useRef(false);
  const daRoiKhung = useRef(false);
  const [loiVaoThang, setLoiVaoThang] = useState<string | null>(null);
  useEffect(() => {
    daRoiKhung.current = false;
    return () => { daRoiKhung.current = true; };
  }, []);
  useEffect(() => ngheDoiPhien(() => {
    daRoiKhung.current = true;
    setDaDoiPhien(true);
    qc.clear();
    router.replace("/nhan-vien/dang-nhap");
  }), [qc, router]);
  const phien = usePhien();
  const dangNhap = useDangNhap();
  const dangXuat = useDangXuat();
  const { mutateAsync: vao } = dangNhap;
  const { mutateAsync: ra } = dangXuat;
  const taiKhoan = taiKhoanVaoThang()?.[khung];
  const r = phien.data;
  const s = r?.ok ? r.data : null;
  const khungToi = s ? khungCua(s) : null;
  const oNho = !!khungToi && khungToi !== khung && !!cungVao?.includes(khungToi);
  const canDoiKhung = !!khungToi && khungToi !== khung && !oNho;
  const khungDau = oNho && khungToi ? khungToi : khung;
  const canVaoThang = !!taiKhoan && !s?.must_change_password && (r === null || canDoiKhung);
  const diDau = s?.must_change_password ? "/doi-mat-khau" : taiKhoan ? null : r === null ? "/nhan-vien/dang-nhap" : s && canDoiKhung ? khungCua(s) : null;

  useEffect(() => {
    if (!canVaoThang || !taiKhoan || daDoiPhien || daRoiKhung.current || daThuVaoThang.current) return;
    // Chốt trước lần await đầu: cả StrictMode lẫn cache bị xoá đều không gửi lại.
    daThuVaoThang.current = true;
    const thongTin = taiKhoan;
    async function vaoDungKhung() {
      if (canDoiKhung) {
        const ketQua = await ra();
        if (daRoiKhung.current) return;
        if (!ketQua.ok) {
          setLoiVaoThang(loiTaiKhoan(ketQua.failure));
          return;
        }
      }
      const ketQua = await vao(thongTin);
      if (!ketQua.ok) setLoiVaoThang(loiTaiKhoan(ketQua.failure));
    }
    void vaoDungKhung();
  }, [canVaoThang, canDoiKhung, taiKhoan, daDoiPhien, vao, ra]);

  useEffect(() => {
    if (diDau) router.replace(diDau);
  }, [diDau, router]);

  if (daDoiPhien || phien.isPending || diDau) return <KhungTaiTrang chu="Đang mở…" />;
  if (loiVaoThang)
    return (
      <Alert variant="destructive" className="m-6 w-auto">
        <AlertDescription>
          <p>{loiVaoThang}</p>
          <p>Chạy <code>make tai-khoan-dev</code> để tạo tài khoản thử.</p>
          <Link href="/nhan-vien/dang-nhap" className="underline">Tới trang đăng nhập</Link>
        </AlertDescription>
      </Alert>
    );
  if (canVaoThang || dangNhap.isPending) return <KhungTaiTrang chu="Đang mở…" />;
  // Đã có phiên thì đọc lại hỏng không thay trang: dòng báo mất kết nối là việc của trang (T-615).
  const loiPhien = r ? (r.ok ? null : r.failure) : phien.error;
  if (loiPhien)
    return (
      <Alert variant="destructive" className="m-6 w-auto">
        <AlertDescription>{loiTaiKhoan(loiPhien)}</AlertDescription>
      </Alert>
    );
  if (!s) return null;

  return (
    <div className="min-h-dvh">
      <header className="flex items-center justify-between gap-4 border-b p-3">
        <span className="font-medium">{TEN_KHUNG[khungDau]}</span>
        <span className="text-sm">
          {s.display_name}
          {s.counter_duty_id ? " · đang đứng quầy" : ""}
        </span>
        <div className="flex items-center gap-2">
          {khungDau !== "/chu-quan" && <Link href={`${khungDau}/ca-nhan`} className="inline-flex min-h-11 items-center px-2 text-sm underline">Cá nhân</Link>}
          <ChuyenGiaoDien />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11"
            disabled={dangXuat.isPending}
            onClick={async () => {
              daThuVaoThang.current = true;
              daRoiKhung.current = true;
              await dangXuat.mutateAsync();
              router.replace("/nhan-vien/dang-nhap");
            }}
          >
            Đăng xuất
          </Button>
        </div>
      </header>
      {/* T-409: khung chủ quán không lề ngang dưới sm — từng màn tự đặt lề (01-khung-fe.md §6 hàng *Bề rộng điện thoại*). */}
      <main className={khung === "/chu-quan" ? "py-6 sm:p-6" : "p-6"}><KhungDau.Provider value={khungDau}>{children}</KhungDau.Provider></main>
    </div>
  );
}
