"use client";

import { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { chonMa, ghiMaCham, khoaMay, maChamDaGiu, useChamSao, useTrangThaiCham, type MaDaGiu } from "@/lib/khach/cham-sao";
import { useTheoDoi } from "@/lib/khach/tien-do-ban";
import { loiChamSao } from "./loi-khach";

const SAO = [1, 2, 3, 4, 5] as const;

// T-522 (ADR-168 điểm 2 · 3 · 4): khối "Chấm bữa ăn" dưới thẻ Bàn đã gọi. Mã chấm lấy từ progress của chính useTheoDoi (cùng
// khoá với BanDaGoi và /theo-doi — không gọi progress thêm) và giữ trong máy theo mã bàn; sau khi thu tiền progress không còn
// phiên nhưng khối vẫn chấm bằng mã đã giữ. Hiện khi can_rate của backend — FE không tự xét hạn.
export function ChamBuaAn({ ma }: { ma: string }) {
  const tienDo = useTheoDoi(ma);
  // Đọc máy lúc dựng (khối dựng lại theo key khi gửi lượt). Server không có localStorage; khối không hiện gì trước khi progress
  // đọc xong lần đầu nên lần render đầu ở server và trình duyệt cùng rỗng.
  const [may] = useState<string | null>(() => typeof window === "undefined" ? null : khoaMay());
  const [giu, setGiu] = useState<MaDaGiu | null>(() => typeof window === "undefined" ? null : maChamDaGiu(ma));

  const maTienDo = tienDo.data?.session?.rating_ref ?? null;
  const ref = giu?.ref ?? null;
  const tt = useTrangThaiCham(ref, may);
  const tuChoi = tt.error?.failure.kind === "rejected" ? tt.error.failure.code : null;
  const conHan = tt.data ? tt.data.can_rate : null;
  const docLuc = tienDo.isSuccess ? tienDo.dataUpdatedAt : 0;

  // Luật thay mã đã giữ (chủ repo 2026-12-22, xem chonMa). Chỉnh state ngay trong render (không qua effect); effect dưới chỉ ghi máy.
  const chon = chonMa(giu, maTienDo, docLuc, { conHan: tt.isFetching ? null : conHan, khongCon: tuChoi === "table_session_not_found" });
  const vuaGui = giu?.nhanSau !== undefined && docLuc > giu.nhanSau && maTienDo !== null;
  if (chon && (chon !== giu?.ref || vuaGui)) setGiu({ ref: chon });
  useEffect(() => { if (giu && giu.nhanSau === undefined) ghiMaCham(ma, giu.ref); }, [ma, giu]);

  const gui = useChamSao(ref, may);
  const chot = useRef(false);
  const [dangGui, setDangGui] = useState(false);
  // Lời từ chối gắn với mã đã gửi: mã đổi thì lời cũ không còn hiện.
  const [loiCua, setLoiCua] = useState<{ ref: string; chu: string } | null>(null);
  const loi = loiCua && loiCua.ref === ref ? loiCua.chu : null;

  async function cham(n: number) {
    if (chot.current || !ref || !may) return;
    chot.current = true; setDangGui(true); setLoiCua(null);
    try {
      const kq = await gui.mutateAsync(n);
      if (kq !== "ok") setLoiCua({ ref, chu: loiChamSao(kq) });
    } finally { chot.current = false; setDangGui(false); }
  }

  // Chờ progress đọc xong lần đầu: thẻ Bàn đã gọi phía trên hiện theo progress, khối hiện trước sẽ bị đẩy xuống dưới tay khách.
  if (tienDo.isPending || !ref || !tt.data) return null;
  const { can_rate, my_stars } = tt.data;
  if (!can_rate && !loi) return null;
  return <section data-component="ChamBuaAn" className="cham-bua-an" aria-labelledby="cham-bua-an-tieu-de">
    <h2 id="cham-bua-an-tieu-de" className="cham-bua-an__tieu-de">Chấm bữa ăn</h2>
    {can_rate && <div role="group" aria-label="Chấm bữa ăn" className="cham-bua-an__sao">
      {SAO.map((n) => <button key={n} type="button" aria-label={`Chấm ${n} sao`} aria-pressed={my_stars === n} disabled={dangGui}
        data-sang={my_stars !== null && n <= my_stars ? "" : undefined} onClick={() => void cham(n)}>
        <Star aria-hidden="true" size={28} />
      </button>)}
    </div>}
    {can_rate && <p role="status" className="cham-bua-an__chu">
      {dangGui ? "Đang gửi…" : my_stars !== null ? `Bạn đã chấm ${my_stars} sao. Bấm sao khác để chấm lại.` : "Bạn thấy bữa ăn thế nào?"}
    </p>}
    {tt.isError && <p role="status" className="cham-bua-an__chu">Chưa đọc lại được — số sao trên có thể đã cũ.</p>}
    {loi && <p role="alert" className="cham-bua-an__loi">{loi}</p>}
  </section>;
}
