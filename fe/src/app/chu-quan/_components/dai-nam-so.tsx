"use client";
// HNG-02 (ADR-184 điểm 5): dải năm số dính dưới đầu trang. Khối đang ẩn thì vẫn thấy ở đây khối nào có việc; chạm một ô là tới khối ấy.
// Nền cam là *đang có việc*, luôn đi cùng chữ. Màn chỉ đếm dòng; nguồn của ô nào chưa đọc được thì riêng ô ấy là `–`.

import { cn } from "cn";

import { useNgayTrang, useToi } from "./an-hien";
import { useLoiLai } from "./du-lieu-loi-lai";
import { useTongKetKy } from "./du-lieu-tong-ket-ky";
import { usePha, useTongQuan } from "./du-lieu-tong-quan";
import { useDeXuatNgay } from "./hieu-qua-ngay";
import { dinhDangSo } from "./khoi-doanh-thu-ky";
import { nhomMua } from "./nguyen-lieu-ngay";
import { useDiLam, useViecCuoiBuoi } from "./viec-cuoi-buoi";

export type O = { ma: string; ten: string; khoi: string; so: string; duoi: string; can?: boolean };

function useNamO(): O[] {
  const tongQuan = useTongQuan(), { ngay, laChuQuan } = useNgayTrang(), pha = usePha();
  const ky = useTongKetKy("day"), deXuat = useDeXuatNgay(!!ngay), lai = useLoiLai(ngay);
  const diLam = useDiLam(ngay), cuoi = useViecCuoiBuoi(ngay, laChuQuan);
  const chua = (loi: boolean) => ({ so: "–", duoi: loi ? "chưa đọc được" : "đang đọc" });
  const loiNgay = !tongQuan.data && tongQuan.isError;

  const k = ky.data, x = lai.data;
  const gap = k?.supply.filter((t) => nhomMua(t) === "gap").length ?? 0;
  const banDoi = deXuat.data?.proposals.find((p) => p.rule_code === "N7")?.params.tables.length ?? 0;
  const daBan = !!x && x.revenue_vnd > 0, lo = daBan && x.profit_vnd < 0;
  const xong = cuoi.ds?.filter((v) => v.xong).length ?? 0, thieuNguon = !cuoi.ds || cuoi.ds.some((v) => v.xong === null);
  return [
    { ma: "nl-gap", ten: "Mua ngay", khoi: "Nguyên liệu", ...(k ? { so: dinhDangSo(gap), duoi: "thứ", can: gap > 0 } : chua(ky.isError)) },
    { ma: "ng", ten: "Người", khoi: "Người và việc", ...(diLam.ds && diLam.chuaTick
      ? { so: `${diLam.ds.length - diLam.chuaTick.length}/${diLam.ds.length}`, duoi: "có mặt", can: diLam.chuaTick.length > 0 } : chua(loiNgay || diLam.loi)) },
    { ma: "ban", ten: "Bán", khoi: "Bán hàng", ...(k ? { so: dinhDangSo(k.current.order_count), duoi: banDoi > 0 ? `${banDoi} bàn đợi` : "đơn", can: banDoi > 0 } : chua(ky.isError)) },
    { ma: "lai", ten: "Lãi", khoi: "Lời lãi", ...(x ? {
      so: lo ? "Lỗ" : daBan && x.profit_percent !== null ? `${x.profit_percent}%` : "–",
      duoi: x.status === "missing" ? "thiếu số" : lo ? "hôm nay" : daBan ? "tiền bán" : "chưa bán", can: lo } : chua(loiNgay || lai.isError)) },
    { ma: "cuoi", ten: "Cuối buổi", khoi: "Cuối buổi, ngày mai", ...(thieuNguon
      ? { so: "–", duoi: loiNgay || cuoi.loi ? "chưa đọc đủ" : "đang đọc" } : { so: `${xong}/${cuoi.ds!.length}`, duoi: "việc xong", can: pha === "cuoi" && xong < cuoi.ds!.length }) },
  ];
}

export function DaiNamSo() {
  return <DaiSo nhan="Năm số hôm nay, chạm để tới khối" ma="DaiNamSo" cacO={useNamO().map((o) => ({ ...o, doc: o.ma === "ban" && o.can ? "đơn, " : "" }))} />;
}

/** Dải số chung (TKY-03 dùng lại cho trang Tổng kết): mỗi ô một số, chạm thì tới `ma`. `doc`: chữ thêm cho trình đọc màn hình. `hep`: dưới 350 px câu
 * dưới số được xuống dòng, cho dải có nhiều câu dài hơn bề ngang ấy (TKY-16). */
export function DaiSo({ nhan, ma, cacO, hep }: { nhan: string; ma: string; hep?: boolean; cacO: (O & { doc?: string })[] }) {
  const toi = useToi();
  // Cột đều nhau, cột nào chữ dài hơn thì tự nới: ở 320 px không ô nào có số phải xuống dòng, chỉ câu *chưa đọc được* mới hai dòng.
  return <nav aria-label={nhan} data-component={ma} style={{ gridTemplateColumns: `repeat(${cacO.length},minmax(min-content,1fr))` }}
    className="grid gap-1 pb-2 text-center tabular-nums max-sm:px-2 max-[349px]:gap-0.5 max-[349px]:px-1 sm:gap-2">
    {cacO.map((o) => <button key={o.ma} type="button" data-o={o.ma} data-can={o.can || undefined} onClick={() => toi(o.ma)}
      aria-label={`${o.ten}: ${o.so === "–" ? "" : `${o.so} ${o.doc ?? ""}`}${o.duoi}, tới khối ${o.khoi}`}
      className={cn("min-h-20 min-w-0 rounded-lg border py-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none",
        o.can ? "border-transparent bg-brand-soft text-brand-soft-foreground" : "bg-card active:bg-muted")}>
      <span className="block whitespace-nowrap">{o.ten}</span>
      <strong className="block text-xl font-bold whitespace-nowrap">{o.so}</strong>
      <span className={cn("block", !/đọc/.test(o.duoi) && "whitespace-nowrap", hep && "max-[349px]:whitespace-normal")}>{o.duoi}</span>
    </button>)}
  </nav>;
}
