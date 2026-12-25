"use client";
// Ba việc của *Chuẩn bị ngày mai*: thời tiết, số tối thiểu, giờ đến (HNG-07 A5). Dấu xong lấy từ hàm bảy việc cuối buổi, nên phần này, tóm tắt của
// khối *Cuối buổi, ngày mai* và dải năm số luôn cùng một con số.

import type { MaViecCuoi } from "./du-lieu-hom-nay";
import { useViecCuoiBuoi } from "./viec-cuoi-buoi";

const TEN: Partial<Record<MaViecCuoi, string>> = { tt: "thời tiết", min: "số tối thiểu", gui: "giờ đến" };

/** Việc của ngày mai, không phải bước đóng ngày hôm nay. */
export const laViecMai = (ma: MaViecCuoi) => ma in TEN;

/** `con`: tên việc còn lại. `chu` là câu của phần, `gon` là câu ngắn của khối; `null` khi còn đang đọc mà chưa biết việc nào. */
export function useViecNgayMai(ngay: string | undefined, laChuQuan: boolean | undefined) {
  const { ds, loi } = useViecCuoiBuoi(ngay, laChuQuan);
  const ba = (ds ?? []).filter((x) => TEN[x.ma]);
  const con = ba.filter((x) => x.xong === false).map((x) => TEN[x.ma]!), thieu = !ds || ba.some((x) => x.xong === null);
  const chuaDu = loi ? "chưa đọc đủ" : null;
  if (con.length > 0) return { con, chu: `Còn ${con.join(", ")}${thieu && chuaDu ? `; phần khác ${chuaDu}` : ""}`, gon: `còn ${thieu ? "ít nhất " : ""}${con.length} việc` };
  return { con, chu: thieu ? chuaDu && "Chưa đọc đủ" : "Đã xong", gon: thieu ? chuaDu : "đã xong" };
}
