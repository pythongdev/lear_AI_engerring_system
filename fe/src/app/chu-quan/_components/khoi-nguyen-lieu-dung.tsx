"use client";
// TKY-07 (ADR-186 điểm 3): khối *Nguyên liệu* của tuần, tháng, năm, theo hàm `kNL` của bản mẫu docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html.
// Lượng, tiền, giá, phần dư đều là số backend. Phần dư gọi đúng là *còn trong kho hoặc đã hỏng*: máy không ghi hỏng nên không gọi là hao hụt.

import { useState } from "react";

import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import type { components } from "@/lib/api/schema";

import { PhanGap } from "./an-hien";
import { ngayGon, tienGon, type MaKyDai } from "./du-lieu-tong-ket-dai";
import { dinhDangTien as tien, soThapPhan } from "./khoi-doanh-thu-ky";
import { KhoiKy, useCuaKy } from "./khoi-ky";
import { DongSo } from "./khoi-ngay";

type K = components["schemas"];
type NL = K["OwnerPeriodSupplies"];
type Thu = K["OwnerPeriodSupply"];
const phu = "text-sm text-muted-foreground";
const luong = (s: string, dv: string | null) => `${soThapPhan(s)}${dv ? ` ${dv}` : ""}`;
const thuong = (s: string) => s[0].toLowerCase() + s.slice(1);

