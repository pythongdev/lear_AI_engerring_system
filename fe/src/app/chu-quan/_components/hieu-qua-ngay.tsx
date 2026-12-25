"use client";
// TQ3-15 (ADR-175 điểm 6), tách hai ở HNG-01: đề xuất N1–N7, và ba số hiệu quả của ngày. Ba số và mọi đề xuất là của backend; màn chỉ ghép câu từ `rule_code` và
// `params`, giữ nguyên thứ tự, không giữ ngưỡng. Mỗi câu mở đúng ngăn hay trang có con số căn cứ. Chỉ N1 mang tên, là người đã báo nghỉ.

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import { loiDocHomNay, tenThu, type useNhipNgay, type ViecNgay } from "./du-lieu-hom-nay";
import type { useTongKetKy } from "./du-lieu-tong-ket-ky";
import { khoaDeXuatNgay } from "./du-lieu-tong-quan";
import { BaSo, dinhDangSo, dinhDangTien, soThapPhan } from "./khoi-doanh-thu-ky";
import { DongMoNgan, gioPhut, KhoiNgay, LoiNguon, TheKhoi } from "./khoi-ngay";
import { leChu } from "./khung-trang";
import { NganTungBan } from "./luc-nay";
import { soBan, tenBanHien } from "./nhan-ban";
import { NganGio } from "./nhip-ngay";

type DeXuatNgay = components["schemas"]["OwnerDayProposals"];
type DeXuat = DeXuatNgay["proposals"][number];

