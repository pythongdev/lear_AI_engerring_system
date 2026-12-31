"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { guiDong, hienDong, khoaHinh, soanDong, useGiaCacNhom, type Bo, type DongGui, type Menu } from "@/components/khach/yeu-thich/du-lieu";
import { dongGui, type DongSoan } from "@/components/shared/bo-soan-mon";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { chuDong } from "./bua-da-an";
import "./bo-mon-ban.css";

function demHinh(lines: DongGui[]) {
  const ra = new Map<string, number>();
  for (const d of lines) ra.set(khoaHinh(d), (ra.get(khoaHinh(d)) ?? 0) + d.quantity);
  return ra;
}

// VDB-19 A1: các bộ món của khách trên màn QR. Giá là total_vnd của báo giá backend hôm nay cho các dòng còn bán. Giỏ đã đủ
// cả bộ thì nút tắt, nên bấm hai lần không nhân đôi; bớt món khỏi giỏ thì bấm lại được.
export function ThemCaBo({ sets, menu, menuReadAt, readAt, gio, them }: {
  sets: Bo[]; menu: Menu; menuReadAt: number; readAt: number; gio: DongSoan[]; them: (...dong: DongSoan[]) => void;
}) {
  const gia = useGiaCacNhom(sets.map((bo) => ({ id: `qr-bo-${bo.favourite_set_id}`, lines: bo.lines })), readAt, menuReadAt);
  const [bao, setBao] = useState("");
  const trongGio = demHinh(gio.map(dongGui));
  return <>
    <ul className="bo-ban" aria-label="Bộ món của bạn">{sets.map((bo, i) => {
      const dongBo = bo.lines.map((d) => ({ d, soan: d.available ? soanDong(guiDong(d), menu) : undefined }));
      const con = dongBo.flatMap((x) => x.soan ? [x.soan] : []);
      const chu = (ds: typeof dongBo) => ds.map((x) => chuDong(hienDong(x.d), menu)).join(", ");
      const conChu = chu(dongBo.filter((x) => x.soan));
      const het = chu(dongBo.filter((x) => !x.soan));
      const daCo = con.length > 0 && [...demHinh(con.map(dongGui))].every(([k, n]) => (trongGio.get(k) ?? 0) >= n);
      const q = gia[i];
      return <li key={bo.favourite_set_id} className="bo-ban__the">
        <h3>{bo.name}</h3>
        {conChu && <p>{conChu}</p>}
        {het && <p className="bo-ban__het">Hết hôm nay, không thêm: {het}</p>}
        <div className="bo-ban__chan">
          <p>{!con.length ? "Cả bộ tạm hết" : q?.error ? "Chưa tính được giá" : !q?.data || q.isFetching ? "Đang tính giá…" : <>Giá hôm nay <b>{tien(q.data.total_vnd)}</b></>}</p>
          <button type="button" disabled={!con.length || daCo} aria-label={daCo ? `Đã có trong giỏ: ${bo.name}` : `Thêm cả bộ ${bo.name}`}
            onClick={() => { them(...con); setBao(`Đã thêm bộ ${bo.name} vào giỏ.${het ? ` Hết hôm nay nên không thêm: ${het}.` : ""}`); }}>
            {daCo ? <><Check aria-hidden="true" size={18} />Đã có trong giỏ</> : <><Plus aria-hidden="true" size={18} />Thêm cả bộ</>}</button>
        </div>
      </li>;
    })}</ul>
    {bao && <p role="status" className="bo-ban__bao">{bao}</p>}
  </>;
}
