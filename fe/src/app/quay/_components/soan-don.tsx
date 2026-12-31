"use client";

import { KhungXuongDoc } from "@/components/shared/khung-tai";
import Link from "next/link";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { BoSoanMon, dongGui, duMon, useGiaCombo, type DongSoan } from "@/components/shared/bo-soan-mon";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { loiSoanDon, useGuiMotLan, useMenuSoan } from "@/components/shared/du-lieu-soan-don";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { call, type ApiResult } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { useBan } from "./du-lieu-hang-cho";

type Phieu = { loai: "ban"; body: components["schemas"]["TableOrderRequest"]; nhan: string }
  | { loai: "dien-thoai"; body: components["schemas"]["PhoneOrderRequest"] };
type DaTao = { sales_order_id: number; total_vnd: number };

export function SoanDon({ dienThoai = false }: { dienThoai?: boolean }) {
  const api = useApi();
  const qc = useQueryClient();
  const menu = useMenuSoan();
  const ban = useBan(!dienThoai);
  const [banId, setBanId] = useState("");
  const [lines, setLines] = useState<DongSoan[]>([]);
  const [cach, setCach] = useState<"door_delivery" | "shop_pickup" | "">("");
  const [sdt, setSdt] = useState("");
  const [diaChi, setDiaChi] = useState("");
  const [gioCan, setGioCan] = useState("");
  const [ten, setTen] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const [bao, setBao] = useState<string | null>(null);
  const quotes = useGiaCombo(lines);
  const hopLe = duMon(lines, quotes) && (dienThoai ? !!(cach && sdt.trim() && gioCan && (cach !== "door_delivery" || diaChi.trim())) : !!banId);

  const { gui: guiPhieu, dangGui, choGuiLai, loi } = useGuiMotLan(
    (p: Phieu): Promise<ApiResult<DaTao>> => p.loai === "ban" ? call(api.POST("/table-orders", { body: p.body })) : call(api.POST("/phone-orders", { body: p.body })), loiSoanDon,
    async (p, data) => {
      setBao(p.loai === "ban" ? `Đã gửi lượt gọi ${p.nhan} · tổng ${tien(data.total_vnd)}` : `Đã tạo đơn ${data.sales_order_id} · tổng ${tien(data.total_vnd)}`);
      setLines([]);
      if (dienThoai) { setCach(""); setSdt(""); setDiaChi(""); setGioCan(""); setTen(""); setGhiChu(""); }
      const results = await Promise.allSettled(["menu", "dining-tables", "counter/queue", "preorder-reminders"].map((key) => qc.invalidateQueries({ queryKey: [key] }, { throwOnError: true })));
      if (results.some((r) => r.status === "rejected")) return "Đã lưu nhưng chưa đọc lại được. Hãy đọc lại dữ liệu.";
    });
  function lapPhieu(): Phieu {
    const submission_code = crypto.randomUUID();
    const dong = lines.map(dongGui);
    return dienThoai ? { loai: "dien-thoai", body: {
      submission_code, handover_code: cach as "door_delivery" | "shop_pickup", customer_phone: sdt,
      delivery_address: cach === "door_delivery" ? diaChi : null,
      customer_needed_at: `${gioCan}:00+07:00`, customer_name: ten.trim() ? ten : null, contact_note: ghiChu.trim() ? ghiChu : null,
      lines: dong,
    } } : { loai: "ban", nhan: ban.data?.tables.find((b) => b.dining_table_id === Number(banId))?.label ?? "", body: {
      submission_code, dining_table_id: Number(banId), lines: dong.map((d, i) => ({ ...d, is_takeaway: lines[i].is_takeaway })),
    } };
  }
  async function gui() {
    if (!choGuiLai && !hopLe) return;
    setBao(null);
    await guiPhieu(lapPhieu);
  }
  const khoa = dangGui || choGuiLai;
  return <div className="space-y-4">
    <h1 className="text-2xl font-semibold">{dienThoai ? "Đơn điện thoại" : "Gọi món tại bàn"}</h1>
    <Link href="/quay" className="underline">Về hàng chờ</Link>
    {bao && <p role="status">{bao}</p>}
    {loi && <Alert variant="destructive"><AlertDescription>{loi}</AlertDescription></Alert>}
    {menu.isPending && <KhungXuongDoc chu="Đang tải menu…" />}
    {menu.isFetching && menu.data && <p role="status">Đang cập nhật…</p>}
    {menu.isError && <Alert variant="destructive"><AlertDescription>Chưa đọc được menu.{menu.data && ` Đang hiện bản đọc lúc ${new Date(menu.dataUpdatedAt).toLocaleTimeString("vi-VN")}.`} <Button onClick={() => void menu.refetch()}>Đọc lại menu</Button></AlertDescription></Alert>}
    {!dienThoai && ban.isPending && <p role="status">Đang tải bàn…</p>}
    {!dienThoai && ban.isError && <Alert variant="destructive"><AlertDescription>Chưa đọc được bàn. <Button onClick={() => void ban.refetch()}>Đọc lại bàn</Button></AlertDescription></Alert>}
    <form onSubmit={(e) => { e.preventDefault(); void gui(); }} className="space-y-4">
      <fieldset disabled={khoa} className="space-y-4">
        {!dienThoai ? ban.data && <label className="block">Bàn
          <select className="ml-2 min-h-11 rounded border px-3" value={banId} onChange={(e) => setBanId(e.target.value)}>
            <option value="">Chọn bàn</option>
            {ban.data?.tables.map((b) => <option key={b.dining_table_id} value={b.dining_table_id}>{b.label}</option>)}
          </select>
        </label> : <>
          <fieldset className="space-x-4"><legend>Cách trao</legend>
            <label className="inline-flex min-h-11 items-center gap-2"><input type="radio" name="cach-trao" checked={cach === "door_delivery"} onChange={() => setCach("door_delivery")} />Giao tận nơi</label>
            <label className="inline-flex min-h-11 items-center gap-2"><input type="radio" name="cach-trao" checked={cach === "shop_pickup"} onChange={() => setCach("shop_pickup")} />Khách tự đến lấy</label>
          </fieldset>
          <label className="block">Số điện thoại<Input type="tel" required value={sdt} onChange={(e) => setSdt(e.target.value)} /></label>
          {cach === "door_delivery" && <label className="block">Địa chỉ giao<Input required value={diaChi} onChange={(e) => setDiaChi(e.target.value)} /></label>}
          <label className="block">Giờ cần hàng<Input type="datetime-local" required value={gioCan} onChange={(e) => setGioCan(e.target.value)} /></label>
          <p>Giờ quán: Asia/Ho_Chi_Minh (UTC+07:00).</p>
          <label className="block">Tên khách<Input value={ten} onChange={(e) => setTen(e.target.value)} /></label>
          <label className="block">Ghi chú<Input value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} /></label>
        </>}
        {menu.data && <BoSoanMon quotes={quotes} combos={menu.data.combos} items={menu.data.items} lines={lines} onChange={setLines} mangVe={!dienThoai} />}
      </fieldset>
      <Button type="submit" disabled={dangGui || (!choGuiLai && !hopLe)} className="min-h-11">
        {dangGui ? <><LoaderCircle aria-hidden className="animate-spin" />Đang gửi…</> : choGuiLai ? "Gửi lại" : dienThoai ? "Gửi đơn điện thoại" : "Gửi lượt gọi"}
      </Button>
    </form>
  </div>;
}
