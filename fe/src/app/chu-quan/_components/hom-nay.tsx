"use client";
// QLN-10: trang *Quản lý hôm nay* (work/backlog-quan-ly-ngay.md, bản thiết kế
// docs/product/4-fe/thiet_ke/styke/quan-ly-ngay-ui-ux-pro-max.html). Chỉ khối có cửa backend; khối chờ backend chưa hiện,
// không dựng giả. Mọi số là số backend trả — trình duyệt chỉ đếm dòng để ghép câu nhắc, không cộng tiền hay lượng.
// Pha chỉ đổi thứ tự khối, không ẩn khối. Bố trí trạm chỉ nhắc luật, không tên người (lời chủ repo 2026-12-11, §8.12 lượt bốn).

import Link from "next/link";
import { useId, useRef, useState, type ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { useTongQuan } from "./du-lieu-tong-quan";
import { useTongKetKy } from "./du-lieu-tong-ket-ky";
import { useHoSoNhanVien } from "./du-lieu-nhan-vien";
import { useViec } from "./du-lieu-giao-viec";
import { usePhien } from "@/lib/auth/session";
import { congNgay } from "@/components/shared/du-lieu-bao-nghi";
import {
  canLamBayGio, loiDaBiet, loiDocHomNay, phaTu, tenPha, thuTuKhoi, tinSong, useBaoNghiSapToi, useCongNgay, useDaBiet,
  useGhiNhanhCuoiBuoi, useNhipNgay, useSoTienCong, useThoiTiet, useTinGioDen, tienCongXong, viecHomNay, type MaKhoi, type TongKetNgay,
} from "./du-lieu-hom-nay";
import { ThuTuDongNgay, TraLuong, type BuocDong } from "./cuoi-buoi";
import { GhiNhanh, GhiNhanhCuoiBuoi } from "./ghi-nhanh";
import { NhacNhanh } from "./nhac-nhanh";
import { NhipNgayKhoi } from "./nhip-ngay";
import { BaoGioDen, HopGuiGioDen, TrangThaiGioDen } from "./gio-den";
import { ThoiTietHomNay, ThoiTietNgayMai } from "./thoi-tiet";
import { leChu, theSatMep, voTrang } from "./khung-trang";
import { TickChamCong } from "./nhan-vien-cham-cong-form";
import { gioVietNam, ngayHien } from "./nhan-vien-hien-thi";

const mocGio = (ms: number) => new Date(ms).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" });
// Chuỗi thập phân backend ("0.8") chỉ đổi dấu chấm sang dấu phẩy, không đổi thành số.
const luong = (chuoi: string, donVi: string | null) => `${chuoi.replace(".", ",")}${donVi ? ` ${donVi}` : ""}`;
const tenKhoi: Record<MaKhoi, string> = {
  now: "Cần làm bây giờ", nguoi: "Người làm hôm nay", viec: "Việc giao hôm nay", nl: "Nguyên liệu", hq: "Hiệu quả hôm nay",
  tt: "Thời tiết ngày mai", ghi: "Ghi nhanh", cuoi: "Cuối buổi", nhip: "Nhịp ngày",
};

function Khoi({ ma, phu, children }: { ma: MaKhoi; phu?: ReactNode; children: ReactNode }) {
  const tieuDe = useId();
  return <section id={`s-${ma}`} aria-labelledby={tieuDe} className="min-w-0 scroll-mt-4">
    <Card className={theSatMep}>
      <CardHeader><CardTitle className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={tieuDe} className="text-lg font-semibold">{tenKhoi[ma]}</h2>
        {phu && <span className="text-sm font-normal text-muted-foreground">{phu}</span>}
      </CardTitle></CardHeader>
      <CardContent className="space-y-3">{children}</CardContent>
    </Card>
  </section>;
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
  const gioDen = useTinGioDen(ngay, true);
  // QLN-13: ghi nhanh chưa xong của ngày bán (cửa đọc cuối buổi, ADR-164 điểm 5) — cho dòng nhắc ở pha Cuối buổi.
  const ghiCuoi = useGhiNhanhCuoiBuoi(ngay);
  // QLN-15: nhịp ngày của ngày bán (ADR-165).
  const nhip = useNhipNgay(ngay);
  // QLN-14: phần tiền công chỉ cho phiên chủ quán; thời tiết mai và sổ tiền công cho dấu xong của các bước đóng ngày.
  const phien = usePhien();
  const laChuQuan = !!phien.data?.ok && phien.data.data.is_owner;
  const ttMai = useThoiTiet(ngay ? congNgay(ngay, 1) : undefined);
  const soTien = useSoTienCong(ngay, laChuQuan);
  const cacNguon = [tongQuan, hoSo, cong, baoNghi, viec, tongKet, gioDen, ghiCuoi, nhip, ttMai, ...(laChuQuan ? [soTien] : [])];
  const dangCapNhat = cacNguon.some((q) => q.isFetching);
  const docLai = () => cacNguon.forEach((q) => void q.refetch());

  if (!tongQuan.data) return <main className={`${voTrang} max-w-3xl space-y-4`}>
    <h1 className={`text-2xl font-semibold ${leChu}`}>Quản lý hôm nay</h1>
    <DocNguon q={tongQuan} ten="ngày bán">{() => null}</DocNguon>
    {tongQuan.isError && <Button variant="outline" className="min-h-11" onClick={docLai}>Đọc lại</Button>}
  </main>;

  const pha = phaTu(tongQuan.data.read_at);
  const ngayBan = tongQuan.data.sale_date;
  const nguoi = hoSo.data?.staff_profiles ?? [];
  const congSong = (cong.data?.attendance_days ?? []).filter((o) => o.cancelled_at === null && o.work_date === ngayBan);
  const baoNghiSong = (baoNghi.data?.leave_notices ?? []).filter((b) => b.cancelled_at === null);
  const viecNgay = viec.data ? viecHomNay(viec.data.assigned_tasks, ngayBan) : [];
  const supply = tongKet.data?.supply ?? [];
  const chuaTick = hoSo.data && cong.data ? nguoi.filter((n) => !congSong.some((o) => o.worker_person_id === n.person_id)).length : null;
  // Dấu xong chỉ khi có số backend; bước chưa có cửa đọc để null (dòng §2 của route).
  const buocDong: BuocDong[] = [
    { ma: "tick", nd: "Tick có đi làm cho từng người", sub: "kèm giờ đến nếu muốn", den: "#s-nguoi", xong: chuaTick === null ? null : chuaTick === 0 },
    { ma: "viec", nd: "Đánh dấu việc giao đã xong", sub: "việc chưa xong chuyển sang mai hay bỏ", den: "#s-viec",
      xong: viec.data ? viecNgay.every((v) => v.done) : null },
    { ma: "ghi", nd: "Xem lại ghi nhanh hôm nay", sub: "", den: "#s-cuoi", xong: ghiCuoi.data ? ghiCuoi.data.notes.length === 0 : null },
    ...(laChuQuan ? [{ ma: "luong", nd: "Điền tiền công", sub: "trước khi đếm két", den: "#tra-luong",
      xong: soTien.data ? tienCongXong(soTien.data, ngayBan) : null }] : []),
    { ma: "ket", nd: "Đếm két và đối soát ngày", sub: "xem ở Tổng kết ngày", den: "/chu-quan/tong-ket", xong: null },
    { ma: "nl", nd: "Ghi nguyên liệu nhập hôm nay", sub: "Khoản chi → Kho", den: "/chu-quan/khoan-chi", xong: null },
    { ma: "tt", nd: "Ghi thời tiết ngày mai", sub: "hiện ở việc giao ngày mai", den: "#s-tt", xong: ttMai.data ? ttMai.data.weather_day !== null : null },
    { ma: "min", nd: "Đặt số tối thiểu cho mai", sub: "bánh và người, ở Tổng quan", den: "/chu-quan", xong: null },
    { ma: "gui", nd: "Gửi giờ đến ngày mai", sub: "ở khối Người làm hôm nay", den: "#s-nguoi", xong: null },
  ];
  const dong = canLamBayGio({
    pha,
    chuaTick,
    baoNghiChuaXem: baoNghi.data ? baoNghiSong.filter((b) => b.acknowledged_at === null).length : null,
    canKiem: tongKet.data ? supply.filter((s) => s.check_reminder).length : null,
    viecChuaXong: viec.data ? viecNgay.filter((v) => !v.done).length : null,
    goiYMua: tongKet.data ? supply.filter((s) => s.suggested_quantity !== null && s.suggested_quantity !== "0").length : null,
    ghiChuaXong: ghiCuoi.data ? ghiCuoi.data.notes.length : null,
  });

  const khoi: Record<MaKhoi, ReactNode> = {
    now: <Khoi key="now" ma="now" phu={tenPha[pha]}>
      <p className="text-sm text-muted-foreground">Máy nhắc theo luật cố định, chủ quán quyết.</p>
      {dong.length === 0 ? <p>Chưa có việc cần làm ngay.</p> : <ul className="divide-y">{dong.map((d) => <li key={d.ma}
        className="flex min-h-11 items-center justify-between gap-3 py-2">
        <span>{d.chu}</span>
        <a href={`#s-${d.den}`} className="inline-flex min-h-11 items-center underline" aria-label={`Xem: ${d.chu}`}>Xem</a>
      </li>)}</ul>}
    </Khoi>,
    nguoi: <Khoi key="nguoi" ma="nguoi" phu={`ngày ${ngayHien(ngayBan)}`}>
      <NguoiLam ngay={ngayBan} hoSo={hoSo} cong={cong} gioDen={gioDen} baoNghi={baoNghiSong} />
      <h3 className="pt-2 text-base font-semibold">Bố trí trạm</h3>
      <p>Người đứng quầy không đi giao. Lúc vắng có thể cho một người đi giao — người đứng quầy gánh trạm của người ấy.</p>
      <h3 className="pt-2 text-base font-semibold">Báo nghỉ sắp tới</h3>
      <DocNguon q={baoNghi} ten="báo nghỉ">{() => <BaoNghiSapToi ds={baoNghiSong} />}</DocNguon>
    </Khoi>,
    viec: <Khoi key="viec" ma="viec" phu={<Link href="/chu-quan/giao-viec" className="inline-flex min-h-11 items-center underline">Giao việc</Link>}>
      <ThoiTietHomNay ngayBan={ngayBan} />
      <DocNguon q={viec} ten="việc giao">{() => viecNgay.length === 0 ? <p>Không có việc nào hạn hôm nay.</p>
        : <ul className="divide-y">{viecNgay.map((v) => <li key={v.assigned_task_id} className="space-y-1 py-2">
          <p className="font-medium">{v.content}</p>
          <p className="text-sm text-muted-foreground">{v.assignee_name} · hạn {gioVietNam(v.due_at!)} · {v.done ? "Đã xong" : "Chưa xong"}</p>
        </li>)}</ul>}</DocNguon>
      <NhacNhanh />
    </Khoi>,
    ghi: <Khoi key="ghi" ma="ghi" phu="chỉ chủ quán · nhắc lại cuối buổi">
      <GhiNhanh ngayBan={ngayBan} />
    </Khoi>,
    cuoi: <Khoi key="cuoi" ma="cuoi" phu="sau 11:00">
      <ThuTuDongNgay buoc={buocDong} />
      <GhiNhanhCuoiBuoi ngayBan={ngayBan} />
      <div id="tra-luong" className="scroll-mt-4"><TraLuong ngayBan={ngayBan} laChuQuan={laChuQuan} /></div>
    </Khoi>,
    nl: <Khoi key="nl" ma="nl" phu={<Link href="/chu-quan/khoan-chi" className="inline-flex min-h-11 items-center underline">Mở Kho</Link>}>
      <DocNguon q={tongKet} ten="nguyên liệu">{(data) => <NguyenLieu data={data} />}</DocNguon>
    </Khoi>,
    tt: <Khoi key="tt" ma="tt" phu="chủ quán tự ghi">
      <ThoiTietNgayMai ngayBan={ngayBan} />
    </Khoi>,
    nhip: <Khoi key="nhip" ma="nhip" phu="máy tính từ đơn đã bán">
      <DocNguon q={nhip} ten="nhịp ngày">{(data) => <NhipNgayKhoi data={data} lucNay={pha === "dang" ? tongQuan.data.read_at : null} />}</DocNguon>
    </Khoi>,
    hq: <Khoi key="hq" ma="hq" phu="máy đếm, không xếp hạng">
      <DocNguon q={tongKet} ten="số máy đếm">{(data) => <HieuQua data={data} />}</DocNguon>
    </Khoi>,
  };

  return <main className={`${voTrang} max-w-3xl space-y-4`}>
    <header className={`flex flex-wrap items-center justify-between gap-3 ${leChu}`}>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Quản lý hôm nay</h1>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="secondary" data-pha={pha}>{tenPha[pha]}</Badge>
          <span>Ngày bán {ngayHien(ngayBan)} · đọc lúc {mocGio(tongQuan.dataUpdatedAt)}</span>
        </p>
      </div>
      <Button variant="outline" className="min-h-11" disabled={dangCapNhat} onClick={docLai}>Đọc lại</Button>
    </header>
    {dangCapNhat && <p role="status" className={`text-sm text-muted-foreground ${leChu}`}>Đang cập nhật…</p>}
    {tongQuan.isError && <Alert role="alert"><AlertDescription>
      <p>Chưa đọc lại được ngày bán. {loiDocHomNay(tongQuan.error)}</p>
      <p>Đang giữ bản đọc lúc {mocGio(tongQuan.dataUpdatedAt)}.</p>
    </AlertDescription></Alert>}
    <BaoGioDen ds={gioDen.data?.arrival_notices} />
    <div data-thu-tu={thuTuKhoi[pha].join(",")} className="space-y-4">{thuTuKhoi[pha].map((ma) => khoi[ma])}</div>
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
    <p className="text-sm text-muted-foreground">Chủ quán gửi giờ đến qua hộp tin → người ấy bấm xác nhận → chủ quán tick có đi làm. Xác nhận không thay ô có đi làm.</p>
    {hoSo.data && <HopGuiGioDen ngayBan={ngay} nguoi={hoSo.data.staff_profiles} baoNghi={baoNghi} bao={bao} />}
    {thongBao && <p role="status">{thongBao}</p>}
    <DocNguon q={gioDen} ten="tin giờ đến">{() => null}</DocNguon>
    <DocNguon q={hoSo} ten="người làm">{(hs) => <DocNguon q={cong} ten="chấm công">{(c) => hs.staff_profiles.length === 0
      ? <p>Chưa có người làm.</p>
      : <ul className="divide-y">{hs.staff_profiles.map((n) => {
        const o = c.attendance_days.find((x) => x.worker_person_id === n.person_id && x.cancelled_at === null && x.work_date === ngay);
        return <li key={n.person_id} className="space-y-2 py-2">
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
            <span className="font-medium">{n.display_name}</span>
            {o ? <span>Có đi làm{o.arrived_at ? ` · đến ${gioVietNam(o.arrived_at)}` : ""}</span>
              : mo !== n.person_id && <Button variant="outline" className="min-h-11" aria-label={`Tick có đi làm ${n.display_name} hôm nay`}
                onClick={() => { bao(""); setMo(n.person_id); }}>Tick có đi làm</Button>}
          </div>
          {gioDen.data && <TrangThaiGioDen ten={n.display_name} ngay={ngay} tin={tinNgay.get(n.person_id)} bao={bao} />}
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

function NguyenLieu({ data }: { data: TongKetNgay }) {
  if (data.supply.length === 0) return <p>Chưa có nguyên liệu nào đang dùng.</p>;
  const canKiem = data.supply.filter((s) => s.check_reminder);
  const daDung = data.supply.filter((s) => s.used_in_period !== "0");
  const canMua = data.supply.filter((s) => s.suggested_quantity !== null && s.suggested_quantity !== "0");
  return <div className="grid gap-3 sm:grid-cols-3">
    <div role="group" aria-label="Đủ hôm nay?" className="space-y-1 rounded-lg border p-3">
      <h3 className="font-semibold">Đủ hôm nay?</h3>
      {canKiem.length === 0 ? <p className="text-sm">Không thứ nào cần kiểm tra.</p>
        : <><p className="text-sm font-medium text-destructive">Cần kiểm tra</p>
          <ul className="text-sm">{canKiem.map((s) => <li key={s.supply_item_id}>{s.name} · còn {luong(s.balance, s.purchase_unit)}</li>)}</ul></>}
    </div>
    <div role="group" aria-label="Đã dùng" className="space-y-1 rounded-lg border p-3">
      <h3 className="font-semibold">Đã dùng</h3>
      {daDung.length === 0 ? <p className="text-sm">Chưa ghi dùng hôm nay.</p>
        : <ul className="text-sm">{daDung.map((s) => <li key={s.supply_item_id}>{s.name} · {luong(s.used_in_period, s.purchase_unit)}</li>)}</ul>}
    </div>
    <div role="group" aria-label="Mai cần mua" className="space-y-1 rounded-lg border p-3">
      <h3 className="font-semibold">Mai cần mua</h3>
      <p className="text-sm text-muted-foreground">Gợi ý, chủ quán quyết.</p>
      {canMua.length === 0 ? <p className="text-sm">Chưa có gợi ý mua.</p>
        : <ul className="text-sm">{canMua.map((s) => <li key={s.supply_item_id}>{s.name} · {luong(s.suggested_quantity!, s.purchase_unit)}</li>)}</ul>}
    </div>
  </div>;
}

function HieuQua({ data }: { data: TongKetNgay }) {
  const nay = data.current;
  return <>
    <p>{nay.people} người · {nay.order_count} đơn</p>
    {nay.staff.length === 0 ? <p>Chưa có ai đi làm hôm nay.</p>
      : <ul className="divide-y">{nay.staff.map((n) => <li key={n.person_id} className="py-2">
        <p className="font-medium">{n.display_name}</p>
        <p className="text-sm text-muted-foreground">{n.counter_orders} đơn ở quầy · {n.deliveries} lần giao · {n.cancellations} lần huỷ · {n.refunds} lần hoàn</p>
      </li>)}</ul>}
    <p className="text-sm text-muted-foreground">Đánh giá và ghi chú ở trang Nhân viên, chỉ chủ quán xem.</p>
  </>;
}
