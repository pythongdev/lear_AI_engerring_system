"use client";
// Trang Tổng kết của chủ quán (P4A-03, shop-facts §8.6). Ngày xem đi trên URL, mặc định là sale_date backend trả —
// không dựng từ đồng hồ máy; mọi số là số backend trả, không cộng trừ (ADR-086); món và người giữ thứ tự backend.
// T-407 (chủ repo 2026-12-07): không bày supply_reminders — đó là số của lúc này, không của ngày đang xem; thay bằng
// dòng dẫn sang khối Nguyên liệu ở Quản lý hôm nay, và có lối về trang ấy (T-555: trang Tổng quan cũ đã bỏ).

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useId, type ReactNode } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import { KhungAnHien, NutCaSauKhoi, type BoKhoi } from "./an-hien";
import { ChonLienDoan } from "./chon-lien-doan";
import { DaiSo } from "./dai-nam-so";
import { useDinhDau } from "./dinh-dau";
import { tenThu } from "./du-lieu-hom-nay";
import { CAC_KY, duongKy, kyTuUrl, laNgaySai, maKyDai, ngayGon, ngayKe, tenKyDai, useNhinChungKy, type MaKy, type MaKyDai } from "./du-lieu-tong-ket-dai";
import { useTongQuan } from "./du-lieu-tong-quan";
import { KHOI_NGUYEN_LIEU } from "./khoi-doanh-thu-ky";
import { ngayDu } from "./khoi-ngay";
import { KhoiNhinChungKy, oNhinChung } from "./khoi-nhin-chung-ky";
import { leChu, theSatMep, voTrang } from "./khung-trang";

type TongKet = components["schemas"]["SaleDaySummary"];
const tien = new Intl.NumberFormat("vi-VN");

function Muc({ ten, children }: { ten: string; children: ReactNode }) {
  const id = useId();
  return <section aria-labelledby={id}><Card className={`h-full ${theSatMep}`}>
    <CardHeader><CardTitle><h2 id={id}>{ten}</h2></CardTitle></CardHeader>
    <CardContent className="space-y-3">{children}</CardContent>
  </Card></section>;
}

/** Bốn kỳ trên một trang (TKY-03, ADR-186 điểm 1): `?ky=` thiếu là kỳ ngày, giữ nguyên sổ một ngày đang có. Khung Ẩn/Hiện bọc ngoài cả bốn kỳ nên
 * đổi kỳ thì khối đang mở vẫn mở. Khối mới của lane TKY thêm vào `BO_KY`. */
const BO_KY: BoKhoi = { khoi: ["nhin"], phan: { nhin: ["nhin-nhip", "nhin-lai"] } };
const MO_SAN_KY = ["nhin", "nhin-nhip"];

export function TrangTongKet() {
  const router = useRouter(), thamSo = useSearchParams(), tongQuan = useTongQuan();
  const ky = kyTuUrl(thamSo.get("ky")), dai = maKyDai(ky);
  // Ngày mặc định chỉ đến từ backend; tham số có mặt được gửi nguyên để backend kiểm tra.
  const ngay = thamSo.get("ngay") ?? tongQuan.data?.sale_date;
  const chuaCoNgay = ngay === undefined && tongQuan.isError;
  return <div className={`${voTrang} max-w-6xl space-y-4`}>
    <KhungAnHien bo={BO_KY} moSan={MO_SAN_KY} daDoc={ngay !== undefined || tongQuan.isError} ngay={ngay} laChuQuan={undefined}>
      {dai ? <DauKyDai ky={ky} period={dai} ngay={ngay} /> : <DauKyNgay ngay={ngay} homNay={tongQuan.data?.sale_date} />}
      <div className={leChu}><ChonLienDoan nhan="Chọn kỳ" cacMuc={CAC_KY} dangChon={ky} chon={(moi) => router.push(duongKy(moi, ngay))} /></div>
      {!dai ? <SoMotNgay ngay={ngay} loiNgayBan={chuaCoNgay} /> : chuaCoNgay
        ? <Alert role="alert"><AlertDescription>Không đọc được ngày bán hiện tại. Hãy thử lại.</AlertDescription></Alert>
        : <><DongKyDai period={dai} ngay={ngay} /><KhoiNhinChungKy period={dai} ngay={ngay} /></>}
    </KhungAnHien>
  </div>;
}

