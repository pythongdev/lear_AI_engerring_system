"use client";
// QLN-10: trang *Quản lý hôm nay* (work/backlog_done/backlog-quan-ly-ngay.md, bản thiết kế
// docs/product/4-fe/thiet_ke/styke/quan-ly-ngay-ui-ux-pro-max.html). Chỉ khối có cửa backend; khối chờ backend chưa hiện,
// không dựng giả. Mọi số là số backend trả — trình duyệt chỉ đếm dòng để ghép câu nhắc, không cộng tiền hay lượng.
// T-551 (chủ repo 2026-12-24): bày theo bản thử docs/product/4-fe/thiet_ke/styke/tong-quan-ui-ux-pro-max-v3.html, dùng lại khối của
// lane TQ3; khối *Lời lãi trong ngày* là `loi-lai-ngay.tsx`. HNG-01 (ADR-184): mười bốn khối ấy gom vào sáu khối có Ẩn/Hiện
// (`an-hien.tsx`, `sau-khoi.tsx`, chỗ của từng khối ở `mo-san.ts`). HNG-08: không còn danh sách nhắc chung trên đầu trang, mỗi cờ báo ở khối của nó. Bố trí trạm chỉ nhắc luật, không tên người (lời chủ repo 2026-12-11, §8.12 lượt bốn).

