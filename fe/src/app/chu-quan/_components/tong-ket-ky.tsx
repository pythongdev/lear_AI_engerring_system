"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { Button } from "@/components/ui/button";
import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";

import { phaTu } from "./du-lieu-hom-nay";
import { loiTongKetKy, useTongKetKy, type SummaryPeriodCode } from "./du-lieu-tong-ket-ky";
import { useTongQuan } from "./du-lieu-tong-quan";
import { KhoiDeXuatKy } from "./khoi-de-xuat-ky";
import { KhoiDoanhThuKy, KhoiDoiSoatKy, KhoiKenhKy, KhoiMonKy } from "./khoi-doanh-thu-ky";
import { KhoiNgay, leTrong, TheKhoi } from "./khoi-ngay";
import { KhoiNguoiLamKy, NganSoNguoiKy } from "./khoi-nguoi-lam-ky";
import { KhoiNguyenLieuKy, NganNguyenLieuKy } from "./khoi-nguyen-lieu-ky";

// Kỳ một ngày không ở đây: trang có khối riêng cho ngày bán (T-551, T-555).
const cacKy = [
  { ky: "tuan", period: "week", ten: "Tuần này" },
  { ky: "thang", period: "month", ten: "Tháng này" },
] as const;

// Kỳ đang xem đọc từ `?ky=` — thiếu hay lạ ⇒ tuần.
export const tenKy = (code: string) => cacKy.find((muc) => muc.period === code)?.ten ?? "Kỳ này";
export function kyTheoUrl(ky: string | null): SummaryPeriodCode {
  return cacKy.find((muc) => muc.ky === ky)?.period ?? "week";
}

// SaleDate đã là ngày bán của quán: chỉ đổi cách viết, không tính khoảng ngày. Thứ trong tuần đọc theo UTC của chính
// chuỗi ngày (không theo đồng hồ máy), nên không lệch ngày dù máy ở múi giờ nào (TQG-06).
function ngayBan(ngay: string) { return ngay.split("-").reverse().join("/"); }
const thuTrongTuan = new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: "UTC" });
function thu(ngay: string) { return thuTrongTuan.format(new Date(`${ngay}T00:00:00Z`)); }
function khoang(tu: string, den: string) { return tu === den ? ngayBan(tu) : `${ngayBan(tu)} – ${ngayBan(den)}`; }

// TQG-06: một dòng kỳ — kỳ một ngày ghi thứ + ngày, kỳ dài ghi khoảng + số ngày backend trả; nối kỳ trước.
export function dongKy(ky: { from: string; to: string; days: number; previous_from: string; previous_to: string }) {
  const nay = ky.from === ky.to ? `${thu(ky.from)} ${ngayBan(ky.from)}` : `${khoang(ky.from, ky.to)} (${ky.days} ngày)`;
  return `${nay} · so với ${khoang(ky.previous_from, ky.previous_to)}`;
}

// TQG-06: nút liền đoạn (bản thiết kế `BoChonKy`); vẫn `role="group"` + `aria-pressed` như BoChonLocCham. Phần kỳ ở cuối trang nên
// đổi kỳ không cuộn lên đầu.
function BoChonKy({ period }: { period: SummaryPeriodCode }) {
  const router = useRouter();
  return <div role="group" aria-label="Chọn kỳ tổng kết" className="grid w-full grid-cols-2 gap-1 rounded-xl bg-muted p-1 sm:w-90">
    {cacKy.map((muc) => {
      const chon = muc.period === period;
      return <Button key={muc.ky} type="button" variant="ghost" aria-pressed={chon}
        className={`min-h-11 font-semibold ${chon ? "bg-card text-foreground shadow-sm hover:bg-card dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary" : "text-muted-foreground"}`}
        onClick={() => router.replace(`/chu-quan/hom-nay?ky=${muc.ky}`, { scroll: false })}>{muc.ten}</Button>;
    })}
  </div>;
}

function NoiDungTongKetKy() {
  const period = kyTheoUrl(useSearchParams().get("ky"));
  const query = useTongKetKy(period);
  const tongQuan = useTongQuan().data;
  const [ngan, setNgan] = useState<"nguoi" | "nl" | null>(null);
  const data = query.data;
  const ky = data?.period;
  // Kỳ còn gồm hôm nay và quán đang bán ⇒ ghi giờ đọc backend. Ngày và giờ lấy từ tổng quan, không từ đồng hồ máy.
  const tinhToi = tongQuan && ky && ky.from <= tongQuan.sale_date && tongQuan.sale_date <= ky.to && phaTu(tongQuan.read_at) === "dang" ? tongQuan.read_at : null;

  return <div className="space-y-3 pt-3">
    <div className={leTrong}><BoChonKy period={period} /></div>
    <KhoiTrangThaiDoc dangTaiLanDau={query.isPending} chuTai="Đang đọc tổng kết kỳ…"
      dangCapNhat={!!data && query.isFetching} chuCapNhat="Đang cập nhật…"
      className={leTrong} classNameCapNhat="text-sm text-muted-foreground"
      loi={query.isError ? <>
        <p>{ky
          ? `Không đọc được tổng kết kỳ mới. Đang hiện kỳ ${ngayBan(ky.from)} – ${ngayBan(ky.to)}.`
          : "Không đọc được tổng kết kỳ."}</p>
        <p>{loiTongKetKy(query.error)}</p>
      </> : undefined}
      docLai={() => void query.refetch()} chuDocLai="Đọc lại" dangDocLai={query.isFetching} />
    <div aria-live="polite" aria-atomic="true" className={leTrong}>
      {ky && <p className="text-sm text-muted-foreground">{dongKy(ky)}</p>}
    </div>
    {data && <TheKhoi>
      {data.current.order_count === 0 && <p className="p-3">Kỳ này chưa có đơn nào.</p>}
      <KhoiDoanhThuKy data={data} tinhToi={tinhToi} />
      <KhoiKenhKy data={data} />
      <KhoiMonKy data={data} />
      <KhoiNguoiLamKy data={data} moSoNguoi={() => setNgan("nguoi")} />
      <KhoiNguyenLieuKy data={data} moNgan={() => setNgan("nl")} />
      <KhoiDoiSoatKy data={data} />
      <KhoiDeXuatKy data={data} />
    </TheKhoi>}
    {data && ngan === "nguoi" && <NganSoNguoiKy data={data} khoang={khoang(data.period.from, data.period.to)} dong={() => setNgan(null)} />}
    {data && ngan === "nl" && <NganNguyenLieuKy data={data} khoang={khoang(data.period.from, data.period.to)} dong={() => setNgan(null)} />}
  </div>;
}

// HNG-09 (ADR-184 điểm 6): số chính luôn hiện, chi tiết ở sáu phần gập; hai bảng dài nằm trong ngăn. Phần đang mở do khung giữ nên đổi kỳ không đóng nó.
export function TongKetKy() {
  return <KhoiNgay id="ky" ma="TongKetKy" ten="Tuần này, tháng này">
    <Suspense fallback={<p role="status" className={leTrong}>Đang đọc tổng kết kỳ…</p>}><NoiDungTongKetKy /></Suspense>
  </KhoiNgay>;
}
