"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calculator, ChevronDown, ChevronRight, CircleAlert, Clock, Minus, Plus, QrCode, ShoppingCart, Trash2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { dongGui, giaDong, useGiaCombo } from "@/components/shared/bo-soan-mon";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import type { DiaChi } from "@/lib/khach/so-dia-chi";
import { dungLai, useNhapKhach } from "@/lib/nhap-khach";
import { ghiBanTrenMay, ghiMaTrenMay } from "@/lib/khach/don-tren-may";
import { SITE_NAME } from "@/lib/seo";
import { NganDay } from "@/components/shared/ngan-day";
import type { DangXem } from "@/components/shared/chuyen-dang-xem";
import { ChuyenGiaoDien } from "@/components/shared/chuyen-giao-dien";
import { BanDaGoi } from "./ban-da-goi";
import { ChamBuaAn } from "./cham-bua-an";
import { choNhanMaMoi } from "@/lib/khach/cham-sao";
import { DaiYeuThich } from "./dai-yeu-thich";
import { GioiThieuQuan } from "./gioi-thieu-quan";
import { demDong, demGio, tomTatDem } from "@/components/shared/dem-thanh-phan";
import { ThucDonKhach, doiSoDong, luaChonDong } from "./thuc-don-khach";
import "./thuc-don-khach.css";
import { loiKhach } from "./loi-khach";

const CANH = "Canh bánh cuốn";
// Hợp đồng để số điện thoại của đơn là chữ tự do, tối đa 20 ký tự. Ở đây chỉ chặn số chắc chắn không gọi được: dưới 9 chữ số (T-595).
const goiDuoc = (s: string) => s.replace(/\D/g, "").length >= 9;

/** `ten`: tên các dòng đúng lúc dựng phiếu. Gửi lại sau khi menu đổi thì giỏ có thể đã bớt dòng, còn phiếu thì không (T-595). */
type Phieu = { ten: string[] } & ({ loai: "qr"; ma: string; body: components["schemas"]["QrOrderRequest"] }
  | { loai: "web"; body: components["schemas"]["OnlineOrderRequest"] });

// DKL-03: useRouter chỉ gọi khi đơn web vừa đặt xong — nhiều test cũ render PhieuKhach không có app router.
function DieuHuong({ toi }: { toi: string }) {
  const router = useRouter();
  const daChuyen = useRef(false);
  useEffect(() => {
    if (daChuyen.current) return;
    daChuyen.current = true;
    router.push(toi);
  }, [router, toi]);
  return null;
}

