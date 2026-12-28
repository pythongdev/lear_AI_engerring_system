"use client";
// QLN-14, HNG-08 (ADR-184): phần *Đóng ngày* — sáu bước theo thứ tự làm. Bốn bước đầu có dấu xong từ hàm bảy việc cuối buổi (`bayViecCuoiBuoi`); đếm két và
// ghi nguyên liệu nhập thì máy không có số để biết nên không có dấu, chỉ mở trang của nó. Ba bước của ngày mai ở *Chuẩn bị ngày mai*. N3 đứng ở bước đếm két.

import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "cn";

import { useNgayBan, useNgayTrang } from "./an-hien";
import { chuaDienCong, useGhiNhanhCuoiBuoi, useSoTienCong, viecHomNay, type MaViecCuoi } from "./du-lieu-hom-nay";
import { useViec } from "./du-lieu-giao-viec";
import { useTongQuan } from "./du-lieu-tong-quan";
import { useBangVanHanh } from "./du-lieu-van-hanh";
import { cauDeXuatNgay, useDeXuatNgay } from "./hieu-qua-ngay";
import { KhoiNgay, leTrong, LoiNguon } from "./khoi-ngay";
import { useDiLam, useViecCuoiBuoi } from "./viec-cuoi-buoi";

type Buoc = { ma: string; ten: string; phu: string; den: string; /** `null`: chưa đọc được; không có: máy không biết đã xong chưa. */ xong?: boolean | null };
const thuong = (s: string) => s[0].toLowerCase() + s.slice(1);

