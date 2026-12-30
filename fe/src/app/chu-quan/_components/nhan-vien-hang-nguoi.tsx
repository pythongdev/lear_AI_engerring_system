"use client";

import type { components } from "@/lib/api/schema";
import { VongTienDo } from "@/components/shared/tien-do-hoc";
import { soKem, type NguoiHoc } from "./du-lieu-tien-do";
import { gioVietNam, tenGoi, type HoSo } from "./nhan-vien-hien-thi";
import { leChu } from "./khung-trang";

type OCong = components["schemas"]["AttendanceDays"]["attendance_days"][number];

// DTN-07: hàng người hôm nay ở đầu trang, mỗi người một hình kèm giờ đến; chạm là mở hồ sơ. Hàng tự cuộn ngang, trang thì không.
export function HangNguoiHomNay({ ds, oCong, tienDo, mo }: { ds: HoSo[]; oCong: OCong[] | undefined; tienDo: NguoiHoc[] | undefined; mo: (id: number) => void }) {
  if (!ds.length) return null;
  const co = oCong && ds.filter((p) => oCong.some((o) => o.worker_person_id === p.person_id)).length;
  return <section aria-label="Ai đi làm hôm nay" className="space-y-2">
    <p className={leChu}>{co === undefined ? "Chưa đọc được ai đi làm hôm nay." : `${co} trên ${ds.length} người đi làm`}</p>
    <ul className={`flex gap-1 overflow-x-auto py-1 ${leChu}`}>{ds.map((p) => {
      const o = oCong?.find((x) => x.worker_person_id === p.person_id), h = tienDo?.find((x) => x.person_id === p.person_id);
      const chu = !oCong ? "–" : o ? o.arrived_at ? gioVietNam(o.arrived_at) : "Có" : "Chưa tick";
      const doc = !oCong ? "chưa đọc được ô công" : o ? o.arrived_at ? `đến ${gioVietNam(o.arrived_at)}` : "có đi làm" : "chưa tick công";
      return <li key={p.person_id} className="shrink-0"><button type="button" aria-haspopup="dialog" aria-label={`Mở hồ sơ ${p.display_name}, ${doc}`} onClick={() => mo(p.person_id)}
        className="flex w-20 flex-col items-center gap-1 rounded-xl p-1 text-center focus-visible:outline-2 focus-visible:outline-ring">
        <VongTienDo id={p.person_id} lam={h?.passed_count ?? 0} kem={h ? soKem(h) : 0} tong={h?.lesson_count ?? 0} className={`size-16 ${o ? "" : "opacity-60 grayscale"}`} />
        <b className="w-full text-sm font-semibold wrap-anywhere">{tenGoi(p, ds)}</b><span className="text-sm text-muted-foreground">{chu}</span></button></li>;
    })}</ul>
  </section>;
}
