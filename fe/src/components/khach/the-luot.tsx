"use client";

import { Bike, Check, CircleCheck, Clock, Flame, Info, Send, ShoppingBag, User, X } from "lucide-react";
import type { ComponentType } from "react";
import type { components } from "@/lib/api/schema";

type Don = components["schemas"]["CustomerOrder"];

export const trangThai: Record<string, string> = { new: "Chờ xác nhận", pending_confirmation: "Chờ xác nhận", confirmed: "Đã xác nhận", in_progress: "Đang làm",
  delivering: "Đang giao", delivered: "Đã giao", completed: "Hoàn tất", rejected: "Đã từ chối", cancelled: "Đã huỷ" };
export const tenKenh = (c: string) => (c === "delivery" ? "Giao tận nơi" : c === "pickup" ? "Đến lấy" : c);

const CHO = new Set(["new", "pending_confirmation"]);
const HONG = new Set(["rejected", "cancelled"]);
const XONG = new Set(["delivered", "completed"]);
const MAU_NHAN = { cho: "bg-brand-soft text-brand-soft-foreground", dang: "bg-muted text-foreground", xong: "bg-success/10 text-success", hong: "bg-destructive/10 text-destructive" };
const loaiNhan = (st: string) => (CHO.has(st) ? "cho" : HONG.has(st) ? "hong" : XONG.has(st) ? "xong" : "dang");
const BIEU_TUONG_NHAN = { cho: Clock, dang: Check, xong: CircleCheck, hong: X };