import { KhungXuongDoc } from "@/components/shared/khung-tai";
import Link from "next/link";
import { type ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";

import { Alert, AlertDescription } from "@/components/ui/alert";

import { useTongQuan } from "./du-lieu-tong-quan";
import { useTongKetKy } from "./du-lieu-tong-ket-ky";
import { useViec } from "./du-lieu-giao-viec";
import { usePhien } from "@/lib/auth/session";
import { loiDocHomNay, nhanLuc, phaTu, useCongNgay, useNhipNgay, useTinGioDen, viecHomNay } from "./du-lieu-hom-nay";
import { TheHieuQua, ViecGiaoTick } from "./hom-nay-the";
import { DongNgay } from "./cuoi-buoi";
import { GhiNhanhNgay } from "./ghi-nhanh";
import { NhacNhanh } from "./nhac-nhanh";
import { BaoGioDen } from "./gio-den";
import { ThoiTietHomNay } from "./thoi-tiet";
import { KhungAnHien, NutCaSauKhoi } from "./an-hien";
import { CoMat } from "./con-nguoi";
import { DauTrang } from "./dau-trang-ngay";
import { ChuanBiNgayMai } from "./chuan-bi-ngay-mai";
import { HieuQuaNgay } from "./hieu-qua-ngay";
import { KhoiNgay, NhanKhoi, TheKhoi } from "./khoi-ngay";
import { LoiLaiNgay } from "./loi-lai-ngay";
import { NguyenLieuNgay } from "./nguyen-lieu-ngay";
import { KhoiBanHang, KhoiCuoiBuoi, KhoiLoiLai, KhoiNguoiViec, KhoiNguyenLieu } from "./sau-khoi";
import { TienCongNgay } from "./tien-cong-ngay";
import { TongKetKy } from "./tong-ket-ky";
import { ViecDinhKyNgay } from "./viec-dinh-ky";
import { voTrang } from "./khung-trang";

const mocGio = (ms: number) => new Date(ms).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" });

/** Khối việc quản lý: vỏ chung của trang (KhoiNgay), thân có lề. */
function Khoi({ children, ...p }: { id: string; ma: string; ten: string; nhan?: ReactNode; tom?: ReactNode; children: ReactNode }) {
  return <KhoiNgay {...p}><TheKhoi><div className="space-y-3 p-3">{children}</div></TheKhoi></KhoiNgay>;
}

/** Trạng thái đọc của một nguồn: lần đầu, đang cập nhật, lỗi kèm bản cũ và mốc. */
function DocNguon<T, E>({ q, ten, children }: { q: UseQueryResult<T, E>; ten: string; children: (data: T) => ReactNode }) {
  return <>
    {q.isPending && q.fetchStatus !== "idle" && <p role="status" className="text-sm text-muted-foreground">
      {q.fetchStatus === "paused" ? "Đang chờ kết nối." : `Đang đọc ${ten}…`}</p>}
    {q.isError && <Alert role="alert"><AlertDescription>
      <p>Chưa đọc được {ten}. {loiDocHomNay(q.error)}</p>
      {q.data !== undefined && <p>Đang giữ bản đọc lúc {mocGio(q.dataUpdatedAt)}.</p>}
    </AlertDescription></Alert>}
    {q.data !== undefined && children(q.data)}
  </>;
}

export function TrangHomNay() {
  const tongQuan = useTongQuan();
  const ngay = tongQuan.data?.sale_date;
  const cong = useCongNgay(ngay);
  const viec = useViec();
  const tongKet = useTongKetKy("day");
  // QLN-11: tin giờ đến của ngày bán, kéo theo nhịp riêng để thông báo mỗi giờ tới khi trang để yên (ADR-160 điểm 4).
  const nhip = useNhipNgay(ngay);
  const gioDen = useTinGioDen(ngay, true);
  // QLN-15: nhịp ngày của ngày bán (ADR-165).
  // QLN-14: phần tiền công chỉ cho phiên chủ quán. 
  const phien = usePhien();
  const vai = phien.data?.ok ? phien.data.data.is_owner : undefined, laChuQuan = vai === true;

  // Chưa có ngày bán thì các khối của v3 vẫn dựng và tự báo đang đọc; khối cần ngày bán chỉ dựng khi có `d`, nên hai giá trị thay
  // dưới đây không bao giờ hiện ra. Dựng cùng lúc cũng để các khối chung một lượt đọc, không đọc lại khi khối tới sau.
  const d = tongQuan.data;
  const pha = d ? phaTu(d.read_at) : "truoc";
  const ngayBan = d?.sale_date ?? "";
  const congSong = (cong.data?.attendance_days ?? []).filter((o) => o.cancelled_at === null && o.work_date === ngayBan);
  const viecNgay = viec.data ? viecHomNay(viec.data.assigned_tasks, ngayBan) : [];
  const viecXong = viecNgay.filter((v) => v.done).length;

  // Năm khối theo ADR-184 và một dòng tuần, tháng (TKY-16); hai cột là hai khối DOM nên trình đọc màn hình vẫn đọc đúng thứ tự của điện thoại.
  return <main className={`${voTrang} @container max-w-6xl space-y-4`}>
    <KhungAnHien pha={d ? pha : null} daDoc={!tongQuan.isPending} ngay={ngay} laChuQuan={vai}>
    <DauTrang ten="Quản lý hôm nay" />
    {tongQuan.isPending && tongQuan.fetchStatus !== "paused" ? <KhungXuongDoc dong={2} className="max-sm:px-3" chu="Đang đọc ngày bán…" /> : !d && <DocNguon q={tongQuan} ten="ngày bán">{() => null}</DocNguon>}
    {d && tongQuan.isError && <Alert role="alert"><AlertDescription>
      <p>Chưa đọc lại được ngày bán. {loiDocHomNay(tongQuan.error)}</p>
      <p>Đang giữ bản đọc lúc {mocGio(tongQuan.dataUpdatedAt)}.</p>
    </AlertDescription></Alert>}
    <BaoGioDen ds={gioDen.data?.arrival_notices} />

    <NutCaSauKhoi luc={d && <NhanKhoi kieu="info">{nhanLuc[pha]}</NhanKhoi>} />
    <div className="grid items-start gap-2 sm:gap-4 @min-[800px]:grid-cols-2">
      <div className="min-w-0 space-y-2 sm:space-y-4">
        <KhoiNguyenLieu>
          <NguyenLieuNgay />
        </KhoiNguyenLieu>
        <KhoiNguoiViec>
          <CoMat />
          {d && <Khoi id="ng-viec" ma="ViecGiao" ten={viec.data ? `Việc giao ${viecXong}/${viecNgay.length}` : "Việc giao"} tom={!viec.data ? (viec.isError ? "Chưa đọc được việc giao" : "Đang đọc việc giao…")
            : viecNgay.length === 0 ? "Không có việc nào hạn hôm nay" : viecXong === viecNgay.length ? "Đã xong hết" : `Còn ${viecNgay.length - viecXong} việc`}>
            <ThoiTietHomNay ngayBan={ngayBan} />
            <DocNguon q={viec} ten="việc giao">{() => <ViecGiaoTick viec={viecNgay} quietFrom={nhip.data?.quiet_from ?? null} />}</DocNguon>
            <Link href="/chu-quan/giao-viec" className="inline-flex min-h-11 items-center underline underline-offset-4">Mở Giao việc</Link>
          </Khoi>}
          {d && laChuQuan && <TienCongNgay ngay={ngayBan} moO={pha === "cuoi"} />}
          <Khoi id="ng-nhac" ma="NhacNhanh" ten="Nhắc nhanh cả quán" tom="Chạm một câu để gửi vào hộp tin mọi người làm"><NhacNhanh /></Khoi>
          {d && <HieuQuaNgay ky={tongKet} viec={{ ds: viec.data && viecNgay, loi: viec.isError }}><TheKhoi><div className="space-y-3 p-3">
            <DocNguon q={tongKet} ten="số máy đếm">{(data) => data.current.staff.length === 0 ? <p>Chưa có ai đi làm hôm nay.</p>
              : <ul className="space-y-3">{data.current.staff.map((n) => {
                const cua = viecNgay.filter((v) => v.assignee_person_id === n.person_id);
                return <TheHieuQua key={n.person_id} n={n} ngayBan={ngayBan} laChuQuan={laChuQuan}
                  viec={{ xong: cua.filter((v) => v.done).length, tong: cua.length }}
                  den={congSong.find((o) => o.worker_person_id === n.person_id)?.arrived_at ?? null} />;
              })}</ul>}</DocNguon>
            <p className="text-sm text-muted-foreground">Máy đếm, không xếp hạng.{laChuQuan && " Đánh giá chỉ chủ quán xem; người làm không thấy. Ghi chú ở trang Nhân viên."}</p>
          </div></TheKhoi></HieuQuaNgay>}
        </KhoiNguoiViec>
        <KhoiBanHang />
      </div>
      <div className="min-w-0 space-y-2 sm:space-y-4">
        <KhoiLoiLai><LoiLaiNgay /></KhoiLoiLai>
        <KhoiCuoiBuoi>
          <DongNgay />
          <ChuanBiNgayMai />
          <ViecDinhKyNgay />
          <GhiNhanhNgay />
        </KhoiCuoiBuoi>
        <TongKetKy />
      </div>
    </div>

    </KhungAnHien>
  </main>;
}
