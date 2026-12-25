"use client";
// QLN-10: trang *Quản lý hôm nay* (work/backlog_done/backlog-quan-ly-ngay.md, bản thiết kế
// docs/product/4-fe/thiet_ke/styke/quan-ly-ngay-ui-ux-pro-max.html). Chỉ khối có cửa backend; khối chờ backend chưa hiện,
// không dựng giả. Mọi số là số backend trả — trình duyệt chỉ đếm dòng để ghép câu nhắc, không cộng tiền hay lượng.
// T-551 (chủ repo 2026-12-24): bày theo bản thử docs/product/4-fe/thiet_ke/styke/tong-quan-ui-ux-pro-max-v3.html, dùng lại khối của
// lane TQ3; khối *Lời lãi trong ngày* là `loi-lai-ngay.tsx`. HNG-01 (ADR-184): mười bốn khối ấy gom vào sáu khối có Ẩn/Hiện
// (`an-hien.tsx`, `sau-khoi.tsx`, chỗ của từng khối ở `mo-san.ts`); *Cần làm bây giờ* và đề xuất tạm đứng trên, luôn hiện. Bố trí trạm chỉ nhắc luật, không tên người (lời chủ repo 2026-12-11, §8.12 lượt bốn).

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { NganDay } from "@/components/shared/ngan-day";

import { useToiThieuNgay, useTongQuan } from "./du-lieu-tong-quan";
import { useTongKetKy } from "./du-lieu-tong-ket-ky";
import { useHoSoNhanVien } from "./du-lieu-nhan-vien";
import { useViec } from "./du-lieu-giao-viec";
import { usePhien } from "@/lib/auth/session";
import { congNgay } from "@/components/shared/du-lieu-bao-nghi";
import {
  canLamBayGio, loiDaBiet, loiDocHomNay, mucDu, neoKhoi, phaTu, tabNguyenLieu, tenThoiTiet, tinSong,
  useBaoNghiSapToi, useCongNgay, useDaBiet, useGhiNhanhCuoiBuoi, useNhipNgay, useSoTienCong, useThoiTiet, useTinGioDen, tienCongXong,
  viecHomNay,
} from "./du-lieu-hom-nay";
import { BaBuoc, DanhSachCanLam, DauTheNguoi, NguyenLieuTab, TheHieuQua, ViecGiaoTick, cacBuoc } from "./hom-nay-the";
import { ThuTuDongNgay, TraLuong, type BuocDong } from "./cuoi-buoi";
import { GhiNhanh, GhiNhanhCuoiBuoi } from "./ghi-nhanh";
import { NhacNhanh } from "./nhac-nhanh";
import { GioCoKhach } from "./nhip-ngay";
import { BaoGioDen, HopGuiGioDen, TrangThaiGioDen } from "./gio-den";
import { NutGioVe } from "./gio-ve";
import { ThoiTietHomNay } from "./thoi-tiet";
import { KhungAnHien, NutCaSauKhoi } from "./an-hien";
import { ConNguoi } from "./con-nguoi";
import { DauTrang } from "./dau-trang-ngay";
import { ChuanBiNgayMai, type MaNganMai } from "./chuan-bi-ngay-mai";
import { DeXuatNgayBan, HieuQuaNgay } from "./hieu-qua-ngay";
import { DoanhThuNgay } from "./doanh-thu-ngay";
import { DongMoNgan, KhoiNgay, NhanKhoi, NutMoNgan, TheKhoi } from "./khoi-ngay";
import { LoiLaiNgay } from "./loi-lai-ngay";
import { LucNay } from "./luc-nay";
import { NguyenLieuNgay } from "./nguyen-lieu-ngay";
import { KhoiBanHang, KhoiCuoiBuoi, KhoiKy, KhoiLoiLai, KhoiNguoiViec, KhoiNguyenLieu } from "./sau-khoi";
import { ThoiTietNgay } from "./thoi-tiet-ngay";
import { TongKetKy } from "./tong-ket-ky";
import { voTrang } from "./khung-trang";
import { TickChamCong } from "./nhan-vien-cham-cong-form";
import { Checkbox } from "@/components/ui/checkbox";
import { gioVietNam, ngayHien } from "./nhan-vien-hien-thi";