/** `ban`: bàn món đã chuyển vào (VDB-13). Đơn ấy là đơn huỷ ở sổ quán, nhưng với khách thì món vẫn đang tới. */
export function NhanTrangThai({ st, ban }: { st: string; ban?: string | null }) {
  const loai = ban ? "dang" : loaiNhan(st);
  const Icon = BIEU_TUONG_NHAN[loai];
  return <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${MAU_NHAN[loai]}`}>
    <Icon aria-hidden="true" size={14} />{ban ? "Đã vào bàn" : trangThai[st] ?? st}
  </span>;
}

const tenBan = (nhan: string) => /^bàn\b/i.test(nhan.trim()) ? nhan.trim() : `Bàn ${nhan.trim()}`;

type Ca = { o: "so" | "bieu-tuong"; so?: number; Icon?: ComponentType<{ size?: number; "aria-hidden"?: boolean | "true" }>; nho: string; mau: string; h: string; p: string };

// DKL-05: sáu ca của bản thiết kế, chọn theo status + orders_ahead (ADR-157: chỉ để tham khảo, không đoán giờ).
// Ca "đã nhận, chưa có số" (confirmed + null — đơn hẹn giờ chưa xuống bếp hay đơn ngày khác) không có trong bản thiết kế:
// không được hiện "Đã ra hết" cho đơn chưa làm. Lượt đầu tiên + nhắc giờ cho đơn ngày khác (DKL-01 c) cần giờ hẹn mà
// CustomerOrder chưa trả — để sau.
function chonCa(d: Don): Ca {
  const giao = d.channel_code === "delivery";
  if (CHO.has(d.status)) return { o: "bieu-tuong", Icon: Clock, nho: "CHỜ NHẬN", mau: "bg-muted text-muted-foreground",
    h: "Quán đang xem đơn của bạn", p: "Khi quán nhận đơn, bạn sẽ thấy còn bao nhiêu lượt trước mình." };
  if (d.seated_table_label) return { o: "bieu-tuong", Icon: Check, nho: "VÀO BÀN", mau: "bg-brand text-brand-foreground",
    h: `Món của bạn đã chuyển vào ${tenBan(d.seated_table_label)}`, p: "Bạn không phải đặt lại. Quét mã QR ở bàn để xem món và gọi thêm; trả tiền chung ở bàn." };
  // DKL-01 (a), chủ repo 2026-12-10: từ chối/huỷ thì cảm ơn khách và một trong hai người (quầy, chủ quán) gọi điện cho khách.
  if (HONG.has(d.status)) return { o: "bieu-tuong", Icon: X, nho: d.status === "rejected" ? "TỪ CHỐI" : "ĐÃ HUỶ", mau: "bg-destructive/10 text-destructive",
    h: d.status === "rejected" ? "Quán không nhận được đơn này" : "Đơn đã huỷ", p: "Cảm ơn bạn đã đặt món. Quán sẽ gọi điện cho bạn để trao đổi thêm." };
  if (XONG.has(d.status)) return { o: "bieu-tuong", Icon: CircleCheck, nho: "XONG", mau: "bg-success text-success-foreground",
    h: giao ? "Đơn đã giao tới bạn" : "Bạn đã nhận món", p: "Chúc bạn ngon miệng. Cảm ơn đã đặt ở quán!" };
  if (d.orders_ahead === null) {
    if (d.status === "confirmed") return { o: "bieu-tuong", Icon: Check, nho: "ĐÃ NHẬN", mau: "bg-brand text-brand-foreground",
      h: "Quán đã nhận đơn của bạn", p: "Quán sẽ làm đơn theo giờ bạn hẹn." };
    return { o: "bieu-tuong", Icon: giao ? Bike : ShoppingBag, nho: "ĐÃ RA HẾT", mau: "bg-brand text-brand-foreground",
      h: !giao ? "Món đã xong, mời bạn tới lấy" : d.status === "delivering" ? "Món đã làm xong, đang giao tới bạn" : "Món đã làm xong, đang chờ giao",
      p: "Quán đã làm xong mọi món trong đơn." };
  }
  if (d.orders_ahead === 0) return { o: "so", so: 0, nho: "LƯỢT TRƯỚC", mau: "bg-brand text-brand-foreground",
    h: "Bạn là lượt kế tiếp", p: "Không còn lượt nào đặt trước bạn đang chờ món." };
  return { o: "so", so: d.orders_ahead, nho: "LƯỢT TRƯỚC", mau: "bg-brand text-brand-foreground",
    h: `Còn ${d.orders_ahead} lượt trước bạn`, p: "Là số đơn đặt trước bạn hôm nay còn đang chờ món." };
}

const TOI_DA_HINH = 6;
function HangLuot({ n }: { n: number }) {
  const hien = Math.min(n, TOI_DA_HINH);
  return <div data-component="HangLuot" aria-hidden="true" className="mt-4 flex items-center gap-1.5 overflow-hidden rounded-xl bg-muted p-3">
    {Array.from({ length: hien }, (_, i) => <span key={i} data-nguoi className="grid size-[26px] shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground"><User size={14} /></span>)}
    {n > hien && <span className="text-sm font-bold text-muted-foreground">+{n - hien}</span>}
    <span className="text-sm text-muted-foreground">→</span>
    <span className="inline-flex h-[26px] shrink-0 items-center gap-1 rounded-lg bg-brand px-2.5 text-sm font-bold text-brand-foreground"><User size={14} />Bạn</span>
  </div>;
}

const BUOC_IC = [Send, Check, Flame];
function CacBuocDon({ d }: { d: Don }) {
  const giao = d.channel_code === "delivery";
  const xong = XONG.has(d.status);
  const hienTai = CHO.has(d.status) ? 0 : d.status === "confirmed" ? 1 : 2;
  const ten = ["Đã gửi", "Quán nhận", "Đang làm", giao ? "Đã giao" : "Đã lấy"];
  const ic = [...BUOC_IC, giao ? Bike : ShoppingBag];
  return <ol data-component="CacBuocDon" aria-label="Các bước của đơn" className="mt-4 grid grid-cols-4 gap-1">
    {ten.map((t, i) => {
      const daXong = xong || i < hienTai;
      const dang = !xong && i === hienTai;
      const Icon = daXong ? Check : ic[i];
      return <li key={t} aria-current={dang ? "step" : undefined}
        className={`relative pt-[34px] text-center text-xs leading-tight ${daXong || dang ? "text-foreground" : "text-muted-foreground"} ${dang ? "font-bold" : ""}`}>
        {i > 0 && <span aria-hidden="true" className={`absolute top-[13px] right-1/2 -left-1/2 h-[3px] ${daXong || dang ? "bg-brand" : "bg-border"}`} />}
        <span aria-hidden="true" className={`absolute top-0 left-1/2 z-[1] grid size-7 -translate-x-1/2 place-items-center rounded-full border-2 ${daXong ? "border-brand bg-brand text-brand-foreground" : dang ? "border-brand bg-card text-brand ring-4 ring-brand/20" : "border-border bg-card"}`}>
          <Icon size={14} />
        </span>
        {t}
      </li>;
    })}
  </ol>;
}

export function TheLuotCuaBan({ d }: { d: Don }) {
  const ca = chonCa(d);
  const coSo = !HONG.has(d.status) && !XONG.has(d.status) && d.orders_ahead !== null;
  return <section data-component="TheLuotCuaBan" aria-label="Lượt của bạn" aria-live="polite" className="rounded-2xl border border-border bg-card p-4 shadow-sm">
    <div className="mb-3 flex items-center gap-2">
      <span className="flex-1 text-sm text-muted-foreground"><span>{tenKenh(d.channel_code)} · </span><b className="text-base text-foreground">Đơn #{d.sales_order_id}</b></span>
      <NhanTrangThai st={d.status} ban={d.seated_table_label} />
    </div>
    <div className="flex items-center gap-4">
      <div className={`flex size-[88px] shrink-0 flex-col items-center justify-center rounded-3xl leading-none ${ca.mau}`}>
        {ca.o === "so" ? <b className="text-[40px] tracking-tight">{ca.so}</b> : ca.Icon && <ca.Icon size={36} aria-hidden="true" />}
        <small className="mt-1 text-xs font-bold">{ca.nho}</small>
      </div>
      <div className="min-w-0">
        <h2 className="text-xl leading-tight font-semibold">{ca.h}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{ca.p}</p>
      </div>
    </div>
    {coSo && (d.orders_ahead ?? 0) > 0 && <HangLuot n={d.orders_ahead!} />}
    {coSo && <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground"><Info aria-hidden="true" size={14} className="mt-0.5 shrink-0" />
      <span>Chỉ để tham khảo — quán phục vụ theo ai tới trước ăn trước, đôi khi ưu tiên khách vội.</span></p>}
    {!HONG.has(d.status) && <CacBuocDon d={d} />}
    {d.channel_code === "pickup" && (d.status === "confirmed" || d.status === "in_progress") && <p className="mt-4 rounded-xl bg-muted p-3 text-sm"><b>Muốn ngồi ăn tại quán?</b> Tới quán, nói số đơn {d.sales_order_id} với quầy. Quầy chuyển món vào bàn, bạn không phải đặt lại.</p>}
  </section>;
}
