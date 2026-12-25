"use client";
// Ba việc của *Chuẩn bị ngày mai* mà máy biết (TQ3-14 A2); nhãn của phần và tóm tắt của khối *Cuối buổi, ngày mai* đọc cùng một chỗ (HNG-01).

import { congNgay } from "@/components/shared/du-lieu-bao-nghi";

import { useBaoNghiSapToi } from "./du-lieu-hom-nay";
import { useHoSoNhanVien } from "./du-lieu-nhan-vien";
import { useTongKetKy } from "./du-lieu-tong-ket-ky";
import { useToiThieuNgay } from "./du-lieu-tong-quan";

/** Ba việc cho ngày mai mà máy biết: thứ cần mua, người báo nghỉ, số tối thiểu chưa đặt. `null` là chưa biết. */
export function useViecNgayMai(ngay: string | undefined) {
  const mai = ngay ? congNgay(ngay, 1) : undefined;
  const ky = useTongKetKy("day"), hoSo = useHoSoNhanVien(), baoNghi = useBaoNghiSapToi(ngay), toiThieu = useToiThieuNgay(mai);
  const mua = ky.data?.purchase_total, nguoi = hoSo.data?.staff_profiles;
  const nghi = baoNghi.data?.leave_notices.filter((b) => b.cancelled_at === null && b.leave_date === mai);
  const ba = [mua ? mua.item_count > 0 : null, nguoi && nghi ? nguoi.some((n) => nghi.some((b) => b.person_id === n.person_id)) : null,
    toiThieu.data ? toiThieu.data.daily_minimum === null : null];
  const con = ba.filter((x) => x === true).length, loi = [ky, hoSo, baoNghi, toiThieu].some((q) => q.isError);
  const duNguon = !loi && ba.every((x) => x !== null);
  return { con, duNguon, loi, chu: con > 0 ? `${duNguon ? "Còn" : "Còn ít nhất"} ${con} việc` : duNguon ? "Đã xong" : loi ? "Chưa đọc đủ" : null };
}
