"use client";
// QLN-10: trang *Quản lý hôm nay* (work/backlog_done/backlog-quan-ly-ngay.md, bản thiết kế
// docs/product/4-fe/thiet_ke/styke/quan-ly-ngay-ui-ux-pro-max.html). Chỉ khối có cửa backend; khối chờ backend chưa hiện,
// không dựng giả. Mọi số là số backend trả — trình duyệt chỉ đếm dòng để ghép câu nhắc, không cộng tiền hay lượng.
// T-551 (chủ repo 2026-12-24): bày theo bản thử docs/product/4-fe/thiet_ke/styke/tong-quan-ui-ux-pro-max-v3.html, dùng lại khối của
// lane TQ3; khối *Lời lãi trong ngày* là `loi-lai-ngay.tsx`. HNG-01 (ADR-184): mười bốn khối ấy gom vào sáu khối có Ẩn/Hiện
// (`an-hien.tsx`, `sau-khoi.tsx`, chỗ của từng khối ở `mo-san.ts`); *Cần làm bây giờ* và đề xuất tạm đứng trên, luôn hiện. Bố trí trạm chỉ nhắc luật, không tên người (lời chủ repo 2026-12-11, §8.12 lượt bốn).

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";

import { Alert, AlertDescription } from "@/components/ui/alert";