const mocGio = (ms: number) => new Date(ms).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" });
// Chuỗi thập phân backend ("0.8") chỉ đổi dấu chấm sang dấu phẩy, không đổi thành số.
const luong = (chuoi: string, donVi: string | null) => `${chuoi.replace(".", ",")}${donVi ? ` ${donVi}` : ""}`;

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
  const hoSo = useHoSoNhanVien();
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
  // QLN-14: phần tiền công chỉ cho phiên chủ quán; thời tiết mai và sổ tiền công cho dấu xong của các bước đóng ngày.
  const phien = usePhien();
  const laChuQuan = !!phien.data?.ok && phien.data.data.is_owner;
  const ttMai = useThoiTiet(ngay ? congNgay(ngay, 1) : undefined);
  const toiThieuMai = useToiThieuNgay(ngay ? congNgay(ngay, 1) : undefined);
  // QLN-17: thời tiết hôm nay cho dòng *Cần làm bây giờ* (cùng khoá với dải ở Việc giao).
  const ttNay = useThoiTiet(ngay);
  const soTien = useSoTienCong(ngay, laChuQuan);
  const [moNguoi, setMoNguoi] = useState(false);
  const [nganMai, setNganMai] = useState<MaNganMai | null>(null);
  const [moKho, setMoKho] = useState(false);

  // Chưa có ngày bán thì các khối của v3 vẫn dựng và tự báo đang đọc; khối cần ngày bán chỉ dựng khi có `d`, nên hai giá trị thay
  // dưới đây không bao giờ hiện ra. Dựng cùng lúc cũng để các khối chung một lượt đọc, không đọc lại khi khối tới sau.
  const d = tongQuan.data;
  const pha = d ? phaTu(d.read_at) : "truoc";
  const ngayBan = d?.sale_date ?? "";
  const nguoi = hoSo.data?.staff_profiles ?? [];
  const congSong = (cong.data?.attendance_days ?? []).filter((o) => o.cancelled_at === null && o.work_date === ngayBan);
  const baoNghiSong = (baoNghi.data?.leave_notices ?? []).filter((b) => b.cancelled_at === null);
  const viecNgay = viec.data ? viecHomNay(viec.data.assigned_tasks, ngayBan) : [];
  const supply = tongKet.data?.supply ?? [];
  const nguoiChuaTick = hoSo.data && cong.data ? nguoi.filter((n) => !congSong.some((o) => o.worker_person_id === n.person_id)) : null;
  const chuaTick = nguoiChuaTick ? nguoiChuaTick.length : null;
  // QLN-17: số cho các dòng của *Cần làm bây giờ* — chỉ đếm dòng, so ngưỡng ngày đủ.
  const tinNgay = [...tinSong(gioDen.data?.arrival_notices ?? []).values()];
  const chuaXacNhan = tinNgay.filter((t) => t.confirmed_at === null);
  const canKiem = supply.filter((s) => s.check_reminder);
  const canDeY = supply.filter((s) => ["duoi1", "het"].includes(mucDu(s.usage_estimate)));
  const wNay = ttNay.data?.weather_day;
  const tenTroi = wNay && wNay.codes.length > 0 ? wNay.codes.map((m) => tenThoiTiet[m]).join(", ") : null;
  // Dấu xong chỉ khi có số backend; bước chưa có cửa đọc để null (dòng §2 của route).
  const buocDong: BuocDong[] = [
    { ma: "tick", nd: "Tick có đi làm cho từng người", sub: "kèm giờ đến nếu muốn", den: neoKhoi.nguoi, xong: chuaTick === null ? null : chuaTick === 0 },
    { ma: "viec", nd: "Đánh dấu việc giao đã xong", sub: "việc chưa xong chuyển sang mai hay bỏ", den: neoKhoi.viec,
      xong: viec.data ? viecNgay.every((v) => v.done) : null },
    { ma: "ghi", nd: "Xem lại ghi nhanh hôm nay", sub: "", den: neoKhoi.cuoi, xong: ghiCuoi.data ? ghiCuoi.data.notes.length === 0 : null },
    ...(laChuQuan ? [{ ma: "luong", nd: "Điền tiền công", sub: "trước khi đếm két", den: "#tra-luong",
      xong: soTien.data ? tienCongXong(soTien.data, ngayBan) : null }] : []),
    { ma: "ket", nd: "Đếm két và đối soát ngày", sub: "xem ở Tổng kết ngày", den: "/chu-quan/tong-ket", xong: null },
    { ma: "nl", nd: "Ghi nguyên liệu nhập hôm nay", sub: "Khoản chi → Kho", den: "/chu-quan/khoan-chi", xong: null },
    { ma: "tt", nd: "Ghi thời tiết ngày mai", sub: "hiện ở việc giao ngày mai", den: neoKhoi.tt, xong: ttMai.data ? ttMai.data.weather_day !== null : null },
    { ma: "min", nd: "Đặt số tối thiểu cho mai", sub: "bánh và người, ở khối Chuẩn bị ngày mai", den: neoKhoi.mai,
      xong: toiThieuMai.data ? toiThieuMai.data.daily_minimum !== null : null },
    { ma: "gui", nd: "Gửi giờ đến ngày mai", sub: "ở khối Con người", den: neoKhoi.nguoi, xong: null },
  ];
  const dong = canLamBayGio({
    pha,
    chuaTick,
    baoNghiChuaXem: baoNghi.data ? baoNghiSong.filter((b) => b.acknowledged_at === null).length : null,
    canKiem: tongKet.data ? canKiem.length : null,
    tenCanKiem: canKiem.map((s) => s.name),
    viecChuaXong: viec.data ? viecNgay.filter((v) => !v.done).length : null,
    goiYMua: tongKet.data ? supply.filter((s) => s.suggested_quantity !== null && s.suggested_quantity !== "0").length : null,
    ghiChuaXong: ghiCuoi.data ? ghiCuoi.data.notes.length : null,
    chuaXacNhan: chuaXacNhan.map((t) => ({ ten: t.worker_name, hen: gioVietNam(t.arrive_at) })),
    duoiMotNgay: canDeY.map((s) => ({ ten: s.name, con: luong(s.balance, s.purchase_unit) })),
    thoiTiet: tenTroi ? { chu: `Hôm nay ${tenTroi.toLowerCase()} — chủ quán đã ghi`, phu: wNay?.note ?? undefined } : null,
    tenChuaTick: nguoiChuaTick?.map((n) => n.display_name) ?? null,
  });

  const chuNguoi = [
    gioDen.data && hoSo.data && `${tinNgay.length - chuaXacNhan.length}/${nguoi.length} người đã xác nhận giờ đến`,
    chuaTick !== null && (chuaTick === 0 ? "đã tick đủ" : `${chuaTick} chưa tick`),
  ].filter(Boolean).join(", ");
  const viecXong = viecNgay.filter((v) => v.done).length;

  // Bước máy đếm được: `null` ở các bước này là nguồn chưa đọc được, khác ba bước chưa có cửa đọc.
  const buocDem = buocDong.filter((b) => !["ket", "nl", "gui"].includes(b.ma)).map((b) => b.xong);

  // Sáu khối theo ADR-184; hai cột là hai khối DOM nên trình đọc màn hình vẫn đọc đúng thứ tự của điện thoại.
  return <main className={`${voTrang} @container max-w-6xl space-y-4`}>
    <DauTrang ten="Quản lý hôm nay" />
    {!d && <DocNguon q={tongQuan} ten="ngày bán">{() => null}</DocNguon>}
    {d && tongQuan.isError && <Alert role="alert"><AlertDescription>
      <p>Chưa đọc lại được ngày bán. {loiDocHomNay(tongQuan.error)}</p>
      <p>Đang giữ bản đọc lúc {mocGio(tongQuan.dataUpdatedAt)}.</p>
    </AlertDescription></Alert>}
    <BaoGioDen ds={gioDen.data?.arrival_notices} />

    <KhungAnHien pha={d ? pha : null} daDoc={!tongQuan.isPending}>
    {d && <>
      <Khoi id="s-now" ma="CanLamBayGio" ten="Cần làm bây giờ" nhan={dong.length > 0 && <NhanKhoi kieu="info">{dong.length} dòng</NhanKhoi>}>
        <DanhSachCanLam dong={dong} />
        <p className="text-sm text-muted-foreground">Mỗi dòng sinh theo luật cố định và dẫn tới chỗ làm. Máy nhắc, chủ quán quyết.</p>
      </Khoi>
      <DeXuatNgayBan ngay={ngayBan} nhip={nhip} moNguoi={() => setMoNguoi(true)} moNguoiMai={() => setNganMai("nguoi")} />
    </>}
    <NutCaSauKhoi />
    <div className="grid items-start gap-2 sm:gap-4 @min-[800px]:grid-cols-2">
      <div className="min-w-0 space-y-2 sm:space-y-4">
        <KhoiNguyenLieu>
          <NguyenLieuNgay them={<NutMoNgan onClick={() => setMoKho(true)}>Đã dùng hôm nay, mai cần mua</NutMoNgan>} />
        </KhoiNguyenLieu>
        <KhoiNguoiViec>
          <ConNguoi them={d && <DongMoNgan onClick={() => setMoNguoi(true)} chinh="Gửi giờ đến, tick có đi làm, báo nghỉ" phu={chuNguoi || undefined} />} />
          {d && <Khoi id="s-viec" ma="ViecGiao" ten="Việc giao hôm nay" nhan={viec.data && viecNgay.length > 0
            && <NhanKhoi kieu={viecXong === viecNgay.length ? "ok" : "info"}>Xong {viecXong}/{viecNgay.length}</NhanKhoi>}
            tom={viec.data ? (viecNgay.length === 0 ? "Không có việc nào hạn hôm nay. Nhắc nhanh cả quán" : "Tick việc đã xong, nhắc nhanh cả quán") : viec.isError ? "Chưa đọc được việc giao" : "Đang đọc việc giao…"}>
            <ThoiTietHomNay ngayBan={ngayBan} />
            <DocNguon q={viec} ten="việc giao">{() => <ViecGiaoTick viec={viecNgay} quietFrom={nhip.data?.quiet_from ?? null} />}</DocNguon>
            <Link href="/chu-quan/giao-viec" className="inline-flex min-h-11 items-center underline underline-offset-4">Mở Giao việc</Link>
            <NhacNhanh />
          </Khoi>}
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
        <KhoiCuoiBuoi buoc={d ? buocDem : null} ghiChuaXong={ghiCuoi.data ? ghiCuoi.data.notes.length : null}>
          {d && <Khoi id="s-cuoi" ma="CuoiBuoi" ten="Cuối buổi" tom="Các bước đóng ngày, ghi nhanh chưa xong, tiền công">
            <ThuTuDongNgay buoc={buocDong} />
            <GhiNhanhCuoiBuoi ngayBan={ngayBan} />
            <div id="tra-luong" className="scroll-mt-4"><TraLuong ngayBan={ngayBan} laChuQuan={laChuQuan} /></div>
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

    <NganDay open={moKho} onOpenChange={setMoKho} tieuDe="Đã dùng và cần mua" className="sm:max-w-lg" moTa={`Ngày ${ngayHien(ngayBan)}`}>
      <DocNguon q={tongKet} ten="nguyên liệu">{(data) => <NguyenLieuTab data={data} pha={pha} macDinh={tabNguyenLieu[pha]} />}</DocNguon>
      <Link href="/chu-quan/khoan-chi" className="inline-flex min-h-11 items-center underline underline-offset-4">Mở Khoản chi</Link>
    </NganDay>
    <NganDay open={moNguoi} onOpenChange={setMoNguoi} tieuDe="Người làm hôm nay" className="sm:max-w-lg" moTa={`Ngày ${ngayHien(ngayBan)}`}>
      <NguoiLam ngay={ngayBan} hoSo={hoSo} cong={cong} gioDen={gioDen} baoNghi={baoNghiSong} />
      <h3 className="pt-2 text-base font-semibold">Bố trí trạm</h3>
      <p>Người đứng quầy không đi giao. Lúc vắng có thể cho một người đi giao — người đứng quầy gánh trạm của người ấy.</p>
      <h3 className="pt-2 text-base font-semibold">Báo nghỉ sắp tới</h3>
      <DocNguon q={baoNghi} ten="báo nghỉ">{() => <BaoNghiSapToi ds={baoNghiSong} />}</DocNguon>
    </NganDay>
    </KhungAnHien>
  </main>;
}

