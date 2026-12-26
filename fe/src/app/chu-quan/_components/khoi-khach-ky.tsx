"use client";
// TKY-09 (ADR-186 điểm 8): khối *Khách và nhu cầu*, theo hàm `kKhach`, `nhomKhach` của bản mẫu docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html.
// Nhóm khách, người quay lại, phần trăm và sao là số backend; màn viết tên nhóm theo mã. Cửa không mang tên, số máy hay mã khách nào.

import { useRef, useState } from "react";
import Link from "next/link";

import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { Button } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";

import { PhanGap } from "./an-hien";
import { loiDocHomNay, loiGhiNhanh, useGhiNhanh, useSuaGhiNhanh } from "./du-lieu-hom-nay";
import { type MaKyDai } from "./du-lieu-tong-ket-dai";
import { useTongQuan } from "./du-lieu-tong-quan";
import { dinhDangSo as so, dinhDangTien as tien, soThapPhan } from "./khoi-doanh-thu-ky";
import { KhoiKy, useCuaKy } from "./khoi-ky";
import { DongSo } from "./khoi-ngay";

type K = components["schemas"];
type Khach = K["OwnerPeriodCustomers"];
type Nhom = K["OwnerPeriodCustomerGroup"];
const phu = "text-sm text-muted-foreground";
const thuong = (s: string) => s[0].toLowerCase() + s.slice(1);
const le = (s: string) => soThapPhan(s.replace(/\.0$/, ""));

/** Tên theo việc khách làm, không đoán tuổi hay nghề. `can` là điều nhóm ấy cần nhất, suy từ cách họ mua (bản mẫu chủ repo duyệt 2026-12-25). */
const TEN_NHOM: Record<Nhom["code"], { ten: string; ngay?: string; can: string }> = {
  weekday_quick: { ten: "Ăn nhanh ngày thường", ngay: "Thứ Hai tới thứ Sáu", can: "Ngồi xuống là có món" },
  table_other: { ten: "Khách ngồi bàn khác", can: "Có bàn trống, món nóng" },
  delivery: { ten: "Khách đặt giao tận nơi", can: "Nhận hàng sớm" },
  pickup: { ten: "Khách đặt rồi ghé lấy", can: "Tới là lấy được ngay" },
  weekend_big_table: { ten: "Bàn đông cuối tuần", ngay: "Thứ Bảy, Chủ nhật", can: "Có bàn trống, cả bàn ra món cùng lúc" },
  big_preorder: { ten: "Đặt trước nhiều suất", can: "Đúng giờ hẹn, đủ món" },
};

export const useKhachKy = (period: MaKyDai, ngay: string | undefined) =>
  useCuaKy<Khach>("customers", period, ngay, (api, query) => api.GET("/owner-periods/customers", { params: { query } }));

/** Ô *Sao* của dải số. */
export const oSao = (d: Khach) => ({ ma: "kh-sao", ten: "Sao", khoi: "Khách và nhu cầu", so: d.ratings.average === null ? "–" : soThapPhan(d.ratings.average), duoi: d.ratings.tables > 0 ? `${so(d.ratings.tables)} bàn` : "chưa chấm" });