export function DongNgay() {
  const ngay = useNgayBan(), { laChuQuan } = useNgayTrang(), tongQuan = useTongQuan();
  const { ds: bay, loi } = useViecCuoiBuoi(ngay, laChuQuan);
  const diLam = useDiLam(ngay), viec = useViec(), ghi = useGhiNhanhCuoiBuoi(ngay), so = useSoTienCong(ngay, laChuQuan === true), deXuat = useDeXuatNgay(!!ngay);
  // VDB-04 A6: bàn chưa đóng chỉ nhắc, không phải một bước đếm; máy không tự đóng bàn.
  const bang = useBangVanHanh(), chuaDong = bang.data?.sessions.reduce((n, p) => n + p.tables.length, 0) ?? 0;
  const chuaCo = (q: { isError: boolean } | boolean) => (typeof q === "boolean" ? q : q.isError) ? "chưa đọc được" : "đang đọc…";
  const viecNay = viec.data && ngay ? viecHomNay(viec.data.assigned_tasks, ngay) : null;
  const conGhi = ghi.data?.notes.length, conCong = so.data && ngay ? chuaDienCong(so.data, ngay).length : undefined;
  const dau = (ma: MaViecCuoi) => bay?.find((v) => v.ma === ma)?.xong ?? null;
  const buoc: Buoc[] = [
    { ma: "tick", ten: "Tick có đi làm", den: "#ng-mat", xong: dau("tick"), phu: diLam.ds && diLam.chuaTick ? `${diLam.ds.length - diLam.chuaTick.length}/${diLam.ds.length} người` : chuaCo(diLam.loi) },
    { ma: "viec", ten: "Đánh dấu việc giao", den: "#ng-viec", xong: dau("viec"), phu: !viecNay ? chuaCo(viec) : viecNay.length === 0 ? "không có việc hạn hôm nay" : `xong ${viecNay.filter((v) => v.done).length}/${viecNay.length} việc` },
    { ma: "ghi", ten: "Xem lại ghi nhanh", den: "#cuoi-ghi", xong: dau("ghi"), phu: conGhi === undefined ? chuaCo(ghi) : conGhi > 0 ? `${conGhi} ghi chú chưa xong` : "không còn ghi chú nào" },
    ...(laChuQuan ? [{ ma: "luong", ten: "Điền tiền công", den: "#ng-cong", xong: dau("luong"), phu: conCong === undefined ? chuaCo(so) : conCong > 0 ? `còn ${conCong} người` : "đã điền đủ" }] : []),
    { ma: "ket", ten: "Đếm két và đối soát ngày", den: "/chu-quan/tong-ket", phu: "ở trang Tổng kết" },
    { ma: "nl", ten: "Ghi nguyên liệu nhập hôm nay", den: "/chu-quan/khoan-chi", phu: "ở trang Khoản chi" },
  ];
  const biet = buoc.filter((b) => b.xong !== undefined), daXong = biet.filter((b) => b.xong).length, thieu = biet.some((b) => b.xong === null);
  const ke = biet.find((b) => b.xong === false);
  const tiep = ke ? `Tiếp theo: ${thuong(ke.ten)}` : thieu ? (loi ? "Chưa đọc đủ để biết bước nào chưa xong" : "Đang đọc các bước…") : "Còn đếm két và ghi nguyên liệu nhập";
  const n3 = deXuat.data?.proposals.find((x) => x.rule_code === "N3"), cauN3 = n3 && cauDeXuatNgay(n3, deXuat.data!.sale_date);

  return <KhoiNgay id="cuoi-dong" ma="DongNgay" ten={ngay && !thieu ? `Đóng ngày · xong ${daXong}/${biet.length}` : "Đóng ngày"} tom={ngay && tiep}>
    {!ngay ? (tongQuan.isError ? <LoiNguon>Chưa đọc được ngày bán, nên chưa biết đóng ngày nào.</LoiNguon> : <p role="status" className={leTrong}>Đang đọc ngày bán…</p>)
      : <div className="space-y-2 px-3 pb-3">
        <p data-tiep className="text-sm text-muted-foreground">{tiep}.</p>
        {chuaDong > 0 && <p data-chua-dong><Link href="/chu-quan/van-hanh" className="inline-flex min-h-11 items-center font-medium text-destructive underline underline-offset-4">Còn {chuaDong} bàn chưa đóng</Link></p>}
        {!bang.data && bang.isError && <p role="alert" className="text-sm">Chưa đọc được còn bàn nào chưa đóng.</p>}
        <ol aria-label="Các bước đóng ngày" className="divide-y">{buoc.map((b, i) => {
          const lam = b.xong ? "Xem" : b.xong === undefined ? "Mở" : "Làm";
          const nut = { className: "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-end font-semibold underline underline-offset-4", "aria-label": `${lam}: ${b.ten}`, children: lam };
          return <li key={b.ma} className="flex items-center gap-3 py-2">
            <span aria-hidden="true" className={cn("grid size-8 shrink-0 place-items-center rounded-lg text-sm font-semibold tabular-nums", b.xong ? "bg-success/10 text-success" : "bg-muted")}>{b.xong ? <Check className="size-4" /> : i + 1}</span>
            <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
              <p className="font-medium">{b.ten}</p>
              <p className="text-sm text-muted-foreground tabular-nums">{b.xong ? "Đã xong, " : ""}{b.xong ? b.phu : b.phu[0].toUpperCase() + b.phu.slice(1)}</p>
              {b.ma === "ket" && n3 && cauN3 && <Link href={`/chu-quan/tong-ket?ngay=${n3.params.dates[0]}`} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">{cauN3.chinh}: {cauN3.phu}</Link>}
              {b.ma === "ket" && !deXuat.data && deXuat.isError && <p role="alert" className="text-sm">Chưa đọc được còn ngày cũ nào chưa đối soát.</p>}
            </div>
            {b.den.startsWith("#") ? <a href={b.den} {...nut} /> : <Link href={b.den} {...nut} />}
          </li>;
        })}</ol>
        <p className="text-sm text-muted-foreground">Hai bước cuối chủ quán tự xem đã xong chưa, máy không đếm.</p>
      </div>}
  </KhoiNgay>;
}
