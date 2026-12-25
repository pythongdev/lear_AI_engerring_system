"use client";
// QLN-17 (work/backlog_done/backlog-quan-ly-ngay.md): tám phần của bản thiết kế
// docs/product/4-fe/thiet_ke/styke/quan-ly-ngay-ui-ux-pro-max.html mà trang thật còn thiếu (phần 1, 2 đã bỏ ở T-551) — chủ repo 2026-12-20
// *"hãy làm đúng như thiết kế"*. Khối chỉ bày số backend trả; trình duyệt chỉ đếm dòng, so ngưỡng ngày đủ và nhóm
// việc theo giờ hạn — không cộng tiền hay lượng. Ghi xong chỉ làm mất hiệu lực rồi đọc lại (ADR-102).

import { useRef, useState } from "react";
import { Bell, Check, Clock, CloudRain, Eye, NotebookPen, Package, Send, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import { loiGiaoViec, useDanhDau } from "./du-lieu-giao-viec";
import {
  neoKhoi, nhomViec, type BieuTuong, type DongCanLam, type LoaiDong,
  type NhomViec, type TinGioDen, type TongKetNgay, type ViecNgay,
} from "./du-lieu-hom-nay";
import { dinhDangTien } from "./khoi-doanh-thu-ky";
import { loiDanhGiaGhiChu, useAnDanhGia, useDanhGia, useSuaDanhGia, useThemDanhGia, type DanhGia } from "./nhan-vien-danh-gia-du-lieu";
import { gioVietNam } from "./nhan-vien-hien-thi";


// ---- (3) Cần làm bây giờ: biểu tượng (luôn kèm chữ), câu chính, dòng phụ, nút dẫn tới chỗ làm. ----
const BIEU: Record<BieuTuong, typeof Bell> = { chuong: Bell, hop: Package, nguoi: User, may: CloudRain, "dong-ho": Clock, ghi: NotebookPen };
const MAU: Record<LoaiDong, string> = {
  canh: "bg-brand-soft text-brand-soft-foreground", tin: "bg-muted text-foreground",
};
export function DanhSachCanLam({ dong }: { dong: DongCanLam[] }) {
  if (dong.length === 0) return <p>Chưa có việc cần làm ngay.</p>;
  return <ul className="divide-y rounded-xl border">{dong.map((d) => {
    const Hinh = BIEU[d.bieu];
    return <li key={d.ma} data-loai={d.loai} className="flex min-h-11 items-center gap-3 p-3">
      <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${MAU[d.loai]}`}><Hinh aria-hidden="true" className="size-4" /></span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{d.chu}</p>
        {d.phu && <p className="text-sm text-muted-foreground">{d.phu}</p>}
      </div>
      <a href={neoKhoi[d.den]} className="inline-flex min-h-11 shrink-0 items-center px-2 font-semibold text-primary underline-offset-4 hover:underline"
        aria-label={`${d.nut}: ${d.chu}`}>{d.nut}</a>
    </li>;
  })}</ul>;
}

// ---- (5) Thẻ người làm: giờ hẹn, ba bước *Đã gửi · Đã xác nhận · Có đi làm*, nút trong thẻ. ----
type Buoc = { xong: boolean; cho: boolean; Hinh: typeof Bell; chu: string; phu: string };
export function cacBuoc(tin: TinGioDen | undefined, den: { arrived_at: string | null } | undefined): Buoc[] {
  return [
    tin ? { xong: true, cho: false, Hinh: Send, chu: "Đã gửi", phu: gioVietNam(tin.sent_at) }
      : { xong: false, cho: false, Hinh: Send, chu: "Chưa gửi", phu: "giờ đến" },
    tin?.confirmed_at ? { xong: true, cho: false, Hinh: Check, chu: "Đã xác nhận", phu: gioVietNam(tin.confirmed_at) }
      : tin ? { xong: false, cho: true, Hinh: Eye, chu: "Chưa xác nhận", phu: "báo bạn mỗi giờ" }
        : { xong: false, cho: false, Hinh: Clock, chu: "Chưa xác nhận", phu: "chưa có tin" },
    den ? { xong: true, cho: false, Hinh: Check, chu: "Có đi làm", phu: den.arrived_at ? `đến ${gioVietNam(den.arrived_at)}` : "đã tick" }
      : { xong: false, cho: false, Hinh: User, chu: "Chưa tick", phu: "chưa tới" },
  ];
}
export function BaBuoc({ ten, buoc }: { ten: string; buoc: Buoc[] }) {
  return <ul aria-label={`Ba bước của ${ten}`} className="grid grid-cols-3 gap-2">{buoc.map((b) => <li key={b.chu}
    data-xong={b.xong || undefined}
    className={`flex gap-1 rounded-lg p-2 text-sm ${b.xong ? "bg-success/10 text-success" : b.cho ? "bg-brand-soft text-brand-soft-foreground" : "bg-muted text-muted-foreground"}`}>
    <b.Hinh aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
    <span className="min-w-0"><b className="block">{b.chu}</b>{b.phu}</span>
  </li>)}</ul>;
}
/** Đầu thẻ: chữ cái tên, tên, giờ hẹn đến lấy từ tin giờ đến (chưa gửi thì không có giờ hẹn). */
export function DauTheNguoi({ ten, hen, henVe }: { ten: string; hen: string | null; henVe?: string | null }) {
  const chu = (ten.trim().split(/\s+/).pop() ?? ten).charAt(0).toUpperCase();
  return <div className="flex items-center gap-3">
    <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted font-semibold">{chu}</span>
    <b className="min-w-0 flex-1 text-base">{ten}</b>
    {hen && <span className="text-right"><strong className="block text-xl tabular-nums">{hen}</strong>
      <small className="text-sm text-muted-foreground">giờ hẹn đến{henVe && `, về ${henVe}`}</small></span>}
  </div>;
}

// ---- (6) Việc giao: ô tick ngay trên trang, chia nhóm theo lúc. ----
const TEN_NHOM = (quiet: string | null): Record<NhomViec, string> => ({
  truoc: "Trước giờ mở", ban: "Trong giờ bán", vang: `Lúc vắng · sau ${quiet ?? ""}`,
});
export function ViecGiaoTick({ viec, quietFrom }: { viec: ViecNgay[]; quietFrom: string | null }) {
  if (viec.length === 0) return <p>Không có việc nào hạn hôm nay.</p>;
  const ten = TEN_NHOM(quietFrom);
  const nhom = (["truoc", "ban", "vang"] as NhomViec[]).map((n) => ({ n, ds: viec.filter((v) => nhomViec(v.due_at!, quietFrom) === n) }))
    .filter((g) => g.ds.length > 0);
  return <div className="space-y-3">{nhom.map((g) => <section key={g.n} aria-label={ten[g.n]} className="space-y-2">
    <p className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">{g.n === "vang" && <Clock aria-hidden="true" className="size-4" />}{ten[g.n]}</p>
    <ul className="space-y-2">{g.ds.map((v) => <DongViec key={v.assigned_task_id} v={v} vang={g.n === "vang"} />)}</ul>
  </section>)}</div>;
}
function DongViec({ v, vang }: { v: ViecNgay; vang: boolean }) {
  const danhDau = useDanhDau(v.assigned_task_id);
  const [loi, setLoi] = useState("");
  const chot = useRef(false);
  async function doi(xong: boolean) {
    if (chot.current) return;
    chot.current = true; setLoi("");
    try {
      const r = await danhDau.mutateAsync({ mark: xong ? "done" : "undone" });
      if (!r.ok) setLoi(loiGiaoViec(r.failure));
    } finally { chot.current = false; }
  }
  return <li className={`rounded-xl border p-3 ${vang ? "bg-muted/50" : ""}`}>
    <label className="flex min-h-11 items-center gap-3">
      <Checkbox checked={v.done} disabled={danhDau.isPending} aria-label={`Đánh dấu xong: ${v.content}`}
        className="size-6" onCheckedChange={(c) => void doi(c === true)} />
      <span className="min-w-0 flex-1">
        <b className="block">{v.content}</b>
        <small className="text-sm text-muted-foreground">{v.assignee_name} · hạn <span className="tabular-nums">{gioVietNam(v.due_at!)}</span> hôm nay</small>
      </span>
      {v.done && <Badge variant="secondary" className="text-sm bg-success/10 text-success">✓ Xong</Badge>}
    </label>
    {loi && <p role="alert" className="pt-2 text-sm text-destructive">{loi}</p>}
  </li>;
}

// ---- (8) Hiệu quả: thẻ từng người, ba con số và đánh giá hôm nay (Tốt · Đạt · Cần cố gắng), chỉ chủ quán. ----
type Nguoi = TongKetNgay["current"]["staff"][number];
export function TheHieuQua({ n, viec, den, ngayBan, laChuQuan }: {
  n: Nguoi; viec: { xong: number; tong: number }; den: string | null; ngayBan: string; laChuQuan: boolean;
}) {
  const viecChu = `${viec.xong}/${viec.tong}`;
  const so: [string, string][] = n.counter_orders > 0
    ? [[String(n.counter_orders), "đơn ghi khi đứng quầy"], [`${n.cancellations} · ${n.refunds}`, "huỷ · hoàn tiền"], [viecChu, "việc giao xong"]]
    : [[viecChu, "việc giao xong"], [den ? gioVietNam(den) : "—", "giờ đến"], [String(n.deliveries), "lần đi giao"]];
  return <li className="space-y-3 rounded-xl border p-3">
    <b className="block">{n.display_name}</b>
    <div className="grid grid-cols-3 gap-2">{so.map(([v, l]) => <div key={l} className="rounded-lg bg-muted p-2">
      <strong className="block text-xl tabular-nums">{v}</strong><span className="text-sm text-muted-foreground">{l}</span></div>)}</div>
    {laChuQuan && <DanhGiaHomNay worker={n.person_id} ten={n.display_name} ngayBan={ngayBan} />}
  </li>;
}
const MUC: { ma: DanhGia["rating_code"]; ten: string }[] = [{ ma: "good", ten: "Tốt" }, { ma: "ok", ten: "Đạt" }, { ma: "needs_work", ten: "Cần cố gắng" }];
function DanhGiaHomNay({ worker, ten, ngayBan }: { worker: number; ten: string; ngayBan: string }) {
  const q = useDanhGia(worker, "day");
  const hienCo = q.data?.staff_reviews.find((r) => r.period_start_date === ngayBan && r.hidden_at === null);
  const them = useThemDanhGia(worker);
  const sua = useSuaDanhGia(worker, hienCo?.staff_review_id ?? 0);
  const an = useAnDanhGia(worker, hienCo?.staff_review_id ?? 0);
  const [loi, setLoi] = useState("");
  const chot = useRef(false);
  const ban = them.isPending || sua.isPending || an.isPending || q.isPending;
  async function chon(ma: DanhGia["rating_code"]) {
    if (chot.current) return;
    chot.current = true; setLoi("");
    try {
      // Bấm lại mức đang chọn là bỏ chọn (bản thiết kế) — ẩn đánh giá hôm nay, có vết.
      const r = !hienCo ? await them.mutateAsync({ worker_person_id: worker, period_code: "day", period_start_date: ngayBan, rating_code: ma, remark: null })
        : hienCo.rating_code === ma ? await an.mutateAsync({})
          : await sua.mutateAsync({ rating_code: ma, remark: hienCo.remark });
      if (!r.ok) setLoi(loiDanhGiaGhiChu(r.failure));
    } finally { chot.current = false; }
  }
  return <>
    <div role="group" aria-label={`Đánh giá hôm nay của ${ten}`} className="grid grid-cols-3 gap-2">
      {MUC.map((m) => <Button key={m.ma} type="button" variant="outline" aria-pressed={hienCo?.rating_code === m.ma} disabled={ban}
        className="min-h-11 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground dark:aria-pressed:bg-primary dark:aria-pressed:text-primary-foreground" onClick={() => void chon(m.ma)}>{m.ten}</Button>)}
    </div>
    {q.isError && <p role="alert" className="text-sm text-destructive">Chưa đọc được đánh giá. {loiDanhGiaGhiChu(q.error, true)}</p>}
    {loi && <p role="alert" className="text-sm text-destructive">{loi}</p>}
  </>;
}
