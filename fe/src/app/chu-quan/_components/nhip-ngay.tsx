"use client";
// QLN-15 (work/backlog_done/backlog-quan-ly-ngay.md): khối *Nhịp ngày* (`NhipNgay` của bản thiết kế quan-ly-ngay-ui-ux-pro-max.html).
// Số mỗi ô, *Đông nhất* và *Vắng từ* do backend tính theo ADR-165; ở đây chỉ bày. Dải *Nhận ship* theo giờ nhận ship của quán
// (shop-facts §1, hằng `SHOP_DELIVERY_HOURS`), dải *Việc lúc vắng* là các ô từ `quiet_from`. Cột vẽ cho mắt (aria-hidden);
// người đọc màn hình đọc bảng chữ thay thế cùng số.

import { SHOP_DELIVERY_HOURS } from "@/lib/seo";

import type { NhipNgay } from "./du-lieu-hom-nay";

type O = NhipNgay["slots"][number];
// Chuỗi thập phân backend ("26.0") chỉ đổi dấu chấm sang dấu phẩy.
const so = (chuoi: string) => chuoi.replace(".", ",");
const THU = ["Chủ nhật", "thứ Hai", "thứ Ba", "thứ Tư", "thứ Năm", "thứ Sáu", "thứ Bảy"];
// Thứ đọc theo UTC của chính chuỗi ngày bán, không theo đồng hồ máy.
const thuCua = (ngay: string) => THU[new Date(`${ngay}T00:00:00Z`).getUTCDay()];
const gioQuan = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
/** Ô nửa giờ chứa một mốc, theo giờ Việt Nam: "07:42" → "07:30". */
const oCua = (moc: string) => { const [h, m] = gioQuan.format(new Date(moc)).split(":"); return `${h}:${m < "30" ? "00" : "30"}`; };

export function NhipNgayKhoi({ data, lucNay }: { data: NhipNgay; lucNay: string | null }) {
  const thu = thuCua(data.sale_date);
  const soMau = data.sample_dates.length;
  if (data.days_counted === 0) return <p>Chưa có đơn nào ở {soMau} {thu} gần nhất để tính nhịp.</p>;

  const dong = (o: O) => data.peak_from !== null && data.peak_to !== null && o.start >= data.peak_from && o.start < data.peak_to;
  const ship = (o: O) => o.start < SHOP_DELIVERY_HOURS.truoc || o.start >= SHOP_DELIVERY_HOURS.sau;
  const vang = (o: O) => data.quiet_from !== null && o.start >= data.quiet_from;
  const oNay = lucNay ? oCua(lucNay) : null;
  // Chiều cao cột theo tổng đơn của ô — mọi ô cùng mẫu số `days_counted`, nên tỉ lệ tổng là tỉ lệ trung bình.
  const lonNhat = Math.max(1, ...data.slots.map((o) => o.order_count));
  const tbDong = data.slots.filter(dong).map((o) => o.average_orders).filter((t): t is string => t !== null)
    .sort((a, b) => Number(a) - Number(b));

  return <>
    <div aria-hidden="true">
      <div className="grid h-28 grid-cols-10 items-end gap-1 pt-5">
        {data.slots.map((o) => <div key={o.start} style={{ height: `${Math.round((o.order_count / lonNhat) * 100)}%` }}
          className={`relative min-h-1.5 rounded-t-md rounded-b-sm ${dong(o) ? "bg-brand" : "bg-primary/20"} ${o.start === oNay ? "outline-2 outline-offset-1 outline-foreground" : ""}`}>
          <span className="absolute inset-x-0 -top-5 text-center text-xs font-semibold tabular-nums">{o.average_orders ? so(o.average_orders) : ""}</span>
        </div>)}
      </div>
      <div className="mt-1 grid grid-cols-10 gap-1 text-center text-xs text-muted-foreground tabular-nums">
        {data.slots.map((o) => <span key={o.start}>{o.start.endsWith(":00") ? `${Number(o.start.slice(0, 2))}h` : ""}</span>)}
      </div>
      <div className="mt-1.5 grid grid-cols-10 gap-1">
        {data.slots.map((o, i) => <span key={o.start} className={`flex h-5 items-center justify-center overflow-hidden rounded text-xs font-semibold ${ship(o) ? "border border-dashed border-success text-success" : ""}`}>
          {ship(o) && (i === 0 || !ship(data.slots[i - 1])) ? "ship" : ""}</span>)}
      </div>
      <div className="mt-1.5 grid grid-cols-10 gap-1">
        {data.slots.map((o, i) => <span key={o.start} className={`flex h-5 items-center justify-center overflow-hidden rounded text-xs font-semibold ${vang(o) ? "bg-muted" : ""}`}>
          {vang(o) && (i === 0 || !vang(data.slots[i - 1])) ? "dọn" : ""}</span>)}
      </div>
      <p className="mt-1.5 flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1"><i className="inline-block size-3 rounded-sm bg-brand" />Giờ đông</span>
        <span className="inline-flex items-center gap-1"><i className="inline-block size-3 rounded-sm border border-dashed border-success" />Nhận ship</span>
        <span className="inline-flex items-center gap-1"><i className="inline-block size-3 rounded-sm bg-muted" />Việc lúc vắng</span>
      </p>
    </div>

    {/* Lớp ẩn đặt ở div: bảng không co theo sr-only nên từng làm trang tràn ngang ở 390 px (T-551). */}
    <div className="sr-only"><table>
      <caption>Số đơn trung bình mỗi nửa giờ</caption>
      <thead><tr><th scope="col">Giờ</th><th scope="col">Đơn trung bình</th><th scope="col">Nhận ship</th><th scope="col">Giờ đông</th><th scope="col">Việc lúc vắng</th></tr></thead>
      <tbody>{data.slots.map((o) => <tr key={o.start}>
        <th scope="row">{o.start}</th>
        <td>{o.average_orders ? so(o.average_orders) : "Chưa có"}</td>
        <td>{ship(o) ? "Nhận ship" : "Không"}</td>
        <td>{dong(o) ? "Giờ đông" : "Không"}</td>
        <td>{vang(o) ? "Việc lúc vắng" : "Không"}</td>
      </tr>)}</tbody>
    </table></div>

    {data.peak_from !== null && data.peak_to !== null && <p className="border-t pt-2">
      <b>Đông nhất {data.peak_from}–{data.peak_to}</b>
      {tbDong.length > 0 && ` (trung bình ${so(tbDong[0])}–${so(tbDong[tbDong.length - 1])} đơn mỗi nửa giờ)`}: giữ đủ các trạm, chưa cho ai đi giao.
      {data.quiet_from !== null && <> <b>Vắng từ {data.quiet_from}</b>: lúc cho một người đi giao và làm việc dọn dẹp.</>}
    </p>}
    <p className="text-sm text-muted-foreground">
      Máy tự tính từ đơn đã bán thật ở {data.days_counted} ngày có bán trong {soMau} {thu} gần nhất, chủ quán không phải đặt. Số trên cột là đơn trung bình mỗi nửa giờ.
    </p>
  </>;
}