function NguoiLam({ ngay, hoSo, cong, gioDen, baoNghi }: {
  ngay: string;
  hoSo: ReturnType<typeof useHoSoNhanVien>;
  cong: ReturnType<typeof useCongNgay>;
  gioDen: ReturnType<typeof useTinGioDen>;
  baoNghi: { person_id: number; leave_date: string; cancelled_at: string | null }[];
}) {
  const [mo, setMo] = useState<number | null>(null);
  const [thongBao, bao] = useState("");
  const tinNgay = tinSong(gioDen.data?.arrival_notices ?? []);
  return <>
    <p className="text-sm text-muted-foreground">Ba bước của mỗi người: chủ quán gửi giờ qua hộp tin → người ấy bấm xác nhận → chủ quán tick có đi làm. Xác nhận không thay ô có đi làm.</p>
    {hoSo.data && <HopGuiGioDen ngayBan={ngay} nguoi={hoSo.data.staff_profiles} baoNghi={baoNghi} bao={bao} />}
    {thongBao && <p role="status">{thongBao}</p>}
    <DocNguon q={gioDen} ten="tin giờ đến">{() => null}</DocNguon>
    <DocNguon q={hoSo} ten="người làm">{(hs) => <DocNguon q={cong} ten="chấm công">{(c) => hs.staff_profiles.length === 0
      ? <p>Chưa có người làm.</p>
      : <ul className="space-y-3">{hs.staff_profiles.map((n) => {
        const o = c.attendance_days.find((x) => x.worker_person_id === n.person_id && x.cancelled_at === null && x.work_date === ngay);
        const tin = tinNgay.get(n.person_id);
        return <li key={n.person_id} data-component="TheNguoi" className="space-y-3 rounded-xl border p-3">
          <DauTheNguoi ten={n.display_name} hen={tin ? gioVietNam(tin.arrive_at) : null} henVe={tin?.leave_at ? gioVietNam(tin.leave_at) : null} />
          <BaBuoc ten={n.display_name} buoc={cacBuoc(tin, o)} />
          <div className="flex flex-wrap gap-2 [&>*]:flex-1">
            {gioDen.data && <TrangThaiGioDen ten={n.display_name} ngay={ngay} tin={tin} bao={bao} chiNut />}
            <label className="inline-flex min-h-11 items-center justify-center gap-3 rounded-lg border px-3 font-medium">
              <Checkbox className="size-6" checked={!!o || mo === n.person_id} disabled={!!o}
                aria-label={`Tick có đi làm ${n.display_name} hôm nay`}
                aria-describedby={o ? `huy-${n.person_id}` : undefined}
                onCheckedChange={(c) => { bao(""); setMo(c === true ? n.person_id : null); }} />Có đi làm
            </label>
          </div>
          {o && <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
            <span>{o.left_at ? `Về lúc ${gioVietNam(o.left_at)}` : "Chưa ghi giờ về"}</span><NutGioVe o={o} ten={n.display_name} bao={bao} /></div>}
          {o && <p id={`huy-${n.person_id}`} className="text-sm text-muted-foreground">Huỷ tick cần ghi chú — ở trang Nhân viên.</p>}
          {!o && mo === n.person_id && <TickChamCong nguoi={n.person_id} ten={n.display_name} ngay={ngay} bao={bao} dong={() => setMo(null)} />}
        </li>;
      })}</ul>}</DocNguon>}</DocNguon>
  </>;
}