import { useTongQuan } from "./du-lieu-tong-quan";
import { useTongKetKy } from "./du-lieu-tong-ket-ky";
import { useViec } from "./du-lieu-giao-viec";
import { usePhien } from "@/lib/auth/session";
import {
  canLamBayGio, loiDocHomNay, neoKhoi, phaTu,   useBaoNghiSapToi, useCongNgay, useGhiNhanhCuoiBuoi, useNhipNgay, useTinGioDen,
  viecHomNay, type MaViecCuoi,
} from "./du-lieu-hom-nay";
import { DanhSachCanLam, TheHieuQua, ViecGiaoTick } from "./hom-nay-the";
import { ThuTuDongNgay, type BuocDong } from "./cuoi-buoi";
import { GhiNhanh, GhiNhanhCuoiBuoi } from "./ghi-nhanh";
import { NhacNhanh } from "./nhac-nhanh";
import { GioCoKhach } from "./nhip-ngay";
import { BaoGioDen } from "./gio-den";
import { ThoiTietHomNay } from "./thoi-tiet";
import { KhungAnHien, NutCaSauKhoi } from "./an-hien";
import { CoMat } from "./con-nguoi";
import { DauTrang } from "./dau-trang-ngay";
import { ChuanBiNgayMai, type MaNganMai } from "./chuan-bi-ngay-mai";
import { DeXuatNgayBan, HieuQuaNgay } from "./hieu-qua-ngay";
import { DoanhThuNgay } from "./doanh-thu-ngay";
import { KhoiNgay, NhanKhoi, TheKhoi } from "./khoi-ngay";
import { LoiLaiNgay } from "./loi-lai-ngay";
import { LucNay } from "./luc-nay";
import { NguyenLieuNgay } from "./nguyen-lieu-ngay";
import { KhoiBanHang, KhoiCuoiBuoi, KhoiKy, KhoiLoiLai, KhoiNguoiViec, KhoiNguyenLieu } from "./sau-khoi";
import { TienCongNgay } from "./tien-cong-ngay";
import { useViecCuoiBuoi } from "./viec-cuoi-buoi";
import { ThoiTietNgay } from "./thoi-tiet-ngay";
import { TongKetKy } from "./tong-ket-ky";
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
  const baoNghi = useBaoNghiSapToi(ngay);
  const viec = useViec();
  const tongKet = useTongKetKy("day");
  // QLN-11: tin giờ đến của ngày bán, kéo theo nhịp riêng để thông báo mỗi giờ tới khi trang để yên (ADR-160 điểm 4).
  const nhip = useNhipNgay(ngay);
  const gioDen = useTinGioDen(ngay, true);
  // QLN-13: ghi nhanh chưa xong của ngày bán (cửa đọc cuối buổi, ADR-164 điểm 5) — cho dòng nhắc ở pha Cuối buổi.
  const ghiCuoi = useGhiNhanhCuoiBuoi(ngay);
  // QLN-15: nhịp ngày của ngày bán (ADR-165).
  // QLN-14: phần tiền công chỉ cho phiên chủ quán. HNG-02: dấu xong của các bước đóng ngày đọc cùng chỗ với dải năm số.
  const phien = usePhien();
  const vai = phien.data?.ok ? phien.data.data.is_owner : undefined, laChuQuan = vai === true;
  const viecCuoi = useViecCuoiBuoi(ngay, vai).ds;
  const [nganMai, setNganMai] = useState<MaNganMai | null>(null);

  // Chưa có ngày bán thì các khối của v3 vẫn dựng và tự báo đang đọc; khối cần ngày bán chỉ dựng khi có `d`, nên hai giá trị thay
  // dưới đây không bao giờ hiện ra. Dựng cùng lúc cũng để các khối chung một lượt đọc, không đọc lại khi khối tới sau.
  const d = tongQuan.data;
  const pha = d ? phaTu(d.read_at) : "truoc";
  const ngayBan = d?.sale_date ?? "";
  const congSong = (cong.data?.attendance_days ?? []).filter((o) => o.cancelled_at === null && o.work_date === ngayBan);
  const viecNgay = viec.data ? viecHomNay(viec.data.assigned_tasks, ngayBan) : [];
  const supply = tongKet.data?.supply ?? [];
  // Dấu xong chỉ khi có số backend; bước chưa có cửa đọc để null (dòng §2 của route).
  const xong = (ma: MaViecCuoi) => viecCuoi?.find((v) => v.ma === ma)?.xong ?? null;
  const buocDong: BuocDong[] = [
    { ma: "tick", nd: "Tick có đi làm cho từng người", sub: "kèm giờ đến nếu muốn", den: neoKhoi.nguoi, xong: xong("tick") },
    { ma: "viec", nd: "Đánh dấu việc giao đã xong", sub: "việc chưa xong chuyển sang mai hay bỏ", den: neoKhoi.viec, xong: xong("viec") },
    { ma: "ghi", nd: "Xem lại ghi nhanh hôm nay", sub: "", den: neoKhoi.cuoi, xong: xong("ghi") },
    ...(laChuQuan ? [{ ma: "luong", nd: "Điền tiền công", sub: "trước khi đếm két", den: "#ng-cong", xong: xong("luong") }] : []),
    { ma: "ket", nd: "Đếm két và đối soát ngày", sub: "xem ở Tổng kết ngày", den: "/chu-quan/tong-ket", xong: null },
    { ma: "nl", nd: "Ghi nguyên liệu nhập hôm nay", sub: "Khoản chi → Kho", den: "/chu-quan/khoan-chi", xong: null },
    { ma: "tt", nd: "Ghi thời tiết ngày mai", sub: "hiện ở việc giao ngày mai", den: neoKhoi.tt, xong: xong("tt") },
    { ma: "min", nd: "Đặt số tối thiểu cho mai", sub: "bánh và người, ở khối Chuẩn bị ngày mai", den: neoKhoi.mai, xong: xong("min") },
    { ma: "gui", nd: "Gửi giờ đến ngày mai", sub: "ở khối Người và việc", den: neoKhoi.nguoi, xong: xong("gui") },
  ];
  const dong = canLamBayGio({
    pha,
    baoNghiChuaXem: baoNghi.data ? baoNghi.data.leave_notices.filter((b) => b.cancelled_at === null && b.acknowledged_at === null).length : null,
    goiYMua: tongKet.data ? supply.filter((s) => s.suggested_quantity !== null && s.suggested_quantity !== "0").length : null,
    ghiChuaXong: ghiCuoi.data ? ghiCuoi.data.notes.length : null,
  });

  const viecXong = viecNgay.filter((v) => v.done).length;

  // Sáu khối theo ADR-184; hai cột là hai khối DOM nên trình đọc màn hình vẫn đọc đúng thứ tự của điện thoại.
  return <main className={`${voTrang} @container max-w-6xl space-y-4`}>
    <KhungAnHien pha={d ? pha : null} daDoc={!tongQuan.isPending} ngay={ngay} laChuQuan={vai}>
    <DauTrang ten="Quản lý hôm nay" />
    {!d && <DocNguon q={tongQuan} ten="ngày bán">{() => null}</DocNguon>}
    {d && tongQuan.isError && <Alert role="alert"><AlertDescription>
      <p>Chưa đọc lại được ngày bán. {loiDocHomNay(tongQuan.error)}</p>
      <p>Đang giữ bản đọc lúc {mocGio(tongQuan.dataUpdatedAt)}.</p>
    </AlertDescription></Alert>}
    <BaoGioDen ds={gioDen.data?.arrival_notices} />

    {d && <>
      <Khoi id="s-now" ma="CanLamBayGio" ten="Cần làm bây giờ" nhan={dong.length > 0 && <NhanKhoi kieu="info">{dong.length} dòng</NhanKhoi>}>
        <DanhSachCanLam dong={dong} />
        <p className="text-sm text-muted-foreground">Mỗi dòng sinh theo luật cố định và dẫn tới chỗ làm. Máy nhắc, chủ quán quyết.</p>
      </Khoi>
      <DeXuatNgayBan ngay={ngayBan} nhip={nhip} moNguoiMai={() => setNganMai("nguoi")} />
    </>}
    <NutCaSauKhoi />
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
        <KhoiBanHang><LucNay /><DoanhThuNgay /><GioCoKhach /></KhoiBanHang>
      </div>
      <div className="min-w-0 space-y-2 sm:space-y-4">
        <KhoiLoiLai><LoiLaiNgay /></KhoiLoiLai>
        <KhoiCuoiBuoi ghiChuaXong={ghiCuoi.data ? ghiCuoi.data.notes.length : null}>
          {d && <Khoi id="s-cuoi" ma="CuoiBuoi" ten="Cuối buổi" tom="Các bước đóng ngày, ghi nhanh chưa xong">
            <ThuTuDongNgay buoc={buocDong} />
            <GhiNhanhCuoiBuoi ngayBan={ngayBan} />
          </Khoi>}
          <ChuanBiNgayMai tongQuan={tongQuan} mo={nganMai} doiMo={setNganMai} />
          <ThoiTietNgay />
          {d && <Khoi id="s-ghi" ma="GhiNhanh" ten="Ghi nhanh" tom="Ghi chữ hoặc ghi âm">
            <GhiNhanh ngayBan={ngayBan} />
            <p className="text-sm text-muted-foreground">Chỉ chủ quán thấy, nhắc lại ở Cuối buổi.</p>
          </Khoi>}
        </KhoiCuoiBuoi>
        <KhoiKy><TongKetKy /></KhoiKy>
      </div>
    </div>

    </KhungAnHien>
  </main>;
}