/** `bat`: dải năm số chờ có ngày bán, để cùng lượt đọc với khối đề xuất (HNG-02). */
export function useDeXuatNgay(bat = true) {
  const api = useApi();
  return useQuery<DeXuatNgay, ApiFailure>({
    queryKey: khoaDeXuatNgay, enabled: bat,
    queryFn: async () => {
      const r = await call(api.GET("/owner-day-proposals"));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

const ngayThang = (ngay: string) => ngay.split("-").slice(1).reverse().join("/");
/** Việc nên làm, và con số căn cứ của nó. */
export function cauDeXuatNgay({ rule_code, params: p }: DeXuat, sale_date: string): { chinh: string; phu: string } {
  const don = dinhDangSo(p.order_count ?? 0);
  const thuong = p.usual_orders === null ? "" : `, thường ${soThapPhan(p.usual_orders)}`;
  switch (rule_code) {
    case "N7": return { chinh: `Làm món cho ${p.tables.map((b) => tenBanHien(b.table_labels.map(soBan).join(" + "))).join(", ")} trước`,
      phu: `Đợi ${p.tables.map((b) => b.waiting_minutes).join(", ")} phút, còn thiếu món` };
    case "N4": return { chinh: `Cho một người đi giao từ ${p.quiet_from}`, phu: `${don} đơn giao đang chờ, ${tenThu(sale_date)} thường vắng từ lúc ấy` };
    case "N6": return { chinh: "Hôm nay vắng hơn hẳn thường ngày", phu: `${don} đơn đầu buổi${thuong}` };
    case "N5": return { chinh: "Hôm nay bán ít hơn hẳn thường ngày", phu: `${don} đơn cả ngày${thuong}` };
    case "N2": return { chinh: "Gọi thêm người hôm nay", phu: `POS khai ${p.worker_count} người, cần ${p.minimum_workers}` };
    case "N1": return { chinh: `Xếp người thay ${p.people.map((n) => n.display_name).join(", ")} ngày mai`, phu: "Đã báo nghỉ ngày mai" };
    case "N3": return { chinh: `Đối soát ${p.dates.length} ngày cũ`, phu: `${p.dates.map(ngayThang).join(", ")} chưa đối soát` };
  }
}

type MaNgan = "ban" | "hen" | "mon" | "gio";
/** Bảy đề xuất N1–N7 của ngày. HNG-01: tạm đứng trên sáu khối, luôn hiện, tới khi mỗi đề xuất có chỗ trong khối của nó (HNG-04…HNG-08). */
export function DeXuatNgayBan({ ngay, nhip, moNguoiMai }: {
  ngay: string; nhip: ReturnType<typeof useNhipNgay>;
  /** Ngăn có sẵn của trang: *Người làm ngày mai*. */
  moNguoiMai: () => void;
}) {
  const q = useDeXuatNgay();
  const [mo, setMo] = useState<MaNgan | null>(null);
  const d = q.data;
  // N2 (gọi thêm người) đã là nhãn *Thiếu N người* và câu POS khai ở khối *Người và việc* (HNG-04).
  const con = d?.proposals.filter((x) => x.rule_code !== "N2") ?? [];
  const viecMo: Partial<Record<DeXuat["rule_code"], () => void>> = {
    N7: () => setMo("ban"), N4: () => setMo("hen"), N6: () => setMo("gio"), N5: () => setMo("gio"), N1: moNguoiMai,
  };
  return <KhoiNgay id="de-xuat" ma="DeXuatNgay" ten="Đề xuất">
    <div className="space-y-3">
      {q.isError && <LoiNguon>{d ? `Chưa đọc lại được đề xuất. Đang hiện bản lúc ${gioPhut(d.read_at)}.` : "Chưa đọc được đề xuất của ngày."} {loiDocHomNay(q.error)}</LoiNguon>}
      {(q.isPending || d) && <TheKhoi>
        {q.isPending && <p role="status" className="p-3">Đang đọc đề xuất…</p>}
        {d && (con.length === 0 ? <p className="p-3">{d.proposals.length === 0 ? "Không có gì phải để ý thêm." : "Việc về người hôm nay nằm ở khối Người và việc."}</p>
          : <ul aria-label="Đề xuất" className="divide-y">{con.map((x) => {
            const cau = cauDeXuatNgay(x, d.sale_date);
            return <li key={x.rule_code}>{x.rule_code === "N3"
              ? <Button asChild variant="ghost" className="h-auto min-h-14 w-full justify-start gap-3 rounded-none px-3 py-2 text-left text-base font-normal whitespace-normal">
                <Link href={`/chu-quan/tong-ket?ngay=${x.params.dates[0]}`}>
                  <span className="min-w-0 flex-1"><span className="block font-semibold">{cau.chinh}</span><span className="block text-sm text-muted-foreground">{cau.phu}</span></span>
                  <ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" />
                </Link></Button>
              : <DongMoNgan {...cau} onClick={viecMo[x.rule_code]} />}</li>;
          })}</ul>)}
      </TheKhoi>}
      <p className={`text-sm text-muted-foreground ${leChu}`}>Đề xuất là gợi ý, chủ quán quyết.</p>
    </div>
    {(mo === "ban" || mo === "hen" || mo === "mon") && <NganTungBan tab={mo} doiTab={setMo} dong={() => setMo(null)} />}
    {mo === "gio" && <NganGio ngay={ngay} nay={nhip} dong={() => setMo(null)} />}
  </KhoiNgay>;
}

/** Ba số của ngày; `children` là thẻ từng người. */
export function HieuQuaNgay({ ky, viec, children }: { ky: ReturnType<typeof useTongKetKy>; viec: { ds: ViecNgay[] | undefined; loi: boolean }; children: ReactNode }) {
  const nay = ky.data?.current;
  const chuaCo = (loi: boolean) => loi ? "Chưa đọc được" : "Đang đọc…";
  const so = (v: string | null | undefined) => v === undefined ? chuaCo(ky.isError) : v ?? "Chưa tính được";
  const tien = so(nay && (nay.revenue_per_work_day_vnd === null ? null : dinhDangTien(nay.revenue_per_work_day_vnd)));
  const don = so(nay && (nay.orders_per_person === null ? null : soThapPhan(nay.orders_per_person)));
  return <KhoiNgay id="ng-hq" ma="HieuQuaNgay" ten="Kết quả từng người"
    tom={!nay ? `${chuaCo(ky.isError)} số của ngày`.replace("… số", " số") : nay.revenue_per_work_day_vnd === null ? "Có số khi có người đi làm và có đơn" : `${tien} và ${don} đơn mỗi người`}>
    <div className="space-y-3">
      <TheKhoi>
        <ul aria-label="Hiệu quả của ngày" className="grid grid-cols-3 divide-x">
          <BaSo ten="Tiền mỗi người" so={tien} />
          <BaSo ten="Đơn mỗi người" so={don} />
          <BaSo ten="Việc giao xong" so={!viec.ds ? chuaCo(viec.loi) : viec.ds.length === 0 ? "Không có việc" : `${viec.ds.filter((v) => v.done).length}/${viec.ds.length}`} />
        </ul>
      </TheKhoi>
      {children}
    </div>
  </KhoiNgay>;
}
