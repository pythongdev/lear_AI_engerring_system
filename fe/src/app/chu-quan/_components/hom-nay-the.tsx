"use client";
// QLN-17 (work/backlog_done/backlog-quan-ly-ngay.md): tám phần của bản thiết kế
// docs/product/4-fe/thiet_ke/styke/quan-ly-ngay-ui-ux-pro-max.html mà trang thật còn thiếu — chủ repo 2026-12-20
// *"hãy làm đúng như thiết kế"*. Khối chỉ bày số backend trả; trình duyệt chỉ đếm dòng, so ngưỡng ngày đủ và nhóm
// việc theo giờ hạn — không cộng tiền hay lượng. Ghi xong chỉ làm mất hiệu lực rồi đọc lại (ADR-102).

import { useEffect, useRef, useState } from "react";
import { Bell, Check, Clock, CloudRain, Eye, NotebookPen, Package, Send, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import { loiGiaoViec, useDanhDau } from "./du-lieu-giao-viec";
import {
  doDaiThanh, mucDu, nhomViec, tenMucDu, type BieuTuong, type DongCanLam, type LoaiDong, type MaKhoi, type MucDu,
  type NhomViec, type Pha, type TinGioDen, type TongKetNgay, type ViecNgay,
} from "./du-lieu-hom-nay";
import { dinhDangTien } from "./khoi-doanh-thu-ky";
import { loiDanhGiaGhiChu, useAnDanhGia, useDanhGia, useSuaDanhGia, useThemDanhGia, type DanhGia } from "./nhan-vien-danh-gia-du-lieu";
import { gioVietNam } from "./nhan-vien-hien-thi";

const soThap = (chuoi: string) => chuoi.replace(".", ",");
const luong = (chuoi: string, donVi: string | null) => `${soThap(chuoi)}${donVi ? ` ${donVi}` : ""}`;

// ---- (1) Bốn ô số đầu trang: mỗi ô dẫn tới khối của nó. ----
export type OSo = { nhan: string; so: string; phu: string; den: MaKhoi };
export function TheSoDau({ o }: { o: OSo[] }) {
  return <nav aria-label="Tóm tắt hôm nay" className="grid grid-cols-2 gap-2 max-sm:px-3">
    {o.map((x, i) => <a key={x.nhan} href={`#s-${x.den}`}
      className={`flex min-h-11 flex-col gap-1 rounded-xl border bg-card p-3 text-card-foreground no-underline ${i === 0 ? "border-brand" : ""}`}>
      <span className="text-sm text-muted-foreground">{x.nhan}</span>
      <strong className="text-xl font-semibold tabular-nums">{x.so}</strong>
      <small className="text-sm text-muted-foreground">{x.phu}</small>
    </a>)}
  </nav>;
}

// ---- (2) Dải chip nhảy tới khối, khối đang xem có aria-current. ----
const CHIP: { ma: MaKhoi; ten: string }[] = [
  { ma: "now", ten: "Bây giờ" }, { ma: "nhip", ten: "Nhịp ngày" }, { ma: "nguoi", ten: "Người làm" }, { ma: "nl", ten: "Nguyên liệu" },
  { ma: "viec", ten: "Việc giao" }, { ma: "ghi", ten: "Ghi nhanh" }, { ma: "hq", ten: "Hiệu quả" }, { ma: "cuoi", ten: "Cuối buổi" },
];
export function ThanhNhay({ soViecNgay }: { soViecNgay: number }) {
  const [dang, setDang] = useState<MaKhoi>("now");
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) setDang(e.target.id.replace(/^s-/, "") as MaKhoi);
    }), { rootMargin: "-140px 0px -60% 0px" });
    CHIP.forEach((c) => { const el = document.getElementById(`s-${c.ma}`); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return <nav aria-label="Đi tới khối" className="sticky top-0 z-10 -mx-0 flex gap-2 overflow-x-auto bg-background py-2 max-sm:px-3">
    {CHIP.map((c) => <a key={c.ma} href={`#s-${c.ma}`} aria-current={dang === c.ma ? "true" : undefined}
      onClick={() => setDang(c.ma)}
      className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border bg-muted px-4 text-sm font-medium text-foreground no-underline aria-[current=true]:border-primary aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground">
      {c.ten}{c.ma === "now" && soViecNgay > 0 && <b className="rounded-full bg-brand px-2 text-sm text-brand-foreground">{soViecNgay}</b>}
    </a>)}
  </nav>;
}

// ---- (3) Cần làm bây giờ: biểu tượng (luôn kèm chữ), câu chính, dòng phụ, nút dẫn tới chỗ làm. ----
const BIEU: Record<BieuTuong, typeof Bell> = { chuong: Bell, hop: Package, nguoi: User, may: CloudRain, "dong-ho": Clock, ghi: NotebookPen };
const MAU: Record<LoaiDong, string> = {
  canh: "bg-brand-soft text-brand-soft-foreground", gap: "bg-destructive/10 text-destructive", tin: "bg-muted text-foreground",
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
      <a href={`#s-${d.den}`} className="inline-flex min-h-11 shrink-0 items-center px-2 font-semibold text-primary underline-offset-4 hover:underline"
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
export function DauTheNguoi({ ten, hen }: { ten: string; hen: string | null }) {
  const chu = (ten.trim().split(/\s+/).pop() ?? ten).charAt(0).toUpperCase();
  return <div className="flex items-center gap-3">
    <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted font-semibold">{chu}</span>
    <b className="min-w-0 flex-1 text-base">{ten}</b>
    {hen && <span className="text-right"><strong className="block text-xl tabular-nums">{hen}</strong>
      <small className="text-sm text-muted-foreground">giờ hẹn đến</small></span>}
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
      {v.done && <Badge variant="secondary" className="bg-success/10 text-success">✓ Xong</Badge>}
    </label>
    {loi && <p role="alert" className="pt-2 text-sm text-destructive">{loi}</p>}
  </li>;
}

// ---- (7) Nguyên liệu ba tab và thanh *đủ mấy ngày* (ngưỡng ở `mucDu`). ----
type Tab = "du" | "dung" | "mua";
const TEN_TAB: Record<Tab, string> = { du: "Đủ hôm nay?", dung: "Đã dùng", mua: "Mai cần mua" };
const MAU_MUC: Record<MucDu, { nhan: string; thanh: string }> = {
  duoi1: { nhan: "bg-destructive/10 text-destructive", thanh: "bg-destructive" },
  het: { nhan: "bg-destructive/10 text-destructive", thanh: "bg-destructive" },
  duoi2: { nhan: "bg-brand-soft text-brand-soft-foreground", thanh: "bg-brand" },
  du: { nhan: "bg-success/10 text-success", thanh: "bg-success" },
  "chua-co": { nhan: "bg-muted text-muted-foreground", thanh: "bg-muted" },
};
export function NguyenLieuTab({ data, pha, macDinh }: { data: TongKetNgay; pha: Pha; macDinh: Tab }) {
  const [tab, setTab] = useState<Tab>(macDinh);
  const ds = data.supply;
  if (ds.length === 0) return <p>Chưa có nguyên liệu nào đang dùng.</p>;
  const mua = ds.filter((s) => s.suggested_quantity !== null && s.suggested_quantity !== "0");
  return <div className="space-y-3">
    <div role="tablist" aria-label="Xem nguyên liệu" className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
      {(Object.keys(TEN_TAB) as Tab[]).map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t}
        id={`tab-nl-${t}`} aria-controls="nl-panel" onClick={() => setTab(t)}
        className="min-h-11 rounded-lg px-2 text-sm font-medium text-muted-foreground aria-selected:bg-background aria-selected:text-foreground aria-selected:shadow-sm">
        {TEN_TAB[t]}</button>)}
    </div>
    <div role="tabpanel" id="nl-panel" aria-labelledby={`tab-nl-${tab}`}>
      {tab === "du" && <ul className="divide-y rounded-xl border">{ds.map((s) => {
        const m = mucDu(s.usage_estimate);
        const ngay = s.usage_estimate.days_left;
        return <li key={s.supply_item_id} className="space-y-2 p-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0"><b>{s.name}</b>
              <p className="text-sm text-muted-foreground">còn {luong(s.balance, s.purchase_unit)}{s.check_reminder ? " · cần kiểm tra" : ""}</p></div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              {ngay !== null && <strong className="tabular-nums">{soThap(ngay)} ngày</strong>}
              <span className={`rounded-full px-2 text-sm font-semibold ${MAU_MUC[m].nhan}`}>{m === "duoi1" || m === "het" ? "◆ " : m === "du" ? "✓ " : ""}{tenMucDu[m]}</span>
            </div>
          </div>
          {ngay !== null && <div aria-hidden="true" className="h-1.5 rounded-full bg-muted">
            <i className={`block h-full rounded-full ${MAU_MUC[m].thanh}`} style={{ width: doDaiThanh(ngay) }} /></div>}
        </li>;
      })}</ul>}
      {tab === "dung" && <ul className="divide-y rounded-xl border">{ds.map((s) => <li key={s.supply_item_id} className="flex items-center justify-between gap-3 p-3">
        <b className="min-w-0">{s.name}</b>
        <span className="text-right"><strong className="block tabular-nums">{luong(s.used_in_period, s.purchase_unit)}</strong>
          <small className="text-sm text-muted-foreground">hôm nay</small></span>
      </li>)}</ul>}
      {tab === "mua" && (mua.length === 0 ? <p>Chưa có gợi ý mua.</p> : <ul className="divide-y rounded-xl border">{mua.map((s) => <li key={s.supply_item_id}
        className="flex items-center justify-between gap-3 p-3">
        <div className="min-w-0"><b>{s.name}</b><p className="text-sm text-muted-foreground">đủ {s.target_days} ngày · còn {luong(s.balance, s.purchase_unit)}</p></div>
        <span className="text-right"><strong className="block tabular-nums">{luong(s.suggested_quantity!, s.purchase_unit)}</strong>
          {s.estimated_cost_vnd !== null && <small className="text-sm tabular-nums text-muted-foreground">{dinhDangTien(s.estimated_cost_vnd)}</small>}</span>
      </li>)}</ul>)}
    </div>
    <p className="text-sm text-muted-foreground">{tab === "du" ? "Đủ mấy ngày = còn ÷ dùng trung bình tối đa 7 ngày gần nhất, máy tính. Số \"còn\" là số nhập tay ở Kho; máy không tự trừ tồn."
      : tab === "dung" ? (pha === "cuoi" ? "Số đã dùng hôm nay, chốt lúc nghỉ bán." : "Số tạm tới lúc này; chốt lúc nghỉ bán.")
        : "Gợi ý, chủ quán quyết. Máy không tự đặt hàng."}</p>
  </div>;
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