export function KhoiNguyenLieuDung({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  const q = useCuaKy<NL>("supplies", period, ngay, (api, query) => api.GET("/owner-periods/supplies", { params: { query } }));
  return <KhoiKy ma="nl" cn="NguyenLieuKy" ten="Nguyên liệu" chuKhoi="phần nguyên liệu" q={q} ngay={ngay}
    tom={(d) => d.used_vnd === null ? "Chưa tính được tiền nguyên liệu" : `Hết ${tienGon(d.used_vnd)}${d.revenue_percent === null ? "" : `, bằng ${d.revenue_percent}% tiền bán`}${d.previous_revenue_percent === null ? "" : `, kỳ trước ${d.previous_revenue_percent}%`}`}>
    {(d) => <><DungNhieu d={d} /><GiaDoi d={d} /><MuaDung d={d} /></>}
  </KhoiKy>;
}

/** Điều còn thiếu của một thứ, để số tiền không bị hiểu là đã đủ. */
function thieu(x: Thu): string | null {
  return [x.missing_price_days > 0 && (x.cost_vnd === null ? "chưa có giá mua" : `${x.missing_price_days} ngày chưa có giá mua`), x.missing_usage_days > 0 && `${x.missing_usage_days} ngày chưa ghi lượng dùng`, x.estimated_days > 0 && `${x.estimated_days} ngày lấy theo trung bình`].filter(Boolean).join(", ") || null;
}

function DungNhieu({ d }: { d: NL }) {
  const [dang, setDang] = useState<DangXem>("the");
  const ds = d.items.filter((x) => x.used_quantity !== null || x.missing_usage_days > 0), dau = ds.filter((x) => x.cost_vnd !== null).slice(0, 2), cao = Math.max(1, dau[0]?.cost_vnd ?? 0);
  return <PhanGap id="nl-dung" ma="DungNhieu" ten="Dùng nhiều tiền nhất" tom={dau.length === 0 ? "Chưa tính được tiền thứ nào" : dau.map((x, i) => `${i ? thuong(x.name) : x.name} ${tienGon(x.cost_vnd!)}`).join(", ")}><div className="space-y-2 px-3 pb-3 tabular-nums">
    {ds.length === 0 ? <p>Kỳ này chưa ghi lượng dùng của thứ nào.</p> : <ChuyenDangXem nhan="Dạng hiển thị nguyên liệu đã dùng" dangChon={dang} chon={setDang} />}
    {ds.length > 0 && <ul aria-label="Nguyên liệu đã dùng" className={dang === "gon" ? "" : "divide-y"}>{ds.map((x) => {
      const dung = x.used_quantity === null ? "–" : luong(x.used_quantity, x.purchase_unit), con = thieu(x);
      if (dang === "gon") return <li key={x.supply_item_id} className="flex justify-between gap-3 py-1 text-sm"><span className="min-w-0 [overflow-wrap:anywhere]">{x.name}</span><b className="shrink-0">{dung}</b></li>;
      return <DongSo key={x.supply_item_id} ten={x.name} phu={<>{x.used_quantity !== null && `Dùng ${dung}`}{con && `${x.used_quantity !== null ? ", " : ""}${con}`}
        {dang === "the" && x.cost_vnd !== null && <span aria-hidden="true" className="mt-1 block h-1.5 rounded-full bg-brand" style={{ width: `${Math.round(x.cost_vnd * 100 / cao)}%` }} />}</>}
        so={<><b>{x.cost_vnd === null ? "Chưa có" : dang === "the" ? tienGon(x.cost_vnd) : tien(x.cost_vnd)}</b>
          {dang === "danh-sach" && x.cost_percent !== null && <span className={`block ${phu}`}>{x.cost_percent}% nguyên liệu</span>}</>} />; })}</ul>}
    <p className={phu}>Lượng đã dùng nhân giá mua gần nhất.{d.unassigned_purchases_vnd > 0 && ` Còn ${tien(d.unassigned_purchases_vnd)} mua hàng chưa ghi là thứ nào, không nằm trong danh sách này.`}</p>
  </div></PhanGap>;
}

function GiaDoi({ d }: { d: NL }) {
  const ds = d.price_changes, moc = ngayGon(d.price_base_date), len = ds.some((x) => x.change_percent > 0);
  const chuaCo = [d.no_price.length > 0 && `Chưa có giá mua: ${d.no_price.join(", ")}.`, d.no_previous_price.length > 0 && `Chưa có giá ngày ${moc} để so: ${d.no_previous_price.join(", ")}.`].filter(Boolean).join(" ");
  // Không thứ nào có đủ hai giá thì không được nói "giá không đổi".
  const coSo = d.price_compared_items > 0;
  return <PhanGap id="nl-gia" ma="GiaDoi" ten="Giá mua thay đổi" tom={ds.length > 0 ? ds.slice(0, 2).map((x, i) => `${i ? thuong(x.name) : x.name} ${x.change_percent > 0 ? "lên" : "xuống"} ${Math.abs(x.change_percent)}%`).join(", ") : coSo ? "Giá không đổi" : "Chưa có giá để so"}><div className="space-y-2 px-3 pb-3 tabular-nums">
    {ds.length === 0 ? <p>{coSo ? "Những thứ có đủ hai giá đều mua bằng giá cũ." : "Chưa thứ nào có đủ giá cũ và giá mới để so."}</p>
      : <ul aria-label="Giá mua thay đổi" className="divide-y">{ds.map((x) => <DongSo key={x.supply_item_id} ten={x.name} phu={`Từ ${tien(x.previous_unit_price_vnd)} ${x.change_percent > 0 ? "lên" : "xuống"} ${tien(x.unit_price_vnd)}${x.purchase_unit ? ` một ${x.purchase_unit}` : ""}`}
        so={<><b>{x.change_percent > 0 ? "+" : "−"}{Math.abs(x.change_percent)}%</b>{x.extra_cost_vnd !== null && x.extra_cost_vnd !== 0 && <span className={`block ${phu}`}>{x.extra_cost_vnd > 0 ? "thêm" : "bớt"} {tienGon(Math.abs(x.extra_cost_vnd))}</span>}</>} />)}</ul>}
    <p className={phu}>So với giá ngày {moc}.{len && d.price_rise_cost_vnd > 0 && ` Lên giá làm kỳ này tốn thêm khoảng ${tien(d.price_rise_cost_vnd)}.`}{chuaCo && ` ${chuaCo}`}</p>
  </div></PhanGap>;
}

function MuaDung({ d }: { d: NL }) {
  const ds = d.items.filter((x) => x.used_quantity !== null || x.purchased_quantity !== "0" || x.purchased_vnd > 0);
  const du = (x: Thu) => x.difference_quantity === null ? "chưa đủ số" : x.difference_quantity === "0" ? "mua bằng dùng"
    : x.difference_quantity.startsWith("-") ? `lấy kho cũ ${luong(x.difference_quantity.slice(1), x.purchase_unit)}` : `dư ${luong(x.difference_quantity, x.purchase_unit)}`;
  return <PhanGap id="nl-mua" ma="MuaDung" ten="Mua so với dùng" tom="Phần dư còn trong kho, hoặc đã hỏng"><div className="space-y-2 px-3 pb-3 tabular-nums">
    {ds.length === 0 ? <p>Kỳ này chưa ghi mua hay dùng thứ nào.</p> : <ul aria-label="Mua so với dùng" className="divide-y">{ds.map((x) => <DongSo key={x.supply_item_id} ten={x.name}
      phu={`Mua ${x.purchased_quantity === "0" && x.purchased_vnd > 0 ? "chưa ghi lượng" : luong(x.purchased_quantity, x.purchase_unit)}, dùng ${x.used_quantity === null ? "chưa ghi" : luong(x.used_quantity, x.purchase_unit)}${x.used_quantity !== null && x.missing_usage_days > 0 ? `, còn ${x.missing_usage_days} ngày chưa ghi lượng dùng` : ""}${x.purchased_vnd > 0 && x.purchased_quantity !== "0" && x.difference_quantity === null && x.missing_usage_days === 0 ? ", có lần mua chưa ghi lượng" : ""}`} so={<b>{du(x)}</b>} />)}</ul>}
    <p className={phu}>Phần dư còn trong kho, hoặc đã hỏng: máy chưa ghi lượng hỏng, lượng đổ bỏ và số đếm kho. Muốn biết thì cuối tuần đếm kho một lần rồi so với số dư này.</p>
  </div></PhanGap>;
}