function BaoNghiSapToi({ ds }: { ds: { leave_notice_id: number; person_name: string; leave_date: string; notice_kind: string; acknowledged_at: string | null }[] }) {
  const daBiet = useDaBiet();
  const [loi, setLoi] = useState("");
  // Chặn bấm lặp ngay trong cùng lượt sự kiện: isPending chỉ đổi sau lần vẽ lại.
  const dangGhi = useRef(false);
  if (ds.length === 0) return <p>Không có báo nghỉ nào sắp tới.</p>;
  return <>
    {loi && <p role="alert" className="text-destructive">{loi}</p>}
    <ul className="divide-y">{ds.map((b) => <li key={b.leave_notice_id} className="flex min-h-11 flex-wrap items-center justify-between gap-2 py-2">
      <span>{b.person_name} · nghỉ {ngayHien(b.leave_date)} · {b.notice_kind === "dot_xuat" ? "đột xuất" : "báo trước"}</span>
      {b.acknowledged_at ? <span className="text-sm text-muted-foreground">Đã biết</span>
        : <Button variant="outline" className="min-h-11" disabled={daBiet.isPending} aria-label={`Đã biết báo nghỉ của ${b.person_name} ngày ${ngayHien(b.leave_date)}`}
          onClick={() => {
            if (dangGhi.current) return;
            dangGhi.current = true; setLoi("");
            daBiet.mutate(b.leave_notice_id, {
              onSuccess: (r) => { if (!r.ok) setLoi(loiDaBiet(r.failure)); },
              onSettled: () => { dangGhi.current = false; },
            });
          }}>Đã biết</Button>}
    </li>)}</ul>
  </>;
}
