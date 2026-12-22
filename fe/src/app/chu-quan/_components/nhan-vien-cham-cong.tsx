"use client";

import { useId, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { gioVietNam, ngayVietNam, type HoSo } from "./nhan-vien-hien-thi";
import { chuSoCong, loiChamCong, useChamCongThang } from "./nhan-vien-cham-cong-du-lieu";
import { NutOCong } from "./nhan-vien-o-cong";

const hopLe = (value: string | null): value is string => value !== null && /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(value);
const thangDau = "0001-01", thangCuoi = "9999-12";
function doiThang(thang: string, buoc: number) {
  const [y, m] = thang.split("-").map(Number);
  const moc = y * 12 + m - 1 + buoc;
  return `${String(Math.floor(moc / 12)).padStart(4, "0")}-${String(moc % 12 + 1).padStart(2, "0")}`;
}
function soNgay(thang: string) {
  const [y, m] = thang.split("-").map(Number);
  return m === 2 ? (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31;
}

// NV2-05 (ADR-172 điểm 7): lưới bảy cột ở mọi bề rộng, mỗi ngày một nút mở ngăn ô công của ngày ấy. Tháng và người có một nguồn
// là URL; đổi tháng không dựng lại khối nên focus ở lại nút điều hướng.
export function ChamCongThang({ nguoi }: { nguoi: HoSo }) {
  const id = useId();
  const params = useSearchParams();
  const router = useRouter();
  const nutTruoc = useRef<HTMLButtonElement>(null), nutSau = useRef<HTMLButtonElement>(null);
  const homNay = ngayVietNam(new Date());
  const raw = params.get("thang");
  const thang = hopLe(raw) ? raw : homNay.slice(0, 7);
  // Lời báo thuộc tháng đã ghi; sang tháng khác thì thôi hiện.
  const [bao, setBao] = useState({ thang, chu: "" });
  const [nam, soThang] = thang.split("-");
  const from = `${thang}-01`, cuoi = soNgay(thang), to = `${thang}-${cuoi}`;
  const q = useChamCongThang(from, to, nguoi.person_id);
  const cotDau = (new Date(`${from}T00:00:00Z`).getUTCDay() + 6) % 7 + 1;
  function chuyen(buoc: number) {
    const moi = doiThang(thang, buoc);
    const next = new URLSearchParams(params.toString());
    next.set("thang", moi);
    router.replace(`/chu-quan/nhan-vien?${next}`, { scroll: false });
    // Nút sắp tắt ở biên thì đưa focus sang nút còn bật, không để rơi khỏi ngăn.
    if (moi === thangDau) nutSau.current?.focus();
    if (moi === thangCuoi) nutTruoc.current?.focus();
  }
  function oNgay(so: number) {
    const ngay = `${thang}-${String(so).padStart(2, "0")}`;
    const rows = q.data!.attendance_days.filter((o) => o.work_date === ngay);
    const song = rows.find((o) => o.cancelled_at === null), huy = rows.filter((o) => o.cancelled_at !== null);
    const gio = song?.arrived_at ? gioVietNam(song.arrived_at) : null;
    const chuaToi = ngay > homNay;
    const [dau, doc, kieu] = song ? [gio ?? "có", `có đi làm${gio ? ` ${gio}` : ""}`, "border-success bg-success/10 hover:bg-success/20 dark:border-success dark:bg-success/20 dark:hover:bg-success/30"]
      : huy.length ? ["huỷ", "ô đã huỷ", "border-dashed border-destructive text-destructive dark:border-destructive"]
      : [chuaToi ? "" : "–", chuaToi ? "chưa tới" : "chưa ghi nhận", ""];
    return <NutOCong key={ngay} nguoi={nguoi} o={song} huy={huy} ngay={ngay} homNay={homNay} bao={(chu) => setBao({ thang, chu })}
      nhan={`Ngày ${ngay.slice(8)}/${soThang}: ${doc}`}
      chu={<><time dateTime={ngay} className="font-semibold">{so}</time><span className={!song && huy.length ? "line-through" : undefined}>{dau}</span></>}
      nut={{ variant: "outline", disabled: chuaToi, "aria-current": ngay === homNay ? "date" : undefined,
        style: so === 1 ? { gridColumnStart: cotDau } : undefined,
        className: `h-auto min-h-13 w-full min-w-0 flex-col gap-0 px-0 py-1 leading-5 font-normal ${kieu} ${ngay === homNay ? "ring-2 ring-foreground" : ""}` }} />;
  }
  return <section aria-labelledby={id} className="min-w-0 space-y-3">
    <div className="flex items-center justify-between gap-2">
      <Button ref={nutTruoc} variant="outline" size="icon" className="size-11" aria-label="Tháng trước" disabled={thang === thangDau} onClick={() => chuyen(-1)}><ChevronLeft aria-hidden="true" /></Button>
      <h3 id={id} tabIndex={-1} className="min-w-0 text-center text-base font-semibold">Chấm công · Tháng {soThang}/{nam}</h3>
      <Button ref={nutSau} variant="outline" size="icon" className="size-11" aria-label="Tháng sau" disabled={thang === thangCuoi} onClick={() => chuyen(1)}><ChevronRight aria-hidden="true" /></Button>
    </div>
    {bao.chu && bao.thang === thang && <p role="status">{bao.chu}</p>}
    {q.isPending && <p role="status">{q.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc chấm công…"}</p>}
    {q.isFetching && !q.isPending && <p role="status" className="text-sm text-muted-foreground">Đang cập nhật…</p>}
    {q.isError && <Alert role="alert"><AlertDescription>
      <p>{loiChamCong(q.error, true)}</p>
      {q.data && <p>Đang giữ bản đọc trước, lúc {new Date(q.dataUpdatedAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}.</p>}
    </AlertDescription></Alert>}
    {q.data && <>
      <p>{chuSoCong(q.data.attendance_days)}</p>
      <div role="group" aria-label={`Lịch chấm công tháng ${soThang}/${nam}`} className="grid grid-cols-7 gap-1">
        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((thu) => <span key={thu} aria-hidden="true" className="text-center text-sm text-muted-foreground">{thu}</span>)}
        {Array.from({ length: cuoi }, (_, i) => oNgay(i + 1))}
      </div>
    </>}
    <p className="text-sm text-muted-foreground">Chạm một ngày để tick hoặc huỷ ô công ngày ấy. Muốn sửa giờ đến, hãy huỷ ô công rồi tick lại. Dấu – là chưa ghi nhận, không có nghĩa là nghỉ.</p>
    <Button variant="outline" className="min-h-11" disabled={q.isFetching} onClick={() => void q.refetch()}>Đọc lại chấm công</Button>
  </section>;
}