const TEN_KY: Record<MaKy, string> = { ngay: "Ngày", tuan: "Tuần", thang: "Tháng", nam: "Năm" };
/** Đầu trang dính: tên trang, kỳ đang xem, nút kỳ trước, kỳ sau; `null` là không sang được. `dai` là dải số ngay dưới. */
function DauTrangKy({ ky, chu, truoc, sau, dai }: { ky: MaKy; chu: ReactNode; truoc: string | null; sau: string | null; dai?: ReactNode }) {
  const router = useRouter(), dinh = useDinhDau();
  const nut = (nhan: string, toi: string | null, Hinh: typeof ChevronLeft) => <Button type="button" variant="outline" size="icon" className="min-h-11 min-w-11 shrink-0"
    aria-label={`${TEN_KY[ky]} ${nhan}`} disabled={toi === null} onClick={() => router.push(duongKy(ky, toi!), { scroll: false })}><Hinh aria-hidden="true" className="size-5" /></Button>;
  return <div ref={dinh} className="sticky top-0 z-20 border-b bg-background max-sm:-mt-4 sm:-mx-2 sm:px-2">
    <header data-component="DauTrangKy" className={`flex items-center gap-2 py-2 ${leChu}`}>
      <div className="min-w-0 flex-1"><h1 className="text-2xl font-semibold">Tổng kết</h1><p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">{chu}</p></div>
      {nut("trước", truoc, ChevronLeft)}{nut("sau", sau, ChevronRight)}
    </header>
    {dai}
  </div>;
}
function DauKyNgay({ ngay, homNay }: { ngay: string | undefined; homNay: string | undefined }) {
  const truoc = ngay ? ngayKe(ngay, -1) : null;
  return <DauTrangKy ky="ngay" chu={truoc && ngay ? `${tenThu(ngay)} ${ngayDu(ngay)}` : "Sổ một ngày"} truoc={truoc} sau={truoc && ngay && homNay && ngay < homNay ? ngayKe(ngay, 1) : null} />;
}
function DauKyDai({ ky, period, ngay }: { ky: MaKy; period: MaKyDai; ngay: string | undefined }) {
  const q = useNhinChungKy(period, ngay), d = laNgaySai(q.error) ? undefined : q.data, k = d?.period;
  return <DauTrangKy ky={ky} chu={k ? tenKyDai(k) : q.isError ? "Chưa đọc được kỳ" : "Đang đọc…"}
    truoc={k?.first_sale_date && k.first_sale_date < k.from ? ngayKe(k.from, -1) : null} sau={k && k.end < k.today ? ngayKe(k.end, 1) : null}
    dai={d && <DaiSo nhan="Số chính của kỳ, chạm để tới khối" ma="DaiSoKy" cacO={oNhinChung(d)} />} />;
}
function DongKyDai({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  const k = useNhinChungKy(period, ngay).data?.period, dau = k?.first_sale_date;
  return <NutCaSauKhoi luc={k && <span className="text-sm text-muted-foreground tabular-nums">{k.sale_days} ngày bán{dau && dau > k.from && dau <= k.to && `, số có từ ${ngayGon(dau)}`}</span>} />;
}

function SoMotNgay({ ngay, loiNgayBan }: { ngay: string | undefined; loiNgayBan: boolean }) {
  const router = useRouter(), api = useApi();
  const query = useQuery<TongKet, ApiFailure>({
    queryKey: ["sale-day-summary", ngay],
    enabled: ngay !== undefined,
    queryFn: async () => {
      const r = await call(api.GET("/sale-days/{sale_date}/summary", {
        params: { path: { sale_date: ngay! } },
      }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
  const loiNgay = query.error?.kind === "rejected" && query.error.status === 400 && query.error.code === "invalid_request";
  const data = loiNgay ? undefined : query.data;
  // Lỗi tổng quan chỉ chặn trang khi cần nó để biết ngày.
  const loi = query.isError || loiNgayBan;

  return <div className="space-y-4">
    <div className={`flex flex-wrap items-end justify-between gap-2 ${leChu}`}>
      <div className="space-y-2">
      <Label htmlFor="ngay-ban">Ngày bán</Label>
      <Input id="ngay-ban" type="date" value={ngay ?? ""} className="min-h-11 w-auto"
        onChange={(event) => {
          if (event.target.value) router.push(duongKy("ngay", event.target.value));
        }} />
      </div>
      <Link href="/chu-quan/hom-nay" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">Về Quản lý hôm nay</Link>
    </div>
    {query.isPending && !loi && <p role="status" className={leChu}>Đang đọc tổng kết…</p>}
    {loi && <Alert role="alert"><AlertDescription>
      {loiNgay ? "Ngày không hợp lệ. Hãy chọn lại ngày bán."
        : !query.isError ? "Không đọc được ngày bán hiện tại. Hãy thử lại."
        : data ? "Không đọc được tổng kết mới. Đang hiện bản đọc trước của ngày bán đã chọn."
          : "Không đọc được tổng kết. Hãy thử lại."}
    </AlertDescription></Alert>}
    {data && <div className="grid gap-4 md:grid-cols-2">
      <Muc ten="Doanh thu">
        <dl className="space-y-2">
          <div><dt>Phiên bàn</dt><dd>{tien.format(data.revenue.table_session_vnd)} đ</dd></div>
          <div><dt>Đơn lẻ</dt><dd>{tien.format(data.revenue.standalone_vnd)} đ</dd></div>
          <div><dt>Hoàn tiền</dt><dd>{tien.format(data.revenue.refunds_vnd)} đ</dd></div>
          <div className="font-semibold"><dt>Tổng</dt><dd>{tien.format(data.revenue.total_vnd)} đ</dd></div>
        </dl>
        <p>{data.revenue.reconciliation_status === null ? "Chưa đối soát"
          : data.revenue.reconciliation_status === "reconciled" ? "Đã đối soát" : "Đã mở lại đối soát"}</p>
        {data.revenue.paper_entries_pending > 0 && <p>{data.revenue.paper_entries_pending} mục sổ giấy còn chờ</p>}
      </Muc>
      <Muc ten="Món bán chạy">
        {data.best_sellers.items.length === 0 && data.best_sellers.combos.length === 0 && <p>Chưa bán món nào trong ngày.</p>}
        <div role="group" aria-label="Món">
          <h3 className="font-medium">Món</h3>
          <ul>{data.best_sellers.items.map((item) => <li key={item.menu_item_id}>{item.name}: {item.quantity}</li>)}</ul>
        </div>
        <div role="group" aria-label="Combo">
          <h3 className="font-medium">Combo</h3>
          <ul>{data.best_sellers.combos.map((item) => <li key={item.menu_combo_id}>{item.name}: {item.quantity}</li>)}</ul>
        </div>
      </Muc>
      <Muc ten="Hiệu suất nhân viên">
        <ul className="space-y-4">{data.staff.map((person) => <li key={person.person_id}>
          <h3 className="font-medium">{person.display_name}</h3>
          <p>{person.worked ? "Có đi làm" : "Không đi làm"}</p>
          <p>Đơn ghi ở quầy: {person.counter_orders}</p>
          <p>Lần đi giao: {person.deliveries}</p>
          <p>Lần huỷ: {person.cancellations}</p>
          <p>Lần hoàn tiền: {person.refunds}</p>
        </li>)}</ul>
      </Muc>
    </div>}
    {data && <p className={`text-sm text-muted-foreground ${leChu}`}>
      Nguyên liệu sắp hết là số của lúc này, không theo ngày đang xem: xem khối{" "}
      <Link href={`/chu-quan/hom-nay#${KHOI_NGUYEN_LIEU}`} className="underline">Nguyên liệu</Link> ở Quản lý hôm nay.
    </p>}
  </div>;
}
