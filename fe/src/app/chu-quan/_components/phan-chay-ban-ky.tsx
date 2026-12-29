"use client";
// TKY-21 (ADR-186 điểm 5, 6): bốn phần *Chậm ở khâu nào*, *Bàn và lượt khách*, *Giao hàng*, *Điện, mạng, đồ nghề* của khối vận hành, theo hàm `kVanHanh` của bản
// mẫu docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html. Mọi con số và mốc do backend trả; ở đây chỉ bày.

import Link from "next/link";

import type { components } from "@/lib/api/schema";

import { PhanGap } from "./an-hien";
import { thuNgay } from "./du-lieu-tong-ket-dai";
import { useViecDinhKy } from "./du-lieu-viec-dinh-ky";
import { dinhDangSo as so, soThapPhan } from "./khoi-doanh-thu-ky";
import { DongSo, NhanKhoi } from "./khoi-ngay";
import { lanCuoi, trangThai } from "./viec-dinh-ky";

type K = components["schemas"];
type VanHanh = K["OwnerPeriodOperations"];
const phu = "text-sm text-muted-foreground", link = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4", than = "space-y-2 px-3 pb-3 tabular-nums";
const le = (s: string) => soThapPhan(s.replace(/\.0$/, ""));
const dinhNgay = (d: VanHanh) => `${d.rules.peak_from} tới ${d.rules.peak_to}`;

const KHAU: Record<K["OwnerPeriodStageCode"], string> = { quay: "Phần làm ở quầy", trang_banh: "Tráng bánh", gap_banh: "Gấp bánh, xếp đĩa", canh: "Canh, nước chấm", don_ban: "Dọn bàn", served: "Mang ra bàn", unclear: "Chưa rõ khâu nào" };

export function ChamOKhauNao({ d }: { d: VanHanh }) {
  const k = d.stages, lau = k.items.find((x) => x.code === k.slowest_code);
  const tom = !lau ? "Chưa đo được" : lau.code === "unclear" ? `${le(lau.minutes)} phút chưa rõ ở khâu nào` : `Lâu nhất: ${KHAU[lau.code].toLowerCase()}, ${le(lau.minutes)} phút`;
  return <PhanGap id="vh-khau" ma="ChamOKhau" ten="Chậm ở khâu nào" tom={tom}><div className={than}>
    {k.wait_minutes === null ? <p>Chưa có đơn tại bàn nào của giờ đông biết đủ lúc nhận và lúc đem ra. <Link href="/chu-quan/van-hanh" className={link}>Mở Vận hành để bấm</Link></p> : <>
      <ul aria-label="Phút chờ theo khâu" className="divide-y">{k.items.map((x) => <DongSo key={x.code} ten={KHAU[x.code]} so={<b>{le(x.minutes)} phút</b>}
        phu={x.weekday_minutes !== null && x.weekend_minutes !== null ? `Ngày thường ${le(x.weekday_minutes)}, cuối tuần ${le(x.weekend_minutes)} phút` : undefined} />)}</ul>
      <p>Cộng lại là <b>{le(k.wait_minutes)} phút</b> chờ món giờ đông, tính trên {so(k.orders)} đơn.</p>
      <p className={phu}>Khâu nào xong sau cùng ở mỗi chặng thì giữ phút của chặng ấy, kể cả lúc món nằm đợi tới lượt.
        {k.items.some((x) => x.code === "unclear") && " Chưa rõ khâu là lúc quầy bấm làm xong hai khâu cùng một lần: máy không chia đoán."}</p></>}
  </div></PhanGap>;
}

export function BanVaLuotKhach({ d }: { d: VanHanh }) {
  const b = d.tables;
  return <PhanGap id="vh-ban" ma="BanVaLuot" ten="Bàn và lượt khách" tom={b.turns === 0 ? "Chưa có lượt nào" : b.turns_per_table === null ? `${so(b.turns)} lượt khách` : `Mỗi bàn đón ${le(b.turns_per_table)} lượt một ngày`}><div className={than}>
    {b.turns === 0 ? <p>Kỳ này chưa có bàn nào ra hoá đơn.</p> : <>
      <ul aria-label="Bàn và lượt khách" className="divide-y">
        <DongSo ten="Khách ngồi trung bình" phu="Từ lúc mở bàn trên máy tới lúc ra hoá đơn" so={b.sit_minutes === null ? <span className={phu}>Chưa đo được</span> : <b>{so(b.sit_minutes)} phút</b>} />
        {b.peak_turns !== null && b.peak_capacity !== null && b.peak_percent !== null && b.tables !== null && <DongSo ten={`Từ ${dinhNgay(d)}`}
          phu={<>{so(b.tables)} bàn đón được nhiều nhất khoảng {le(b.peak_capacity)} lượt, đang đón {le(b.peak_turns)}
            <span aria-hidden="true" className="mt-1 block h-1.5 overflow-hidden rounded-full bg-muted"><i className="block h-full rounded-full bg-brand" style={{ width: `${Math.min(100, b.peak_percent)}%` }} /></span></>}
          so={<><b>{so(b.peak_percent)}%</b><span className={`block ${phu}`}>sức chứa</span></>} />}
        <DongSo ten="Ngày có lúc kín hết bàn" phu={[b.full_minutes !== null ? `Mỗi ngày như vậy kín khoảng ${so(b.full_minutes)} phút` : b.full_unknown_days === 0 && "Lúc nào cũng còn bàn trống", b.full_unknown_days > 0 && `${so(b.full_unknown_days)} ngày chưa biết, vì có lượt không ghi giờ ngồi`].filter(Boolean).join(". ")}
          so={b.full_days === 0 && b.full_unknown_days > 0 ? <span className={phu}>Chưa đủ số</span> : <b>{so(b.full_days)} ngày</b>} />
      </ul>
      {b.peak_percent !== null && <p>{b.near_full ? "Giờ đông gần hết chỗ. Dọn bàn nhanh hơn thì đón thêm được khách." : "Giờ đông vẫn còn chỗ."}{b.peak_days < b.seated_days && ` Tính trên ${so(b.peak_days)} ngày biết đủ giờ ngồi, trong ${so(b.seated_days)} ngày có khách ngồi.`}</p>}
      {b.peak_percent === null && <p>Chưa đủ số để nói giờ đông còn chỗ hay không.</p>}
      <p className={phu}>Sức chứa là ước lượng: số bàn nhân thời gian giờ đông, chia cho phút ngồi trung bình, chưa trừ lúc dọn bàn. Bàn ghép tính mỗi bàn một lượt.
        {b.unclear_turns > 0 && ` ${so(b.unclear_turns)} lượt nhập bù từ sổ giấy không có giờ ngồi.`}</p></>}
    <p className={phu}>Khách thấy hết bàn rồi bỏ đi: chưa ghi, máy chưa có chỗ ghi.</p>
  </div></PhanGap>;
}