export function KhoiKhachKy({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  const q = useKhachKy(period, ngay);
  return <KhoiKy ma="kh" cn="KhachVaNhuCau" ten="Khách và nhu cầu" chuKhoi="phần khách và nhu cầu" q={q} ngay={ngay}
    tom={(d) => d.groups[0] ? `Đông nhất: ${thuong(TEN_NHOM[d.groups[0].code].ten)}, ${d.groups[0].order_percent}% số đơn` : "Chưa có đơn nào"}>
    {(d) => <><LaAi d={d} /><CanGi d={d} /><QuayLai d={d} /><Sao d={d} /><ChuaBiet /></>}
  </KhoiKy>;
}

function LaAi({ d }: { d: Khach }) {
  const [dang, setDang] = useState<DangXem>("the"), r = d.rules;
  const luc = (g: Nhom) => [TEN_NHOM[g.code].ngay, g.peak_from && g.peak_to ? `${g.peak_from} tới ${g.peak_to}` : "ngoài giờ bán"].filter(Boolean).join(", ");
  const goi = (g: Nhom) => g.portions_per_order === null || g.top_combo === null ? "Món lẻ" : `${le(g.portions_per_order)} suất một đơn, nhiều nhất ${thuong(g.top_combo)}`;
  const o = (ten: string, chu: string) => <div className="flex gap-3"><dt className="w-24 shrink-0 text-muted-foreground">{ten}</dt><dd className="min-w-0 flex-1 [overflow-wrap:anywhere]">{chu}</dd></div>;
  return <PhanGap id="kh-nhom" ma="KhachLaAi" ten="Khách là ai" tom={`${d.groups.length} nhóm, xếp theo số đơn`}><div className="space-y-2 px-3 pb-3 tabular-nums">
    <ChuyenDangXem nhan="Dạng hiển thị nhóm khách" dangChon={dang} chon={setDang} />
    <ul aria-label="Nhóm khách" className={dang === "danh-sach" ? "divide-y" : dang === "the" ? "space-y-2" : ""}>{d.groups.map((g) => {
      const t = TEN_NHOM[g.code];
      if (dang === "gon") return <li key={g.code} className="flex justify-between gap-3 py-1 text-sm"><span className="min-w-0">{t.ten}</span><b>{g.order_percent}%</b></li>;
      if (dang === "danh-sach") return <DongSo key={g.code} ten={t.ten} phu={`Cần: ${thuong(t.can)}`} so={<><b>{g.order_percent}%</b><span className={`block ${phu}`}>{so(g.order_count)} đơn</span></>} />;
      return <li key={g.code} className="space-y-1 rounded-lg border p-3"><p className="flex justify-between gap-3 font-semibold"><span className="min-w-0">{t.ten}</span><span className="shrink-0">{g.order_percent}% đơn</span></p>
        <dl className="space-y-1 text-sm">{o("Hay đến lúc", luc(g))}{g.per_order_vnd !== null && o("Mỗi đơn", tien(g.per_order_vnd))}{o("Hay gọi", goi(g))}{o("Cần nhất", t.can)}</dl></li>; })}</ul>
    <p className={phu}>Máy chia nhóm theo giờ đến, số suất và cách đặt. Không biết tuổi hay nghề. Ăn nhanh là bàn gọi từ {r.quick_from} tới {r.quick_to}, nhiều nhất {r.quick_max_portions} suất; bàn đông và đặt nhiều là từ {r.big_min_portions} suất.</p>
  </div></PhanGap>;
}

function CanGi({ d }: { d: Khach }) {
  const s = d.ratings, n = d.needs, co = s.long_wait.average !== null && s.short_wait.average !== null;
  return <PhanGap id="kh-can" ma="KhachCanGi" ten="Khách cần gì" tom="Đọc từ việc khách làm"><div className="space-y-2 px-3 pb-3 tabular-nums">
    <ul aria-label="Khách cần gì" className="divide-y">
      <DongSo ten="Món ra nhanh" phu={co ? `Bàn phải đợi từ ${s.wait_minutes} phút chấm ${le(s.long_wait.average!)} sao, bàn khác ${le(s.short_wait.average!)} sao`
        : `Cần từ ${s.min_tables} bàn chấm sao ở mỗi bên mới so được bàn đợi từ ${s.wait_minutes} phút với bàn khác. Đang có ${s.long_wait.tables} bàn đợi, ${s.short_wait.tables} bàn khác`} />
      <DongSo ten="Giao hàng trước giờ làm" phu={n.late_delivery_orders > 0 ? `${so(n.late_delivery_orders)} đơn giao đặt từ ${n.late_from} tới ${n.late_to}, phải hẹn sau ${n.late_to}` : `Không đơn giao nào đặt từ ${n.late_from} tới ${n.late_to}`} />
      {n.choices.map((c) => <DongSo key={c.name} ten={c.name} phu={`${c.options.map((x) => `${x.name} ${x.percent}%`).join(", ")}. Tính trên ${so(c.quantity)} phần`} />)}
    </ul>
  </div></PhanGap>;
}

function QuayLai({ d }: { d: Khach }) {
  const r = d.returning;
  return <PhanGap id="kh-quen" ma="KhachQuayLai" ten="Khách quay lại" tom={r.orders === 0 ? "Chưa có đơn web hay điện thoại" : r.returning_percent === null ? "Chưa có số trước kỳ này để biết" : `${r.returning_percent}% đơn mang đi là của khách cũ`}><div className="space-y-2 px-3 pb-3 tabular-nums">
    {r.orders === 0 ? <p>Kỳ này chưa có đơn web hay điện thoại nào nhận ra được người đặt.</p> : <ul aria-label="Khách quay lại" className="divide-y">
      <DongSo ten="Khách đặt web và điện thoại" phu={r.orders_per_person !== null && `Trung bình ${le(r.orders_per_person)} đơn một người trong kỳ`} so={<><b>{so(r.people)}</b> người</>} />
      {r.returning_percent !== null && <DongSo ten="Đơn của khách đã đặt trước kỳ này" phu={r.previous_returning_percent === null ? "Chưa có kỳ trước để so" : `Kỳ trước ${r.previous_returning_percent}%`} so={<b>{r.returning_percent}%</b>} />}
      {r.new_people !== null && <DongSo ten="Khách mới" phu="Đặt lần đầu trong kỳ" so={<><b>{so(r.new_people)}</b> người</>} />}</ul>}
    {r.orders > 0 && r.returning_percent === null && <p>Máy chưa có số trước kỳ này, nên chưa biết ai là khách cũ.</p>}
    <p className={phu}>Khách ngồi bàn không để lại số máy nên không đếm được ai quay lại.{r.unidentified_orders > 0 && ` ${so(r.unidentified_orders)} đơn không nhận ra của ai, vì tài khoản đã xoá hay số máy viết sai.`}</p>
  </div></PhanGap>;
}

function Sao({ d }: { d: Khach }) {
  const s = d.ratings, cao = Math.max(1, ...s.by_stars.map((x) => x.count));
  return <PhanGap id="kh-sao" ma="SaoKy" ten={s.average === null ? "Chưa bàn nào chấm sao" : `Khách chấm ${soThapPhan(s.average)} sao`} tom={s.average === null ? "Khách quét mã ở bàn có thể chấm" : `${so(s.tables)} bàn chấm${s.previous_average === null ? "" : `, kỳ trước ${soThapPhan(s.previous_average)} sao`}`}><div className="space-y-2 px-3 pb-3 tabular-nums">
    {s.average === null ? <p>Khách quét mã ở bàn có thể chấm sao sau khi ăn.</p> : <><ul aria-label="Số lượt chấm từng mức sao">{s.by_stars.map((x) => <li key={x.stars} className="flex items-center gap-3 py-1 text-sm">
      <span className="w-12 shrink-0">{x.stars} sao</span><span aria-hidden="true" className="min-w-0 flex-1"><span className="block h-1.5 rounded-full bg-brand" style={{ width: `${Math.round(x.count * 100 / cao)}%` }} /></span><b className="shrink-0">{so(x.count)} lượt</b></li>)}</ul>
      <p className={phu}>{so(s.count)} lượt chấm của {so(s.tables)} bàn{s.previous_average !== null && `, kỳ trước ${soThapPhan(s.previous_average)} sao`}. Lượt đã ẩn không tính.</p></>}
  </div></PhanGap>;
}

const CAU_HOI = ["Cô chú biết quán từ đâu?", "Nhà hay chỗ làm có gần đây không?", "Lần sau muốn quán thêm hay bớt gì?"];
const THAN_GHI = `Hỏi khách: ${CAU_HOI.map((c, i) => `${i + 1}. ${c}`).join(" ")}`;
/** Ghi chú luôn vào hôm nay, dù đang xem kỳ nào. Đã có đúng ghi chú ấy hôm nay thì không thêm nữa: khoá trong lúc gửi chặn bấm liền tay, danh sách đọc lại chặn lần bấm sau. */
function ChuaBiet() {
  const q = useGhiNhanh(useTongQuan().data?.sale_date), sua = useSuaGhiNhanh();
  const [dang, setDang] = useState(false), [loi, setLoi] = useState(""), chot = useRef(false);
  const daCo = q.data?.notes.some((g) => g.body === THAN_GHI) ?? false;
  async function them() {
    if (chot.current || daCo) return;
    chot.current = true; setDang(true); setLoi("");
    try { const r = await sua.them(THAN_GHI); if (!r.ok) setLoi(loiGhiNhanh(r.failure)); } finally { chot.current = false; setDang(false); }
  }
  return <PhanGap id="kh-hoi" ma="DieuChuaBiet" ten="Điều máy chưa biết" tom="Hỏi 10 khách một tuần là đủ thấy"><div className="space-y-3 px-3 pb-3">
    <ol aria-label="Ba câu nên hỏi khách" className="list-decimal space-y-1 pl-5">{CAU_HOI.map((c) => <li key={c}>{c}</li>)}</ol>
    {daCo ? <p role="status">Đã có trong Ghi nhanh hôm nay. <Link href="/chu-quan/hom-nay#cuoi-ghi" className="inline-flex min-h-11 items-center underline underline-offset-4">Mở Ghi nhanh</Link></p>
      : <Button type="button" variant="outline" className="min-h-11" disabled={dang || !q.data} onClick={() => void them()}>{dang ? "Đang thêm…" : "Thêm vào Ghi nhanh"}</Button>}
    {q.isError && !q.data && <p role="alert" className="text-sm">Chưa đọc được Ghi nhanh nên chưa thêm được. {loiDocHomNay(q.error)} <Button type="button" variant="outline" className="min-h-11" disabled={q.isFetching} onClick={() => void q.refetch()}>Đọc lại</Button></p>}
    {loi && <p role="alert" className="text-sm text-destructive">{loi}</p>}
    <p className={phu}>Máy chưa ghi khách từ đâu tới, đi mấy người, vì sao không quay lại.</p>
  </div></PhanGap>;
}
