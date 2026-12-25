"use client";
// HNG-04 (ADR-184), từ TQ3-04 và ngăn *Người làm hôm nay* của QLN-10: phần *Có mặt* — mỗi người một hàng, giờ hẹn, giờ đến, giờ về và mọi việc
// phải làm với giờ của người ấy, làm ngay tại chỗ. Xác nhận giờ đến không thay ô *có đi làm* (ADR-160). Nguồn nào lỗi thì chỗ của nguồn ấy
// nói chưa đọc được, không suy ra *chưa tick*. Đủ hay thiếu người chỉ lấy từ `shortages.workers` (số POS khai), không đếm danh sách này.

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";

import { lechDen } from "./du-lieu-cong-ngay";
import { loiDocHomNay, tinSong, useBaoNghiSapToi, useCongNgay, useTinGioDen, type TinGioDen } from "./du-lieu-hom-nay";
import { tenVai, useHoSoNhanVien, useTaiKhoan } from "./du-lieu-nhan-vien";
import { useTongQuan, type TongQuan } from "./du-lieu-tong-quan";
import { BaoNghiSapToi } from "./bao-nghi-sap-toi";
import { HopGuiGioDen, TrangThaiGioDen } from "./gio-den";
import { NutGioVe } from "./gio-ve";
import { gioPhut, KhoiNgay, LoiNguon, NhanKhoi } from "./khoi-ngay";
import type { OCong } from "./nhan-vien-cham-cong-du-lieu";
import { TickChamCong } from "./nhan-vien-cham-cong-form";
import { tenGon } from "./sau-khoi";
import { useDiLam } from "./viec-cuoi-buoi";

/** Câu số POS khai, cạnh số tối thiểu khi có. */
function cauKhai(d: TongQuan): string | null {
  const co = d.workers_present;
  if (co.status === "unavailable") return null;
  const n = d.shortages.workers;
  return n.status === "available" ? `POS khai ${co.worker_count} người, số tối thiểu ${n.minimum_workers}.` : `POS khai ${co.worker_count} người.`;
}

function cauHen(tin: TinGioDen | undefined, q: { data?: unknown; isError: boolean }): string {
  if (!tin) return q.data ? "Chưa gửi giờ đến" : q.isError ? "Chưa đọc được giờ hẹn" : "Đang đọc giờ hẹn…";
  return `Hẹn ${gioPhut(tin.arrive_at)}${tin.leave_at ? `, về ${gioPhut(tin.leave_at)}` : ""}, ${tin.confirmed_at ? `đã xác nhận lúc ${gioPhut(tin.confirmed_at)}` : "chưa xác nhận"}`;
}

function HangNguoi({ id, ten, vai, ngay, tin, hen, o, chuaCong, nghi, bao }: {
  id: number; ten: string; vai: string; ngay: string; tin: TinGioDen | undefined; hen: string; o: OCong | undefined;
  /** Chữ thay ô tick khi chưa đọc được chấm công. */
  chuaCong: string | null; nghi: boolean; bao: (chu: string) => void;
}) {
  const [mo, setMo] = useState(false);
  return <li data-component="TheNguoi" className="space-y-2 py-3">
    <div className="flex items-start gap-3">
      <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        <p className="flex flex-wrap items-center gap-x-2"><b>{ten}</b><span className="text-sm text-muted-foreground">{vai}</span>{nghi && <NhanKhoi kieu="danger">Báo nghỉ</NhanKhoi>}</p>
        <p className="text-sm text-muted-foreground tabular-nums">{hen}</p>
      </div>
      {o ? <div className="shrink-0 text-right tabular-nums">
        <b className="block">{o.arrived_at ? `Đến ${gioPhut(o.arrived_at)}` : "Có đi làm"}</b>
        <span className="block text-sm text-muted-foreground">{!o.arrived_at ? "chưa ghi giờ đến" : tin ? lechDen(tin.arrive_at, o.arrived_at) : "chưa có giờ hẹn"}</span>
      </div> : chuaCong && <span className="shrink-0 text-sm">{chuaCong}</span>}
    </div>
    {o ? <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 tabular-nums">
      <span>{o.left_at ? `Về lúc ${gioPhut(o.left_at)}` : "Chưa ghi giờ về"}</span><NutGioVe o={o} ten={ten} bao={bao} />
    </div> : !chuaCong && <div className="flex flex-wrap gap-2 [&>*]:flex-1">
      <TrangThaiGioDen ten={ten} ngay={ngay} tin={tin} bao={bao} chiNut />
      <label className="inline-flex min-h-11 items-center justify-center gap-3 rounded-lg border px-3 font-medium">
        <Checkbox className="size-6" checked={mo} aria-label={`Tick có đi làm ${ten} hôm nay`} onCheckedChange={(c) => { bao(""); setMo(c === true); }} />Có đi làm
      </label>
    </div>}
    {!o && !chuaCong && mo && <TickChamCong nguoi={id} ten={ten} ngay={ngay} bao={bao} dong={() => setMo(false)} />}
  </li>;
}

