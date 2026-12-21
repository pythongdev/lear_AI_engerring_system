"use client";

import { useId, useState } from "react";
import { Calculator, ChevronDown } from "lucide-react";
import { demChiTiet } from "@/components/shared/dem-thanh-phan";
import type { GiaNhom } from "./du-lieu";

// YEUTHICHMOI-05 (khối DemThanhPhan của bản thiết kế v2): nút cùng chữ với trang QR (QR-08) mở bốn ô đếm. Số đếm chỉ đọc
// từ báo giá backend của nhóm (chỉ gồm dòng còn bán) qua demChiTiet — FE không tự nhân số bánh mỗi suất.
const chuoi = (bang: Record<string, number>, rong = "") => Object.entries(bang).map(([k, n]) => `${k || rong} ${n}`.trim()).join(" · ");
const hoa = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function DemThanhPhanBo({ quote, coConBan, coHet }: { quote: GiaNhom; coConBan: boolean; coHet: boolean }) {
  const [mo, setMo] = useState(false); const id = useId();
  const dem = coConBan && quote.data && !quote.error && !quote.isFetching ? demChiTiet(quote.data.lines) : null;
  const o: { ten: string; n: number; dv: string; phu: string[] }[] = dem ? [
    { ten: "Bánh cuốn", n: dem.banh, dv: "cái", phu: [chuoi(dem.banhTheoNhan, "Không nhân")] },
    { ten: "Bánh trứng", n: dem.trung, dv: "quả", phu: [Object.entries(dem.trungTheoLoai).map(([k, n]) => `${hoa(k)} ${n}`).join(" · "), chuoi(dem.trungTheoNhan, "Không nhân")] },
    { ten: "Giò", n: dem.gio, dv: "chiếc", phu: [] },
    { ten: "Canh bánh cuốn", n: dem.canh, dv: "bát", phu: [chuoi(dem.canhTheoRau)] },
  ].filter((x) => x.n > 0) : [];
  return <div className="yt-tp">
    <button type="button" className="yt-tp-btn" aria-expanded={mo} aria-controls={id} onClick={() => setMo(!mo)}>
      <span><Calculator aria-hidden="true" />Xem tổng số bánh, giò, trứng</span><ChevronDown aria-hidden="true" />
    </button>
    <div id={id} hidden={!mo} data-khoi="DemThanhPhan">
      {!coConBan ? <p className="yt-muted">Chưa có món còn bán để đếm.</p>
        : quote.error ? <p role="alert">Chưa đếm được vì chưa tính được giá. Hãy thử lại giá.</p>
        : !dem ? <p role="status">Đang tính…</p>
        : <div className="yt-tp-o" role="group" aria-label="Tổng thành phần">
          {o.map((x) => <div key={x.ten} aria-label={`${x.ten}: ${x.n} ${x.dv}`}><h5>{x.ten}</h5><b>{x.n}</b><span className="yt-tp-dv">{x.dv}</span>
            {x.phu.filter(Boolean).map((p, i) => <p key={i} className={i ? "yt-muted" : undefined}>{p}</p>)}</div>)}
          {!o.length && <p className="yt-tp-note">Không có bánh, trứng, giò hay canh.</p>}
          {coHet && <p className="yt-tp-note">Không đếm dòng tạm hết.</p>}
        </div>}
    </div>
  </div>;
}
