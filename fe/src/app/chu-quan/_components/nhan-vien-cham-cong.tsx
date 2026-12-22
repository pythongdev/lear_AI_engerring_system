"use client";

import { useId, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DongDanhSachDiDong, useDuoiSm } from "@/components/shared/dong-danh-sach-di-dong";
import { gioVietNam, ngayHien, ngayVietNam, type HoSo } from "./nhan-vien-hien-thi";
import { loiChamCong, useChamCongThang } from "./nhan-vien-cham-cong-du-lieu";
import { HuyChamCong, TickChamCong } from "./nhan-vien-cham-cong-form";

const hopLe = (value: string | null): value is string => value !== null && /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(value);
function doiThang(thang: string, buoc: number) {
  const [y, m] = thang.split("-").map(Number);
  const moc = y * 12 + m - 1 + buoc;
  return `${String(Math.floor(moc / 12)).padStart(4, "0")}-${String(moc % 12 + 1).padStart(2, "0")}`;
}
function soNgay(thang: string) {
  const [y, m] = thang.split("-").map(Number);
  return m === 2 ? (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31;
}
export function ChamCongThang({ nguoi }: { nguoi: HoSo }) {
  const params = useSearchParams();
  const router = useRouter();
  const homNay = ngayVietNam(new Date());
  const raw = params.get("thang");
  const thang = hopLe(raw) ? raw : homNay.slice(0, 7);
  function chuyen(buoc: number) {
    const next = new URLSearchParams(params.toString());
    next.set("thang", doiThang(thang, buoc));
    router.replace(`/chu-quan/nhan-vien?${next}`, { scroll: false });
  }
  // Đổi người/tháng bỏ nháp của lịch cũ, nhưng bộ lọc chỉ có một nguồn là URL.
  return <LichChamCong key={`${nguoi.person_id}-${thang}`} nguoi={nguoi} thang={thang} homNay={homNay} chuyen={chuyen} />;
}
function LichChamCong({ nguoi, thang, homNay, chuyen }: { nguoi: HoSo; thang: string; homNay: string; chuyen: (buoc: number) => void }) {
  const id = useId();
  const duoiSm = useDuoiSm();
  const heading = useRef<HTMLHeadingElement>(null);
  const [tick, setTick] = useState<string | null>(null);
  const [thongBao, bao] = useState("");
  const from = `${thang}-01`, cuoi = soNgay(thang), to = `${thang}-${cuoi}`;
  const q = useChamCongThang(from, to, nguoi.person_id);
  const dau = (new Date(`${from}T00:00:00Z`).getUTCDay() + 6) % 7;
  const tuan = Array.from({ length: Math.ceil((dau + cuoi) / 7) }, (_, w) => Array.from({ length: 7 }, (_, d) => w * 7 + d - dau + 1));
  // Một nguồn cho ô ngày của bảng (từ sm) và dòng ngày của danh sách (dưới sm, NV-15 / ADR-152 điểm 10).
  function ngay(day: number) {
    const date = `${thang}-${String(day).padStart(2, "0")}`;
    const rows = q.data?.attendance_days.filter((o) => o.work_date === date) ?? [];
    // Phiếu NV-10 yêu cầu ô sống trước, giữ thứ tự backend trong từng nhóm.
    const song = rows.filter((o) => o.cancelled_at === null), huy = rows.filter((o) => o.cancelled_at !== null);
    const so = <time dateTime={date} aria-current={date === homNay ? "date" : undefined}>{day}</time>;
    const o = [...song, ...huy].map((o) => <div key={o.attendance_day_id} className="space-y-2 rounded-md border bg-card p-2">
      {o.cancelled_at === null ? <><p className="font-medium">Có đi làm</p>{o.arrived_at && <p>{gioVietNam(o.arrived_at)}</p>}</>
        : <><p className="text-muted-foreground">Đã huỷ</p><p className="whitespace-pre-wrap">{o.cancel_note}</p><p>Người huỷ: {o.cancelled_by_name}</p></>}
      <HuyChamCong o={o} bao={bao} tieuDe={heading} />
    </div>);
    const tickNgay = song.length === 0 && date <= homNay ? (tick === date
      ? <TickChamCong nguoi={nguoi.person_id} ten={nguoi.display_name} ngay={date} bao={bao} dong={() => setTick(null)} />
      : <Button variant="outline" className="h-auto min-h-11 whitespace-normal" aria-label={`Tick có đi làm ${nguoi.display_name} ngày ${ngayHien(date)}`}
        onClick={() => { bao(""); setTick(date); }}>Tick có đi làm</Button>) : null;
    return { date, so, o, tickNgay };
  }
  return <section aria-labelledby={id} className="min-w-0 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 id={id} ref={heading} tabIndex={-1} className="text-base font-semibold">Chấm công · Tháng {thang.slice(5)}/{thang.slice(0, 4)}</h3>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={thang === "0001-01"} onClick={() => chuyen(-1)}>Tháng trước</Button>
        <Button variant="outline" disabled={thang === "9999-12"} onClick={() => chuyen(1)}>Tháng sau</Button>
        <Button variant="outline" disabled={q.isFetching} onClick={() => void q.refetch()}>Đọc lại chấm công</Button>
      </div>
    </div>
    <p className="text-sm text-muted-foreground">Muốn sửa giờ đến, hãy huỷ ô công rồi tick lại.</p>
    {thongBao && <p role="status">{thongBao}</p>}
    {q.isPending && <p role="status">{q.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc chấm công…"}</p>}
    {q.isFetching && !q.isPending && <p role="status" className="text-sm text-muted-foreground">Đang cập nhật…</p>}
    {q.isError && <Alert role="alert"><AlertDescription>
      <p>{loiChamCong(q.error, true)}</p>
      {q.data && <p>Đang giữ bản đọc trước, lúc {new Date(q.dataUpdatedAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}.</p>}
    </AlertDescription></Alert>}
    {q.data && duoiSm && <ul aria-label="Lịch chấm công tháng" className="rounded-lg border px-3">
      {Array.from({ length: cuoi }, (_, i) => i + 1).map((day) => {
        const { date, so, o, tickNgay } = ngay(day);
        const thu = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"][new Date(`${date}T00:00:00Z`).getUTCDay()];
        return <DongDanhSachDiDong key={date} tieuDe={<span aria-label={`Ngày ${ngayHien(date)}`}>{thu}, {so}/{thang.slice(5)}</span>}
          hanhDong={tickNgay ?? undefined}>{o.length > 0 ? <div className="space-y-2">{o}</div> : undefined}</DongDanhSachDiDong>;
      })}
    </ul>}
    {q.data && !duoiSm && <div role="region" aria-label="Lịch chấm công, cuộn ngang để xem đủ tuần" tabIndex={0}
      className="max-w-full overflow-x-auto rounded-lg border focus-visible:outline-2 focus-visible:outline-ring">
      <Table aria-label="Lịch chấm công tháng" className="min-w-[1050px] table-fixed">
        <TableHeader><TableRow>{["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"].map((thu) => <TableHead key={thu} scope="col">{thu}</TableHead>)}</TableRow></TableHeader>
        <TableBody>{tuan.map((days, i) => <TableRow key={i}>{days.map((day, j) => {
          if (day < 1 || day > cuoi) return <TableCell key={j} />;
          const { date, so, o, tickNgay } = ngay(day);
          return <TableCell key={j} className="whitespace-normal align-top">
            <section aria-label={`Ngày ${ngayHien(date)}`} className="min-h-32 space-y-3 break-words p-1">
              <h4 className="font-semibold">{so}</h4>
              {o}
              {tickNgay}
            </section>
          </TableCell>;
        })}</TableRow>)}</TableBody>
      </Table>
    </div>}
  </section>;
}
