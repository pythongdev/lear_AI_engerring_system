"use client";
// HNG-02: nguồn chung của dải năm số, *Người và việc* và *Cuối buổi*: ai đi làm hôm nay, và bảy việc cuối buổi. Luật đếm ở `du-lieu-hom-nay.ts`.

import { congNgay } from "@/components/shared/du-lieu-bao-nghi";

import {
  bayViecCuoiBuoi, coODiLam, nguoiDiLam, useBaoNghiSapToi, useCongNgay, useGhiNhanhCuoiBuoi, useSoTienCong, useThoiTiet, useTinGioDen,
} from "./du-lieu-hom-nay";
import { useViec } from "./du-lieu-giao-viec";
import { useHoSoNhanVien } from "./du-lieu-nhan-vien";
import { useToiThieuNgay } from "./du-lieu-tong-quan";

type Nguon = { data?: unknown; isError: boolean };
const loiNguon = (...q: Nguon[]) => q.some((x) => x.data === undefined && x.isError);

/** Người đi làm hôm nay và người chưa tick. `ds` là `undefined` khi còn nguồn chưa đọc được. */
export function useDiLam(ngay: string | undefined) {
  const hoSo = useHoSoNhanVien(), cong = useCongNgay(ngay), baoNghi = useBaoNghiSapToi(ngay);
  const du = ngay && hoSo.data && cong.data && baoNghi.data;
  const ds = du ? nguoiDiLam(hoSo.data.staff_profiles, baoNghi.data.leave_notices, ngay, cong.data.attendance_days) : undefined;
  const chuaTick = du ? ds!.filter((n) => !coODiLam(cong.data.attendance_days, n.person_id, ngay)) : undefined;
  return { ds, chuaTick, nguon: [hoSo, cong, baoNghi] as const, loi: loiNguon(hoSo, cong, baoNghi) };
}

/** `laChuQuan` là `undefined` khi chưa biết vai. */
export function useViecCuoiBuoi(ngay: string | undefined, laChuQuan: boolean | undefined) {
  const mai = ngay ? congNgay(ngay, 1) : undefined;
  const hoSo = useHoSoNhanVien(), cong = useCongNgay(ngay), baoNghi = useBaoNghiSapToi(ngay), viec = useViec(), ghi = useGhiNhanhCuoiBuoi(ngay);
  const soTien = useSoTienCong(ngay, laChuQuan === true), troiMai = useThoiTiet(mai), toiThieuMai = useToiThieuNgay(mai), gioDenMai = useTinGioDen(mai);
  const ds = ngay ? bayViecCuoiBuoi({
    ngay, mai: mai!, laChuQuan, nguoi: hoSo.data?.staff_profiles, cong: cong.data?.attendance_days, nghi: baoNghi.data?.leave_notices,
    viec: viec.data?.assigned_tasks, ghiChuaXong: ghi.data?.notes.length, soTien: soTien.data, troiMai: troiMai.data, toiThieuMai: toiThieuMai.data,
    gioDenMai: gioDenMai.data?.arrival_notices,
  }) : undefined;
  return { ds, loi: loiNguon(hoSo, cong, baoNghi, viec, ghi, soTien, troiMai, toiThieuMai, gioDenMai) };
}