export function PhieuKhach({ ma, nhan, initialMenu, soDiaChi }: {
  ma?: string; nhan?: string; initialMenu: components["schemas"]["Menu"];
  /** TKK-05: sổ địa chỉ của khách đã đăng nhập (chỉ /dat-mon); giá trị khởi tạo, refetch không ghi đè nháp. */
  soDiaChi?: DiaChi[];
}) {
  const api = useApi();
  const qc = useQueryClient();
  const web = ma === undefined;
  const khoaNhap = web ? "web" : `qr:${ma}`;
  // T-469 (chủ repo 2026-12-12, tạm để thử): mở trang bàn là máy nhớ bàn cho /khach/don — trang chỉ dựng phiếu khi mã hiện hành;
  // tiến độ bàn vốn đọc công khai bằng mã này. Ghi sau khi gửi thành công vẫn giữ.
  useEffect(() => { if (ma) ghiBanTrenMay(ma); }, [ma]);
  const nhap = useNhapKhach((s) => s.gio[khoaNhap]);
  const sua = useNhapKhach((s) => s.sua);
  const menu = useQuery({ queryKey: ["menu"], initialData: initialMenu, queryFn: async () => {
    const r = await call(api.GET("/menu"));
    if (!r.ok) throw new Error("Chưa đọc được menu.");
    return r.data;
  } });
  const lines = dungLai(nhap, menu.data);
  const tenDong = lines.map((d) => d.combo ? d.combo.name : d.mon.item_name);
  const quotes = useGiaCombo(lines, true);
  // Bộ soạn dùng cả ở quầy; khách chỉ thấy lời trung tính cho lỗi không phải lỗi combo đã có chữ.
  const quotesKhach = quotes.map((q) => q.isError ? { ...q, error: new Error(q.error.message.includes("Mã:") ? "Chưa tính được giá. Bạn vui lòng thử lại." : q.error.message) } : q);
  const duMon = lines.length > 0 && lines.every((d) => Number.isInteger(d.quantity) && d.quantity > 0 && (d.combo || giaDong(d)));
  const bodyGia = { lines: lines.map(dongGui) };
  const tong = useQuery({ queryKey: ["price-quotes", "khach", khoaNhap, bodyGia, menu.dataUpdatedAt], enabled: duMon,
    queryFn: async () => {
      const r = await call(api.POST("/price-quotes", { body: bodyGia }));
      if (!r.ok) throw new Error(r.failure.kind === "rejected" ? loiKhach(r.failure, tenDong) : "Chưa tính được tổng. Bạn vui lòng thử lại.");
      return r.data;
    },
  });
  const [cach, setCach] = useState<"delivery" | "pickup" | "">("");
  // TKK-05 (ADR-156 điểm 8): điền sẵn địa chỉ mặc định; chọn địa chỉ khác đã nhớ; sửa ở form chỉ cho đơn ấy, không ghi sổ.
  const macDinh = soDiaChi?.find((d) => d.is_default) ?? soDiaChi?.[0];
  const [chonDiaChi, setChonDiaChi] = useState<number | "khac">(macDinh?.delivery_address_id ?? "khac");
  const [sdt, setSdt] = useState(macDinh?.recipient_phone ?? "");
  const [diaChi, setDiaChi] = useState(macDinh?.address ?? "");
  const [gioCan, setGioCan] = useState("");
  const [ten, setTen] = useState(macDinh?.recipient_name ?? "");
  function chonTuSo(d: DiaChi) {
    setChonDiaChi(d.delivery_address_id); setTen(d.recipient_name ?? ""); setSdt(d.recipient_phone); setDiaChi(d.address);
  }
  const [ghiChu, setGhiChu] = useState("");
  const [bao, setBao] = useState<string | null>(null);
  const [chuyenToi, setChuyenToi] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [dangGui, setDangGui] = useState(false);
  const [choGuiLai, setChoGuiLai] = useState(false);
  const [xacNhan, setXacNhan] = useState(false);
  // T-401: menu có canh mà giỏ chưa có ⇒ nhắc trước khi gửi; luật 0 bát vẫn hợp lệ (shop-facts §4.5), khách được đặt tiếp.
  const [nhacCanh, setNhacCanh] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  // QR-04: dải ba bước — đang gửi là bước 3, hộp Xem lại mở là bước 2, còn lại bước 1.
  const buoc = dangGui ? 3 : xacNhan ? 2 : 1;
  const thieuCanh = lines.length > 0 && menu.data.items.some((m) => m.item_name === CANH) && !lines.some((d) => d.mon?.item_name === CANH);
  const diTiep = () => { if (web) void gui(); else if (hopLe) setXacNhan(true); };
  function chonCanh() {
    setNhacCanh(false);
    const the = [...(form.current?.querySelectorAll("article h3") ?? [])].find((h) => h.textContent === CANH)?.closest("article");
    the?.scrollIntoView?.({ block: "center" });
  }
  const chot = useRef(false);
  // T-482 (chủ repo 2026-12-14): gửi lượt QR xong thì màn gọi món về trạng thái ban đầu — đổi key dựng lại ThucDonKhach
  // (lựa chọn từng thẻ, ô tìm, danh mục); dạng xem khách đã chọn giữ ở đây nên không bị đặt lại; lời báo đã gửi giữ.
  const [lanSoan, setLanSoan] = useState(0);
  const [dangXem, setDangXem] = useState<DangXem>("danh-sach");
  const phieu = useRef<Phieu | null>(null);
  // T-595: nút Đặt đơn mờ thì nói còn thiếu gì, theo thứ tự các ô trên màn.
  const conThieu = !web ? [] : [lines.some((d) => !Number.isInteger(d.quantity) || d.quantity <= 0) && "số lượng món", !cach && "cách nhận hàng", !sdt.trim() ? "số điện thoại" : !goiDuoc(sdt) && "số điện thoại đủ số để quán gọi lại",
    cach === "delivery" && !diaChi.trim() && "địa chỉ giao", cach === "pickup" && !gioCan && "giờ cần hàng"].filter((x) => typeof x === "string");
  const duThongTin = !conThieu.length;
  const hopLe = duMon && duThongTin && tong.isSuccess && !tong.isFetching;
  // QR-07: thanh giỏ đếm món và bát canh riêng; tổng chỉ là total_vnd của báo giá backend.
  const soLuong = (d: (typeof lines)[number]) => Number.isFinite(d.quantity) ? d.quantity : 0;
  const soCanh = lines.filter((d) => d.mon?.item_name === CANH).reduce((n, d) => n + soLuong(d), 0);
  const soMon = lines.reduce((n, d) => n + soLuong(d), 0) - soCanh;
  const moGioTrong = !lines.length && !choGuiLai && !dangGui;
  const nhanBan = /^\d+$/.test(nhan?.trim() ?? "") ? `Bàn ${nhan!.trim()}` : nhan;
  // QR-08: số bánh, trứng, giò quy từ báo giá cả giỏ; đang tính lại thì chờ, không đoán.
  const baoGiaXong = duMon && tong.isSuccess && !tong.isFetching ? tong.data : null;
  const dem = baoGiaXong ? demGio(baoGiaXong.lines) : null;
  // T-481: một khối lỗi giá cho cả ngăn Xem lại, theo báo giá cả giỏ — dòng nào không tính được thì cả giỏ cũng trả cùng
  // lời từ chối, nên dòng lỗi chỉ hiện "—".
  const loiGia = duMon && tong.isError && !tong.isFetching ? tong.error.message : null;
  const tinhLai = () => { if (duMon) void tong.refetch(); quotes.forEach((q) => { if (q.isError) void q.refetch(); }); };
  const lyDoTat = !lines.length || hopLe || dangGui ? null : tong.isFetching || quotes.some((q) => q.isFetching) ? "Đang tính giá, chờ một chút." : "Chưa gửi được vì quán chưa tính xong giá.";
  // Chủ quán vừa ẩn một lựa chọn đang nằm trong giỏ thì dòng ấy không còn giá.
  const matGia = lines.findIndex((d) => !d.combo && !giaDong(d));
  const lyDoWeb = !web || dangGui || choGuiLai || hopLe ? null : !lines.length ? "Bạn chưa chọn món nào." : conThieu.length ? `Còn thiếu: ${conThieu.join(", ")}.`
    : matGia >= 0 ? `Chưa có giá cho ${tenDong[matGia]} với lựa chọn này. Bạn bỏ món này rồi chọn lại.` : null;
  const suaDong = (i: number, quantity: number) => sua(khoaNhap, lines.map((d, j) => j === i ? doiSoDong(d, quantity) : d));

  async function gui() {
    if (chot.current || (!phieu.current && !hopLe)) return;
    chot.current = true;
    setDangGui(true);
    setLoi(null);
    setBao(null);
    try {
      if (!phieu.current) {
        const submission_code = crypto.randomUUID();
        const dong = lines.map(dongGui);
        phieu.current = web ? { ten: tenDong, loai: "web", body: {
          submission_code, channel_code: cach as "delivery" | "pickup", customer_phone: sdt,
          delivery_address: cach === "delivery" ? diaChi : null,
          customer_needed_at: gioCan ? `${gioCan}:00+07:00` : null,
          customer_name: ten.trim() ? ten : null, contact_note: ghiChu.trim() ? ghiChu : null, lines: dong,
        } } : { ten: tenDong, loai: "qr", ma: ma!, body: {
          submission_code,
          // OpenAPI không required is_takeaway, mặc định false. Type sinh đánh dấu required vì default;
          // phiếu khách phải bỏ trường này trên dây theo hợp đồng và phiếu P4-10.
          lines: dong as components["schemas"]["QrOrderRequest"]["lines"],
        } };
      }
      const p = phieu.current;
      const r = p.loai === "qr"
        ? await call(api.POST("/qr-codes/{code}/orders", { params: { path: { code: p.ma } }, body: p.body }))
        : await call(api.POST("/online-orders", { body: p.body }));
      if (!r.ok) {
        setLoi(loiKhach(r.failure, p.ten));
        const chuaRo = r.failure.kind !== "rejected";
        setChoGuiLai(chuaRo);
        if (!chuaRo) phieu.current = null;
        return;
      }
      if (p.loai === "web") ghiMaTrenMay(p.body.submission_code);
      else { ghiBanTrenMay(p.ma); choNhanMaMoi(p.ma); }
      setBao(p.loai === "qr" ? `Đã gửi lượt gọi · tổng ${tien(r.data.total_vnd)}` : `Đã đặt đơn ${r.data.sales_order_id} · tổng ${tien(r.data.total_vnd)}`);
      phieu.current = null;
      setChoGuiLai(false);
      sua(khoaNhap, []);
      if (web) { setCach(""); setSdt(""); setDiaChi(""); setChonDiaChi("khac"); setGioCan(""); setTen(""); setGhiChu(""); }
      else { setLanSoan((n) => n + 1); window.scrollTo?.({ top: 0 }); }
      // QR-11: thẻ Bàn đã gọi đọc lại tiến độ bàn từ server (cùng khoá với /theo-doi), không ghi tay cache.
      if (p.loai === "qr") void qc.invalidateQueries({ queryKey: ["qr-codes", p.ma, "progress"] });
      else {
        void qc.invalidateQueries({ queryKey: ["customer-accounts", "current", "orders"] });
        void qc.invalidateQueries({ queryKey: ["online-orders", "lookup"] });
        setChuyenToi(`/khach/don?vua-dat=${r.data.sales_order_id}`);
      }
      try { await qc.invalidateQueries({ queryKey: ["menu"] }, { throwOnError: true }); }
      catch { setLoi("Đã lưu nhưng chưa đọc lại được menu. Bạn vui lòng đọc lại menu."); }
    } finally { chot.current = false; setDangGui(false); }
  }
  return <main className="khach-menu min-h-dvh bg-[var(--page)] text-[12px] leading-[1.45] text-[var(--text)]"><div className="phone mx-auto max-w-[472px] bg-[var(--bg)] px-[15px] pb-4">
    {web ? <header data-component="MenuHeader" className="border-b border-[var(--line)] py-3"><div><span className="block text-center text-[26px] font-bold leading-tight tracking-tight text-[var(--text)]">{SITE_NAME}</span>
    <h1 className="flex items-center gap-2 text-[20px] font-semibold">Đặt món</h1>
    </div></header>
    : <header data-component="PhieuKhachDau" className="qr-dau">
      {/* T-474: đầu màn một hàng theo bản thiết kế ba dạng — ảnh quán, tên quán, h1 Bàn N dạng viên, Theo dõi món thành nút biểu tượng. */}
      <div className="qr-dau__hang">
        <Link href={`/gioi-thieu?ban=${encodeURIComponent(ma!)}`} aria-label="Xem giới thiệu về quán Bánh cuốn Bà Thanh" className="qr-dau__anh">
          <Image src="/images/gioi-thieu/banh-cuon-ba-thanh.png" alt="Minh họa đĩa bánh cuốn cùng bát canh và rau ăn kèm" width={1264} height={841} priority className="size-11 object-cover object-center" />
        </Link>
        <div className="qr-dau__chu">
          <span className="qr-dau__ten">{SITE_NAME}</span>
          <h1 className="qr-dau__ban"><QrCode aria-hidden="true" size={14} />{nhanBan}</h1>
        </div>
        {/* T-478: nút sáng/tối lên đầu màn bằng bản `dau` có sẵn của ChuyenGiaoDien — nút nổi của root layout tự ẩn khi có bản này. */}
        <ChuyenGiaoDien />
        <Link href={`/ban/${encodeURIComponent(ma!)}/theo-doi`} aria-label="Theo dõi món" title="Theo dõi món" className="qr-dau__nut"><Clock aria-hidden="true" size={22} /></Link>
      </div>
      <GioiThieuQuan />
      <ol className="qr-buoc qr-buoc--manh" aria-label="Các bước gọi món">
        {["Chọn món", "Xem lại", "Gửi bếp"].map((ten, i) => <li key={ten} aria-current={buoc === i + 1 ? "step" : undefined}><b aria-hidden="true">{i + 1}</b>{ten}</li>)}
      </ol>
    </header>}
    {!web && <BanDaGoi ma={ma!} nhanBan={nhanBan} />}
    {/* T-522: dựng lại sau mỗi lượt gửi (key) để khối đọc lại mã đã giữ — máy vừa gửi lượt thì nhận mã của phiên mới. */}
    {!web && <ChamBuaAn key={lanSoan} ma={ma!} />}
    {menu.isError && <p role="alert">Chưa đọc được menu. Đang hiện bản đọc lúc {new Date(menu.dataUpdatedAt).toLocaleTimeString("vi-VN")}. <Button onClick={() => void menu.refetch()}>Đọc lại menu</Button></p>}
    <form ref={form} onSubmit={(e) => { e.preventDefault(); if (choGuiLai) void gui(); else if (!web) { if (lines.length) setXacNhan(true); } else if (thieuCanh && hopLe) setNhacCanh(true); else diTiep(); }}>
      <fieldset disabled={dangGui || choGuiLai}>
        <ThucDonKhach key={lanSoan} maBan={ma} dang={web ? undefined : dangXem} doiDang={web ? undefined : setDangXem} items={menu.data.items} categories={menu.data.categories} combos={menu.data.combos} lines={lines} onChange={(ds) => sua(khoaNhap, ds)} quotes={quotesKhach}
          yeuThich={!web && <DaiYeuThich menu={menu.data} menuReadAt={menu.dataUpdatedAt} them={(d) => sua(khoaNhap, [...lines, d])} />}
          total={duMon && tong.isSuccess && !tong.isFetching ? tong.data.total_vnd : undefined}
          thongTin={web && <div className="space-y-4">
          <fieldset className="flex flex-wrap gap-4"><legend>Cách nhận hàng</legend>
            <label className="inline-flex min-h-11 items-center gap-2"><input type="radio" name="cach" checked={cach === "delivery"} onChange={() => setCach("delivery")} />Giao tận nơi</label>
            <label className="inline-flex min-h-11 items-center gap-2"><input type="radio" name="cach" checked={cach === "pickup"} onChange={() => setCach("pickup")} />Đến lấy</label>
          </fieldset>
          <label className="block">Số điện thoại<Input type="tel" required value={sdt} onChange={(e) => setSdt(e.target.value)} /></label>
          {cach === "delivery" && !!soDiaChi?.length && <fieldset className="space-y-1" role="radiogroup" aria-label="Địa chỉ đã nhớ"><legend>Địa chỉ đã nhớ</legend>
            {soDiaChi.map((d) => <label key={d.delivery_address_id} className="flex min-h-11 items-center gap-2"><input type="radio" name="dia-chi-da-nho" checked={chonDiaChi === d.delivery_address_id} onChange={() => chonTuSo(d)} />
              <span className="min-w-0"><b className="block">{d.label}</b><small className="block break-words">{d.address}</small></span></label>)}
            <label className="flex min-h-11 items-center gap-2"><input type="radio" name="dia-chi-da-nho" checked={chonDiaChi === "khac"} onChange={() => { setChonDiaChi("khac"); setDiaChi(""); }} />Địa chỉ khác</label>
          </fieldset>}
          {cach === "delivery" && <label className="block">Địa chỉ giao<Input required value={diaChi} onChange={(e) => { setDiaChi(e.target.value); setChonDiaChi("khac"); }} /></label>}
          <label className="block">Giờ cần hàng<Input type="datetime-local" required={cach === "pickup"} value={gioCan} onChange={(e) => setGioCan(e.target.value)} /></label>
          <p>Giờ quán: Asia/Ho_Chi_Minh (UTC+07:00).</p>
          <label className="block">Tên<Input value={ten} onChange={(e) => setTen(e.target.value)} /></label>
          <label className="block">Ghi chú<Input value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} /></label>
        </div>}
          tong={duMon && (tong.isFetching ? <p role="status">Đang tính tổng…</p> : tong.isError
        ? <p role="alert">{tong.error.message} <Button type="button" onClick={() => void tong.refetch()}>Tính lại</Button></p>
        : tong.isSuccess && <p className="text-[var(--accent)]">Tổng tạm tính {tien(tong.data.total_vnd)}</p>)} />
      </fieldset>
      {bao && <p role="status">{bao}{!web && <Link href={`/ban/${encodeURIComponent(ma!)}/theo-doi`} className="mt-2 flex min-h-11 items-center justify-center rounded-xl border border-[var(--accent)] px-3 text-[var(--accent)]">Theo dõi món</Link>}</p>}
      {/* T-483: ở màn QR, lỗi gửi dính ngay trên ThanhGio — để cuối form thì khuất sau thanh giỏ, khách tưởng đã gửi. */}
      {loi && (web ? <p role="alert">{loi}</p> : <p role="alert" className="qr-loi-gui"><CircleAlert aria-hidden="true" size={18} />{loi}</p>)}
      {web ? <button data-component="CartBottomBar" className="mt-3 flex h-[52px] w-full items-center justify-between gap-2 rounded-xl border-0 bg-[var(--accent)] px-3 text-[15px] text-brand-foreground" type="submit" disabled={dangGui || (!choGuiLai && !hopLe)} aria-describedby={lyDoWeb ? "dat-don-ly-do" : undefined}>
        <span aria-hidden="true" className="rounded-md bg-brand-foreground/20 px-[9px] py-[3px] text-[12px]">{lines.reduce((n, d) => n + (Number.isFinite(d.quantity) ? d.quantity : 0), 0)}</span>
        <span>{dangGui ? "Đang gửi…" : choGuiLai ? "Gửi lại" : web ? "Đặt đơn" : "Đặt món"}</span>
        <span aria-hidden="true">{duMon && tong.isSuccess && !tong.isFetching ? tien(tong.data.total_vnd) : ""}</span>
      </button> : <div data-component="ThanhGio" className={`thanh-gio${lines.length ? "" : " thanh-gio--trong"}`}>
        {/* T-602: cả thanh là một vùng chạm — nút trải ::after phủ thanh; giỏ trống thu thành viên nhỏ, chạm vẫn mở ngăn.
            Giỏ trống thì nút không phải submit, để Enter ở ô tìm không bật ngăn trống. */}
        <ShoppingCart className="thanh-gio__ic" size={20} aria-hidden="true" />
        <p id="thanh-gio-tom" className="thanh-gio__tom"><b>{lines.length ? `${soMon} món${soCanh ? ` · ${soCanh} bát canh` : ""}` : "Giỏ đang trống"}</b>
          <small className={tong.isSuccess && !tong.isFetching ? undefined : "thanh-gio__cho"}>{!duMon ? "" : tong.isFetching ? "Đang tính…" : tong.isSuccess ? tien(tong.data.total_vnd) : tong.isError ? "Chưa tính được tổng" : ""}</small></p>
        <button type={moGioTrong ? "button" : "submit"} onClick={moGioTrong ? () => setXacNhan(true) : undefined} className="thanh-gio__nut" aria-describedby="thanh-gio-tom" disabled={dangGui}><span className={moGioTrong ? "sr-only" : undefined}>{dangGui ? "Đang gửi…" : choGuiLai ? "Gửi lại" : "Xem lại"}</span><ChevronRight size={18} aria-hidden="true" /></button>
      </div>}
      {lyDoWeb && <p id="dat-don-ly-do" className="mt-2 text-center text-[13px] text-[var(--muted)]">{lyDoWeb}</p>}
    </form>
    <Dialog open={nhacCanh} onOpenChange={setNhacCanh}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Bạn chưa chọn canh</DialogTitle>
          <DialogDescription>Canh bánh cuốn miễn phí, quán múc đúng số bát bạn chọn. Bạn chọn số bát canh trước khi {web ? "đặt đơn" : "đặt món"} nhé.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => { setNhacCanh(false); diTiep(); }}>Không lấy canh, vẫn đặt</Button>
          <Button type="button" onClick={chonCanh}>Chọn canh</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    {!web && <NganDay open={xacNhan} onOpenChange={setXacNhan} className="khach-menu xem-lai" tieuDe={<>Xem lại · <span>{nhanBan}</span></>} nhanChan="Gửi lượt gọi"
      moTa={lines.length > 0 ? `${soMon} món${soCanh ? ` · ${soCanh} bát canh` : ""}` : undefined}
      chan={<>
        {/* T-481: tổng dính ở chân ngăn, ngay trên hai nút, để luôn thấy khi cuộn giỏ dài. */}
        <p className="xem-lai__tong col-span-2"><span>Tổng tạm tính</span><strong className={duMon && tong.isSuccess && !tong.isFetching ? undefined : "xem-lai__tong--cho"}>{!duMon ? "—" : tong.isSuccess && !tong.isFetching ? tien(tong.data.total_vnd) : tong.isError && !tong.isFetching ? "Chưa tính được" : "Đang tính…"}</strong></p>
        <Button type="button" variant="outline" onClick={() => setXacNhan(false)}>Chọn thêm</Button>
        <Button type="button" className="bg-brand font-bold text-brand-foreground hover:bg-brand/90" disabled={!hopLe || dangGui} aria-describedby={lyDoTat ? "xem-lai-ly-do" : undefined} onClick={() => { setXacNhan(false); void gui(); }}>{thieuCanh ? "Không lấy canh, vẫn gửi" : "Gửi bếp"}</Button>
        {lyDoTat && <p id="xem-lai-ly-do" className="xem-lai__ly-do col-span-2">{lyDoTat}</p>}</>}>
      {/* QR-14 → T-481: lỗi giá là một khối duy nhất ở đầu ngăn (chân dính không che); dòng lỗi chỉ hiện "—". */}
      {loiGia && <div role="alert" className="xem-lai__loi"><CircleAlert aria-hidden="true" size={18} />
        <div><b>Chưa tính được giá</b><p>{loiGia}</p>
          <Button type="button" variant="outline" className="min-h-11" onClick={tinhLai}>Tính lại</Button></div></div>}
      {/* T-401 dời vào đầu ngăn: nhắc canh nhưng 0 bát vẫn gửi được (shop-facts §4.5). */}
      {thieuCanh && <div className="xem-lai__nhac"><p><b>Chưa chọn canh.</b> Canh bánh cuốn miễn phí — bạn có muốn lấy không?</p>
        <Button type="button" variant="outline" className="min-h-11" onClick={() => { setXacNhan(false); chonCanh(); }}>Chọn canh</Button></div>}
      {lines.length > 0 && <details className="xem-lai__dem" data-component="DemThanhPhan">
        <summary><span className="xem-lai__dem-ic" aria-hidden="true"><Calculator size={18} /></span>
          <span className="xem-lai__dem-chu"><b>Xem tổng số bánh, giò, trứng</b><small>{dem ? `${dem.banh} bánh cuốn · ${dem.trung} trứng · ${dem.gio} giò` : "Đang tính…"}</small></span>
          <ChevronDown aria-hidden="true" size={16} className="xem-lai__dem-mui" /></summary>
        {dem && baoGiaXong && <div className="xem-lai__dem-than">
          <ul className="xem-lai__dem-o">{([[dem.banh, "Bánh cuốn"], [dem.trung, "Trứng"], [dem.gio, "Giò"]] as const).map(([n, t]) => <li key={t} aria-label={`${t}: ${n}`}><b>{n}</b><small>{t}</small></li>)}</ul>
          {dem.trung > 0 && <p aria-label="Trứng theo loại">Trứng: {Object.entries(dem.trungTheoLoai).map(([loai, n]) => `${n} ${loai}`).join(" · ")}</p>}
          <p>Canh: {soCanh} bát</p>
          <ul className="xem-lai__dem-dong">{baoGiaXong.lines.map((l, i) => <li key={i} aria-label={`Quy đổi dòng ${i + 1}`}><span>{l.item_name} ×{l.quantity}</span><span>{tomTatDem(demDong(l))}</span></li>)}</ul>
        </div>}
      </details>}
      {!lines.length && <p className="xem-lai__trong">Giỏ đang trống. Bấm <b>Chọn thêm</b> để gọi món.</p>}
      {/* T-481: dòng hai cột — trái tên · lựa chọn · giá, phải − số + và xoá cùng một hàng. */}
      <ul className="xem-lai__ds" aria-label="Món trong giỏ">{lines.map((dong, i) => { const ten = dong.combo ? dong.combo.name : dong.mon.item_name; const q = quotesKhach[i]; return <li key={i} className="xem-lai__dong">
        <div className="xem-lai__trai"><div className="xem-lai__ten"><strong>{ten}</strong>{luaChonDong(dong) && <p>{luaChonDong(dong)}</p>}</div>
          <p className={`xem-lai__gia${q?.data === undefined || q.isFetching || q.error ? " xem-lai__gia--cho" : q.data === 0 ? " xem-lai__gia--mien" : ""}`} aria-label={`Giá dòng ${i + 1}`}>{q?.isFetching ? "Đang tính…" : q?.error ? "—" : q?.data === 0 ? "Miễn phí" : q?.data !== undefined ? tien(q.data) : "Chưa tính…"}</p></div>
        <div className="xem-lai__so">
          <button type="button" aria-label={`Bớt một, dòng ${i + 1}`} disabled={soLuong(dong) <= 1} onClick={() => suaDong(i, soLuong(dong) - 1)}><Minus aria-hidden="true" size={18} /></button>
          <output aria-label={`Số lượng dòng ${i + 1}`}>{soLuong(dong)}</output>
          <button type="button" aria-label={`Thêm một, dòng ${i + 1}`} onClick={() => suaDong(i, soLuong(dong) + 1)}><Plus aria-hidden="true" size={18} /></button>
        </div>
        <button type="button" className="xem-lai__xoa" aria-label={`Xoá ${ten}, dòng ${i + 1}`} onClick={() => sua(khoaNhap, lines.filter((_, j) => j !== i))}><Trash2 aria-hidden="true" size={18} /></button>
      </li>; })}</ul>
    </NganDay>}
    {chuyenToi && <DieuHuong toi={chuyenToi} />}
  </div></main>;
}