export function GiaoHangKy({ d }: { d: VanHanh }) {
  const g = d.deliveries, khongBiet = g.orders - g.timed_orders;
  return <PhanGap id="vh-giao" ma="GiaoHang" ten="Giao hàng" tom={g.orders === 0 ? "Chưa có đơn giao nào" : g.on_time_percent === null ? `${so(g.orders)} đơn, chưa biết đúng hẹn hay muộn` : `${so(g.on_time_percent)}% đơn tới đúng hẹn`}><div className={than}>
    {g.orders === 0 ? <p>Kỳ này chưa có đơn giao nào xong.</p> : <><ul aria-label="Giao hàng" className="divide-y">
      <DongSo ten="Đơn giao tận nơi" phu={g.per_day !== null ? `Mỗi ngày ${le(g.per_day)}, cả đơn đặt qua điện thoại` : undefined} so={<b>{so(g.orders)} đơn</b>} />
      <DongSo ten="Muộn hơn giờ hẹn" phu={khongBiet > 0 ? `${so(khongBiet)} đơn không có giờ hẹn hay giờ giao, không tính` : undefined} so={g.timed_orders === 0 ? <span className={phu}>Chưa đo được</span> : <b>{so(g.late_orders)} đơn</b>} />
      <DongSo ten={`Đặt giờ đông, hẹn từ ${d.rules.peak_to}`} so={<b>{so(g.after_peak_orders)} đơn</b>} />
    </ul>
      <p className={phu}>Giờ giao xong là lúc quầy bấm đã giao, nên bấm muộn thì đơn cũng bị tính muộn.</p></>}
    <p className={phu}>Người giao nộp tiền về lúc nào, đủ hay thiếu: chưa ghi, máy chưa có chỗ ghi.</p>
  </div></PhanGap>;
}

export function DienMangDoNghe({ d }: { d: VanHanh }) {
  const m = d.outages;
  return <PhanGap id="vh-may" ma="DienMang" ten="Điện, mạng, đồ nghề" tom={m.count === 0 ? "Chưa ghi lần nào mất điện, mất mạng" : `${so(m.count)} lần mất điện hay mất mạng, ${so(m.minutes)} phút`}><div className={than}>
    {m.count === 0 ? <p>Quầy chưa khai lần nào mất điện hay mất mạng trong kỳ.</p> : <>
      <ul aria-label="Các lần mất điện, mất mạng" className="divide-y">{m.items.map((x) => <DongSo key={`${x.date} ${x.from}`} ten={thuNgay(x.date)} phu={`Từ ${x.from}`} so={x.minutes === null ? <NhanKhoi kieu="danger">Chưa khép</NhanKhoi> : <b>{so(x.minutes)} phút</b>} />)}</ul>
      {m.count > m.items.length && <p className={phu}>Chỉ hiện {so(m.items.length)} lần gần nhất.</p>}</>}
    {d.period.to === d.period.today && <ViecToiHen />}
  </div></PhanGap>;
}

/** Việc định kỳ là của hôm nay nên chỉ hiện ở kỳ đang chạy; ghi và sửa ở Quản lý hôm nay. */
function ViecToiHen() {
  const q = useViecDinhKy(true), ds = q.data?.tasks;
  return <div className="border-t pt-2"><h4 className="text-sm font-semibold text-muted-foreground">Việc định kỳ</h4>
    {q.isError ? <p role="alert">Chưa đọc được việc định kỳ.</p> : !ds ? <p role="status">Đang đọc việc định kỳ</p> : ds.length === 0 ? <p>Chưa đặt việc nào.</p>
      : <ul aria-label="Việc định kỳ" className="divide-y">{ds.map((v) => { const t = trangThai(v);
        return <DongSo key={v.recurring_task_id} ten={v.name} phu={lanCuoi(v)} so={<NhanKhoi kieu={t.kieu}>{t.nhan}</NhanKhoi>} />; })}</ul>}
    <Link href="/chu-quan/hom-nay#cuoi-dinhky" className={link}>Mở Việc định kỳ</Link></div>;
}
