"use client";
// TQ3-04 (ADR-175): khối *Con người* — ai đến lúc nào, hẹn lúc nào. Nhãn *Đủ · Thiếu N người* chỉ lấy từ `shortages.workers` (số POS khai),
// không đếm danh sách người đã tick công. TQ3-22: thêm giờ về và tiền công gợi ý (`GET /day-wages`, ADR-182 điểm 4).
// Nguồn nào lỗi thì cột của nguồn ấy nói chưa đọc được, không suy ra *chưa tick*.

import { useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";


import { dinhDangTien as tien } from "./khoi-doanh-thu-ky";
import { chuThieu, useGioCongNgay, type CongNguoi } from "./du-lieu-cong-ngay";
import { khoiLucNay, loiDocHomNay, phaTu, tinSong, useBaoNghiSapToi, useCongNgay, useTinGioDen } from "./du-lieu-hom-nay";
import { tenVai, useHoSoNhanVien, useTaiKhoan } from "./du-lieu-nhan-vien";
import { lyDoChuaCo, useTongQuan, type TongQuan } from "./du-lieu-tong-quan";
import { gioPhut, KhoiNgay, leTrong, LoiNguon, NhanKhoi, NutMoNgan, TheKhoi } from "./khoi-ngay";
import { NganGioLam } from "./gio-lam-nguoi";

export function NhanNguoi({ d }: { d: TongQuan }) {
  const n = d.shortages.workers;
  if (n.status === "unavailable") return <NhanKhoi kieu="info">{lyDoChuaCo[n.reason]}</NhanKhoi>;
  return n.short ? <NhanKhoi kieu="danger">Thiếu {n.missing_workers} người</NhanKhoi> : <NhanKhoi kieu="ok">Đủ {n.worker_count} người</NhanKhoi>;
}

/** Câu số POS khai: giữ con số của thẻ *Người đang làm* cũ. */
function cauKhai(d: TongQuan): string | null {
  const co = d.workers_present;
  if (co.status === "unavailable") return null;
  const n = d.shortages.workers;
  return n.status === "available" ? `POS khai ${co.worker_count} người, số tối thiểu ${n.minimum_workers}.` : `POS khai ${co.worker_count} người.`;
}

/** Ô *Tiền công*: số đã điền thắng số gợi ý; chưa tính được thì nói thiếu gì, không hiện 0. */
function OTien({ n }: { n: CongNguoi | undefined }) {
  if (!n || (n.attendance_day_id === null && !n.recorded_wage)) return <>–</>;
  const phu = (chu: string) => <span className="block text-sm text-muted-foreground">{chu}</span>;
  const muc = n.hourly_rate_vnd === null ? null : phu(`${tien(n.hourly_rate_vnd)}/giờ`);
  if (n.recorded_wage) return <><b>{tien(n.recorded_wage.amount_vnd)}</b>{phu(n.recorded_wage.period_kind === "ngay" ? "đã điền" : "đã điền cả tuần")}{muc}</>;
  if (n.suggested_wage_vnd === null) return <>Chưa tính{phu(chuThieu(n))}{muc}</>;
  return <><b>{tien(n.suggested_wage_vnd)}</b>{n.is_provisional && phu("tạm tính")}{muc}</>;
}

/** `them`: hàng mở ngăn riêng của màn, đứng trước hàng *Giờ làm và việc của từng người* (T-551). */
export function ConNguoi({ them }: { them?: ReactNode } = {}) {
  const tongQuan = useTongQuan();
  const d = tongQuan.data;
  const ngay = d?.sale_date;
  const hoSo = useHoSoNhanVien();
  const taiKhoan = useTaiKhoan();
  const cong = useCongNgay(ngay);
  const gioDen = useTinGioDen(ngay);
  const baoNghi = useBaoNghiSapToi(ngay);
  const gioCong = useGioCongNgay(ngay);
  const [mo, setMo] = useState(false);

  const nguoi = hoSo.data?.staff_profiles;
  const tin = tinSong((gioDen.data?.arrival_notices ?? []).filter((t) => t.work_date === ngay));
  const nghi = new Set((baoNghi.data?.leave_notices ?? []).filter((b) => b.cancelled_at === null && b.leave_date === ngay).map((b) => b.person_id));
  const congCua = (id: number) => cong.data?.attendance_days.find((o) => o.worker_person_id === id && o.cancelled_at === null && o.work_date === ngay);
  const vaiCua = (id: number) => !taiKhoan.data ? (taiKhoan.isError ? "Chưa đọc được vai" : "Đang đọc vai…")
    : tenVai(taiKhoan.data.accounts.find((a) => a.person_id === id && a.role_code !== null)?.role_code ?? null) ?? "Chưa có vai";
  function denLuc(id: number) {
    const o = congCua(id);
    if (o) return o.arrived_at ? <b>{gioPhut(o.arrived_at)}</b> : "Có đi làm";
    if (nghi.has(id)) return <NhanKhoi kieu="danger">Báo nghỉ</NhanKhoi>;
    if (!cong.data) return cong.isError ? "Chưa đọc được công" : "Đang đọc…";
    return <span className="text-muted-foreground">Chưa tick</span>;
  }
  function veLuc(id: number) {
    const o = congCua(id);
    if (!o) return cong.data ? "–" : cong.isError ? "Chưa đọc được" : "Đang đọc…";
    return o.left_at ? <b>{gioPhut(o.left_at)}</b> : "Chưa về";
  }
  const tong = gioCong.data;
  // Nguồn lỗi nói tên một lần ở trên danh sách; có bản cũ thì danh sách vẫn là bản cũ.
  const loi = [[cong, "chấm công"], [gioDen, "giờ hẹn"], [baoNghi, "báo nghỉ"], [taiKhoan, "vai"], [gioCong, "tiền công gợi ý"]].filter(([q]) => (q as typeof cong).isError);
  const coCu = loi.some(([q]) => (q as typeof cong).data !== undefined);
  const khai = d && cauKhai(d);

  return <KhoiNgay id={khoiLucNay.nguoiDangLam} ma="ConNguoi" ten="Con người" nhanChung tom="Giờ đến, giờ về và tiền công từng người" nhan={d && <NhanNguoi d={d} />}>
    <div className="space-y-3">
      {hoSo.isPending && <p role="status" className={leTrong}>Đang đọc người làm…</p>}
      {hoSo.isError && <LoiNguon>{nguoi ? "Không đọc được danh sách người làm mới. Đang hiện bản đọc trước." : "Chưa đọc được danh sách người làm."} {loiDocHomNay(hoSo.error)}</LoiNguon>}
      {tongQuan.isError && !d && <LoiNguon>Chưa đọc được ngày bán, nên chưa biết ai đã đến và quán đủ người chưa.</LoiNguon>}
      {loi.length > 0 && <LoiNguon>Không đọc được {loi.map(([, ten]) => ten as string).join(", ")}.{coCu && " Chỗ nào còn số là bản đọc trước."}</LoiNguon>}
      <TheKhoi>
        {khai && <p className="p-3 text-sm text-muted-foreground">{khai}</p>}
        {nguoi && (nguoi.length === 0 ? <p className="p-3">Chưa có người làm.</p>
          : <div className="px-3"><table className="w-full table-fixed text-left align-top tabular-nums">
            <caption className="sr-only">Người làm hôm nay</caption>
            <thead className="text-sm text-muted-foreground"><tr><th scope="col" className="py-2 pr-2 font-medium">Người làm</th>
              <th scope="col" className="w-21 py-2 pr-2 font-medium">Đến</th><th scope="col" className="w-20 py-2 pr-2 font-medium">Về</th>
              <th scope="col" className="w-26 py-2 text-right font-medium">Tiền công</th></tr></thead>
            <tbody>{nguoi.map((n) => {
              const hen = tin.get(n.person_id);
              const phu = (moc: string | null | undefined) => moc && <span className="block text-sm text-muted-foreground">hẹn {gioPhut(moc)}</span>;
              return <tr key={n.person_id} className="border-t [&>*]:py-2 [&>*]:align-top [&>*]:[overflow-wrap:anywhere]">
                <th scope="row" className="pr-2 font-medium">{n.display_name}<span className="block text-sm font-normal text-muted-foreground">{vaiCua(n.person_id)}</span></th>
                <td className="pr-2">{ngay ? denLuc(n.person_id) : "Chưa biết"}{phu(hen?.arrive_at)}
                  {congCua(n.person_id) && nghi.has(n.person_id) && <span className="block text-sm text-muted-foreground">có báo nghỉ</span>}</td>
                <td className="pr-2">{ngay ? veLuc(n.person_id) : "–"}{phu(hen?.leave_at)}</td>
                <td className="text-right">{tong ? <OTien n={tong.people.find((x) => x.worker_person_id === n.person_id)} />
                  : gioCong.isError ? "Chưa đọc được" : ngay ? "Đang đọc…" : "–"}</td>
              </tr>;
            })}</tbody>
            {tong && tong.people.some((n) => n.attendance_day_id !== null) && <tfoot><tr className="border-t [&>*]:py-2 [&>*]:align-top">
              <th scope="row" colSpan={3} className="pr-2 font-medium">Tổng gợi ý hôm nay
                {tong.uncounted_count > 0 && tong.suggested_total_vnd !== null && <span className="block text-sm font-normal text-muted-foreground">chưa gồm {tong.uncounted_count} người chưa tính được</span>}</th>
              <td className="text-right"><b>{tong.suggested_total_vnd === null ? "Chưa tính được" : tien(tong.suggested_total_vnd)}</b></td>
            </tr></tfoot>}
          </table></div>)}
        {tong && <p className="p-3 text-sm text-muted-foreground">Máy gợi ý từ giờ làm, chủ quán điền số.
          {tong.people.some((n) => n.is_provisional) && " Người chưa về tạm tính tới giờ hẹn về."}</p>}
        {d && phaTu(d.read_at) === "cuoi" && <a href="#tra-luong"
          className="flex min-h-11 items-center justify-between px-3 py-2 font-semibold hover:bg-muted">Điền tiền công hôm nay<ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" /></a>}
        {them}
        {ngay && <NutMoNgan onClick={() => setMo(true)}>Giờ làm và việc của từng người</NutMoNgan>}
      </TheKhoi>
    </div>
    {ngay && mo && <NganGioLam ngay={ngay} dong={() => setMo(false)} />}
  </KhoiNgay>;
}
