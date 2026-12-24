"use client";
// TQ3-04 (ADR-175): khối *Con người* — ai đến lúc nào, hẹn lúc nào. Nhãn *Đủ · Thiếu N người* chỉ lấy từ `shortages.workers` (số POS khai),
// không đếm danh sách người đã tick công. Nguồn nào lỗi thì cột của nguồn ấy nói chưa đọc được, không suy ra *chưa tick*.

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { NganDay } from "@/components/shared/ngan-day";

import { khoiLucNay, lyDoChuaCo } from "./can-chu-y";
import { useViec } from "./du-lieu-giao-viec";
import { loiDocHomNay, tinSong, useBaoNghiSapToi, useCongNgay, useTinGioDen, viecHomNay } from "./du-lieu-hom-nay";
import { tenVai, useHoSoNhanVien, useTaiKhoan } from "./du-lieu-nhan-vien";
import { useTongKetKy } from "./du-lieu-tong-ket-ky";
import { useTongQuan, type TongQuan } from "./du-lieu-tong-quan";
import { DongSo, gioPhut, KhoiNgay, LoiNguon, ngayDu, NhanKhoi, NutMoNgan, TheKhoi } from "./khoi-ngay";
import { leChu } from "./khung-trang";

function NhanNguoi({ d }: { d: TongQuan }) {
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

function NganViecNguoi({ ngay, dong }: { ngay: string; dong: () => void }) {
  const ky = useTongKetKy("day");
  const viec = useViec();
  const trongNgay = viec.data ? viecHomNay(viec.data.assigned_tasks, ngay) : null;
  const staff = ky.data?.current.staff ?? [];
  // Người có việc hạn hôm nay mà tổng kết ngày chưa có dòng vẫn phải hiện, đứng sau thứ tự backend.
  const them = new Map((trongNgay ?? []).filter((v) => !staff.some((s) => s.person_id === v.assignee_person_id)).map((v) => [v.assignee_person_id, v.assignee_name]));
  const viecCua = (id: number) => {
    if (!trongNgay) return viec.isError ? "Chưa đọc được việc" : "Đang đọc việc…";
    const cua = trongNgay.filter((v) => v.assignee_person_id === id);
    return cua.length === 0 ? "Không có việc hạn hôm nay" : `Xong ${cua.filter((v) => v.done).length}/${cua.length} việc`;
  };
  return <NganDay open onOpenChange={(o) => { if (!o) dong(); }} tieuDe="Việc từng người đã làm" className="sm:max-w-lg"
    moTa={`Ngày ${ngayDu(ngay)}. Máy chỉ đếm, không chấm điểm.`}>
    {!ky.data ? <p role={ky.isError ? "alert" : "status"}>{ky.isError ? "Chưa đọc được đơn ghi ở quầy và lần giao." : "Đang đọc tổng kết ngày…"}</p>
      : staff.length + them.size === 0 && <p>Hôm nay chưa đếm được việc của ai.</p>}
    {viec.isError && <p role="alert">Chưa đọc được việc giao, nên chưa biết ai xong mấy việc.</p>}
    {staff.length + them.size > 0 && <ul aria-label="Việc từng người" className="divide-y">
      {staff.map((s) => <DongSo key={s.person_id} ten={s.display_name} so={viecCua(s.person_id)}
        phu={`${s.counter_orders} đơn ghi ở quầy, ${s.deliveries} lần đi giao`} />)}
      {[...them].map(([id, ten]) => <DongSo key={id} ten={ten} so={viecCua(id)} />)}
    </ul>}
    <Link href="/chu-quan/nhan-vien" className="inline-flex min-h-11 items-center underline underline-offset-4">Mở Nhân viên</Link>
  </NganDay>;
}

/** `them`: hàng mở ngăn riêng của màn, đứng trước hàng *Việc từng người đã làm* (T-551). */
export function ConNguoi({ them }: { them?: ReactNode } = {}) {
  const tongQuan = useTongQuan();
  const d = tongQuan.data;
  const ngay = d?.sale_date;
  const hoSo = useHoSoNhanVien();
  const taiKhoan = useTaiKhoan();
  const cong = useCongNgay(ngay);
  const gioDen = useTinGioDen(ngay);
  const baoNghi = useBaoNghiSapToi(ngay);
  const [mo, setMo] = useState(false);

  const nguoi = hoSo.data?.staff_profiles;
  const tin = tinSong((gioDen.data?.arrival_notices ?? []).filter((t) => t.work_date === ngay));
  const nghi = new Set((baoNghi.data?.leave_notices ?? []).filter((b) => b.cancelled_at === null && b.leave_date === ngay).map((b) => b.person_id));
  const congCua = (id: number) => cong.data?.attendance_days.find((o) => o.worker_person_id === id && o.cancelled_at === null && o.work_date === ngay);
  const vaiCua = (id: number) => !taiKhoan.data ? (taiKhoan.isError ? "Chưa đọc được vai" : "Đang đọc vai…")
    : tenVai(taiKhoan.data.accounts.find((a) => a.person_id === id && a.role_code !== null)?.role_code ?? null) ?? "Chưa có vai";
  function denLuc(id: number) {
    const o = congCua(id);
    if (o) return o.arrived_at ? `Đến ${gioPhut(o.arrived_at)}` : "Có đi làm";
    if (nghi.has(id)) return <NhanKhoi kieu="danger">Báo nghỉ</NhanKhoi>;
    if (!cong.data) return cong.isError ? "Chưa đọc được công" : "Đang đọc…";
    return <span className="text-muted-foreground">Chưa tick</span>;
  }
  // Nguồn lỗi nói tên một lần ở trên danh sách; có bản cũ thì danh sách vẫn là bản cũ.
  const loi = [[cong, "chấm công"], [gioDen, "giờ hẹn"], [baoNghi, "báo nghỉ"], [taiKhoan, "vai"]].filter(([q]) => (q as typeof cong).isError);
  const coCu = loi.some(([q]) => (q as typeof cong).data !== undefined);
  const khai = d && cauKhai(d);

  return <KhoiNgay id={khoiLucNay.nguoiDangLam} ma="ConNguoi" ten="Con người" nhan={d && <NhanNguoi d={d} />}>
    <div className="space-y-3">
      {hoSo.isPending && <p role="status" className={leChu}>Đang đọc người làm…</p>}
      {hoSo.isError && <LoiNguon>{nguoi ? "Không đọc được danh sách người làm mới. Đang hiện bản đọc trước." : "Chưa đọc được danh sách người làm."} {loiDocHomNay(hoSo.error)}</LoiNguon>}
      {tongQuan.isError && !d && <LoiNguon>Chưa đọc được ngày bán, nên chưa biết ai đã đến và quán đủ người chưa.</LoiNguon>}
      {loi.length > 0 && <LoiNguon>Không đọc được {loi.map(([, ten]) => ten as string).join(", ")}.{coCu && " Chỗ nào còn số là bản đọc trước."}</LoiNguon>}
      <TheKhoi>
        {khai && <p className="p-3 text-sm text-muted-foreground">{khai}</p>}
        {nguoi && (nguoi.length === 0 ? <p className="p-3">Chưa có người làm.</p>
          : <ul aria-label="Người làm hôm nay" className="divide-y px-3">{nguoi.map((n) => {
            const hen = tin.get(n.person_id);
            return <DongSo key={n.person_id} ten={n.display_name} phu={vaiCua(n.person_id)} so={<>
              {ngay ? denLuc(n.person_id) : "Chưa biết"}
              {hen && <span className="block text-sm text-muted-foreground">hẹn {gioPhut(hen.arrive_at)}</span>}
              {congCua(n.person_id) && nghi.has(n.person_id) && <span className="block text-sm text-muted-foreground">có báo nghỉ</span>}
            </>} />;
          })}</ul>)}
        {them}
        {ngay && <NutMoNgan onClick={() => setMo(true)}>Việc từng người đã làm</NutMoNgan>}
      </TheKhoi>
    </div>
    {ngay && mo && <NganViecNguoi ngay={ngay} dong={() => setMo(false)} />}
  </KhoiNgay>;
}