export function CoMat() {
  const tongQuan = useTongQuan(), d = tongQuan.data, ngay = d?.sale_date;
  const hoSo = useHoSoNhanVien(), taiKhoan = useTaiKhoan();
  const cong = useCongNgay(ngay), gioDen = useTinGioDen(ngay), baoNghi = useBaoNghiSapToi(ngay);
  const diLam = useDiLam(ngay);
  const [thongBao, bao] = useState("");

  const nguoi = hoSo.data?.staff_profiles;
  const tin = tinSong((gioDen.data?.arrival_notices ?? []).filter((t) => t.work_date === ngay));
  const nghiSong = (baoNghi.data?.leave_notices ?? []).filter((b) => b.cancelled_at === null);
  const vaiCua = (id: number) => !taiKhoan.data ? (taiKhoan.isError ? "Chưa đọc được vai" : "Đang đọc vai…")
    : tenVai(taiKhoan.data.accounts.find((a) => a.person_id === id && a.role_code !== null)?.role_code ?? null) ?? "Chưa có vai";
  // Nguồn lỗi nói tên một lần ở trên danh sách; có bản cũ thì danh sách vẫn là bản cũ.
  const loi = ([[cong, "chấm công"], [gioDen, "giờ hẹn"], [baoNghi, "báo nghỉ"], [taiKhoan, "vai"]] as const).filter(([q]) => q.isError);
  const khai = d && cauKhai(d);
  const chua = diLam.chuaTick;

  return <KhoiNgay id="ng-mat" ma="CoMat" ten={diLam.ds && chua ? `Có mặt ${diLam.ds.length - chua.length}/${diLam.ds.length}` : "Có mặt"}
    tom={!chua ? (diLam.loi || tongQuan.isError ? "Chưa đọc được" : "Đang đọc…") : chua.length > 0 ? `Chưa tick ${tenGon(chua.map((n) => n.display_name), "người")}` : "Đã tick đủ người đi làm"}>
    {hoSo.isError && <LoiNguon>{nguoi ? "Không đọc được danh sách người làm mới. Đang hiện bản đọc trước." : "Chưa đọc được danh sách người làm."} {loiDocHomNay(hoSo.error)}</LoiNguon>}
    {tongQuan.isError && !d && <LoiNguon>Chưa đọc được ngày bán, nên chưa biết ai đã đến và quán đủ người chưa.</LoiNguon>}
    {loi.length > 0 && <LoiNguon>Không đọc được {loi.map(([, ten]) => ten).join(", ")}.{loi.some(([q]) => q.data !== undefined) && " Chỗ nào còn số là bản đọc trước."}</LoiNguon>}
    <div className="space-y-2 px-3 pb-3">
      {hoSo.isPending && <p role="status">Đang đọc người làm…</p>}
      {khai && <p className="text-sm text-muted-foreground">{khai}</p>}
      {thongBao && <p role="status">{thongBao}</p>}
      {nguoi && (nguoi.length === 0 ? <p>Chưa có người làm.</p> : ngay && <ul aria-label="Người làm hôm nay" className="divide-y">{nguoi.map((n) => {
        const t = tin.get(n.person_id);
        return <HangNguoi key={n.person_id} id={n.person_id} ten={n.display_name} vai={vaiCua(n.person_id)} ngay={ngay} tin={t} hen={cauHen(t, gioDen)} bao={bao}
          o={cong.data?.attendance_days.find((x) => x.worker_person_id === n.person_id && x.cancelled_at === null && x.work_date === ngay)}
          chuaCong={cong.data ? null : cong.isError ? "Chưa đọc được công" : "Đang đọc…"} nghi={nghiSong.some((b) => b.person_id === n.person_id && b.leave_date === ngay)} />;
      })}</ul>)}
      {ngay && nguoi && nguoi.length > 0 && <div className="flex flex-wrap gap-2">{(["nay", "mai"] as const).map((cho) =>
        <HopGuiGioDen key={cho} cho={cho} ngayBan={ngay} nguoi={nguoi} baoNghi={nghiSong} bao={bao} />)}</div>}
      <p className="text-sm text-muted-foreground">Chủ quán gửi giờ, người ấy bấm xác nhận, tới quán thì chủ quán tick. Xác nhận không thay ô có đi làm. Huỷ tick cần ghi chú, ở trang Nhân viên.</p>
      <p className="text-sm text-muted-foreground">Người đứng quầy không đi giao. Lúc vắng có thể cho một người đi giao, người đứng quầy gánh trạm của người ấy.</p>
      {baoNghi.data && <div><h4 className="pt-2 font-semibold">Báo nghỉ sắp tới</h4><BaoNghiSapToi ds={nghiSong} /></div>}
    </div>
  </KhoiNgay>;
}
