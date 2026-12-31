"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bike, Calculator, ChevronDown, CircleAlert, Clock, Minus, Plus, QrCode, ShoppingBag, ShoppingCart, Store, Trash2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { dongGui, giaDong, useGiaCombo } from "@/components/shared/bo-soan-mon";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import type { DiaChi } from "@/lib/khach/so-dia-chi";
import { dungLai, useNhapKhach } from "@/lib/nhap-khach";
import { ghiBanTrenMay, ghiMaTrenMay } from "@/lib/khach/don-tren-may";
import { SHOP_DELIVERY_HOURS, SITE_NAME, gioTron } from "@/lib/seo";
import { NganDay } from "@/components/shared/ngan-day";
import type { DangXem } from "@/components/shared/chuyen-dang-xem";
import { ChuyenGiaoDien } from "@/components/shared/chuyen-giao-dien";
import { BanDaGoi } from "./ban-da-goi";
import { ChamBuaAn } from "./cham-bua-an";
import { choNhanMaMoi } from "@/lib/khach/cham-sao";
import { DaiYeuThich } from "./dai-yeu-thich";
import { BuaVuaAn } from "./luu-bua";
import { choBuaMoi } from "./bua-da-an";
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

// T-607 (chủ repo: "số tiền sẽ dc viết với K ví duj 20k"): chỉ đổi cách viết, 60.000đ thành 60k; tiền lẻ dưới nghìn giữ đủ số.
const tienK = (so: number) => tien(so).replace(/\.000đ$/, "k");

export function PhieuKhach({ ma, nhan, initialMenu, soDiaChi, thongBao }: {
  ma?: string; nhan?: string; initialMenu: components["schemas"]["Menu"];
  /** TKK-05: sổ địa chỉ của khách đã đăng nhập (chỉ /dat-mon); giá trị khởi tạo, refetch không ghi đè nháp. */
  soDiaChi?: DiaChi[];
  /** T-604: lời báo của trang đặt web (hoãn giao, chưa đọc được sổ), hiện dưới dải bước. */
  thongBao?: ReactNode;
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
  // T-604: trang web có thêm bước Nhận hàng trong cùng ngăn Xem lại; ngăn mở lại thì về bước Xem lại.
  const [nhanHang, setNhanHang] = useState(false);
  const thanNgan = useRef<HTMLDivElement>(null);
  const daSang = useRef(false);
  useEffect(() => {
    // Nút vừa bấm đổi nghĩa khi sang bước, nên đưa tiêu điểm về đầu bước mới để trình đọc màn hình đọc từ đó.
    if (!daSang.current && !nhanHang) return;
    daSang.current = true;
    thanNgan.current?.focus({ preventScroll: true });
    if (thanNgan.current?.parentElement) thanNgan.current.parentElement.scrollTop = 0;
  }, [nhanHang]);
  function moXemLai() { setNhanHang(false); setXacNhan(true); }
  const form = useRef<HTMLFormElement>(null);
  // QR-04: dải ba bước — đang gửi (trang web: đang điền Nhận hàng) là bước 3, ngăn Xem lại mở là bước 2, còn lại bước 1.
  const buoc = dangGui || (web && xacNhan && nhanHang) ? 3 : xacNhan ? 2 : 1;
  const thieuCanh = lines.length > 0 && menu.data.items.some((m) => m.item_name === CANH) && !lines.some((d) => d.mon?.item_name === CANH);
  function chonCanh() {
    const the = [...(form.current?.querySelectorAll("article h3") ?? [])].find((h) => h.textContent === CANH)?.closest("article");
    the?.scrollIntoView?.({ block: "center" });
  }
  const chot = useRef(false);
  // T-482 (chủ repo 2026-12-14): gửi lượt QR xong thì màn gọi món về trạng thái ban đầu — đổi key dựng lại ThucDonKhach
  // (lựa chọn từng thẻ, ô tìm, danh mục); dạng xem khách đã chọn giữ ở đây nên không bị đặt lại; lời báo đã gửi giữ.
  const [lanSoan, setLanSoan] = useState(0);
  const [dangXem, setDangXem] = useState<DangXem>("danh-sach");
  const phieu = useRef<Phieu | null>(null);
  // T-595, T-604: thiếu ô nào thì nói tên ô ấy cạnh nút Đặt đơn, không chỉ để nút mờ.
  const conThieu = !web ? [] : [!cach && "cách nhận hàng", !sdt.trim() ? "số điện thoại" : !goiDuoc(sdt) && "số điện thoại đủ số để quán gọi lại", cach === "delivery" && !diaChi.trim() && "địa chỉ giao", cach === "pickup" && !gioCan && "giờ cần hàng"].filter((x) => typeof x === "string");
  const giaXong = duMon && tong.isSuccess && !tong.isFetching;
  const hopLe = giaXong && !conThieu.length;
  // QR-07: thanh giỏ đếm món và bát canh riêng; tổng chỉ là total_vnd của báo giá backend.
  const soLuong = (d: (typeof lines)[number]) => Number.isFinite(d.quantity) ? d.quantity : 0;
  const soCanh = lines.filter((d) => d.mon?.item_name === CANH).reduce((n, d) => n + soLuong(d), 0);
  const soMon = lines.reduce((n, d) => n + soLuong(d), 0) - soCanh;
  const nhanBan = /^\d+$/.test(nhan?.trim() ?? "") ? `Bàn ${nhan!.trim()}` : nhan;
  // QR-08: số bánh, trứng, giò quy từ báo giá cả giỏ; đang tính lại thì chờ, không đoán.
  const baoGiaXong = duMon && tong.isSuccess && !tong.isFetching ? tong.data : null;
  const dem = baoGiaXong ? demGio(baoGiaXong.lines) : null;
  // T-481: một khối lỗi giá cho cả ngăn Xem lại, theo báo giá cả giỏ — dòng nào không tính được thì cả giỏ cũng trả cùng
  // lời từ chối, nên dòng lỗi chỉ hiện "—".
  const loiGia = duMon && tong.isError && !tong.isFetching ? tong.error.message : null;
  const tinhLai = () => { if (duMon) void tong.refetch(); quotes.forEach((q) => { if (q.isError) void q.refetch(); }); };
  const lyDoTat = !lines.length || giaXong || dangGui ? null : tong.isFetching || quotes.some((q) => q.isFetching) ? "Đang tính giá, chờ một chút." : "Chưa gửi được vì quán chưa tính xong giá.";
  const soDem = soMon || soCanh;
  const tienHien = !duMon ? "—" : tong.isSuccess && !tong.isFetching ? tienK(tong.data.total_vnd) : "…";
  const moGioTrong = !lines.length && !choGuiLai && !dangGui;
  // Chủ quán vừa ẩn một lựa chọn đang nằm trong giỏ thì dòng ấy không còn giá (T-595).
  const matGia = lines.findIndex((d) => !d.combo && !giaDong(d));
  const lyDoWeb = !web ? lyDoTat : dangGui || choGuiLai ? null
    : matGia >= 0 ? `Chưa có giá cho ${tenDong[matGia]} với lựa chọn này. Bạn bỏ món này rồi chọn lại.`
    : lyDoTat ?? (!nhanHang ? null : !lines.length ? "Bạn chưa chọn món nào." : conThieu.length ? `Còn thiếu: ${conThieu.join(", ")}.` : null);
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
      else { ghiBanTrenMay(p.ma); choNhanMaMoi(p.ma); choBuaMoi(p.ma); }
      setBao(p.loai === "qr" ? `Đã gửi lượt gọi · tổng ${tien(r.data.total_vnd)}` : `Đã đặt đơn ${r.data.sales_order_id} · tổng ${tien(r.data.total_vnd)}`);
      phieu.current = null;
      setChoGuiLai(false);
      sua(khoaNhap, []);
      if (web) { setXacNhan(false); setCach(""); setSdt(""); setDiaChi(""); setChonDiaChi("khac"); setGioCan(""); setTen(""); setGhiChu(""); }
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
  // T-604: form nhận hàng của trang web. Lời phụ nằm ngoài nhãn (aria-describedby) để tên ô giữ gọn.
  const nhapNhanHang = <form className="nhan-hang" onSubmit={(e) => { e.preventDefault(); if (hopLe || choGuiLai) void gui(); }}>
    <fieldset disabled={dangGui || choGuiLai} className="nhan-hang__khoi">
      <fieldset className="nhan-hang__muc"><legend>Cách nhận hàng</legend>
        <div className="nhan-hang__cach">
          <label><input type="radio" name="cach" checked={cach === "delivery"} onChange={() => setCach("delivery")} /><Bike aria-hidden="true" size={20} />Giao tận nơi</label>
          <label><input type="radio" name="cach" checked={cach === "pickup"} onChange={() => setCach("pickup")} /><Store aria-hidden="true" size={20} />Đến lấy</label>
        </div>
        {cach === "delivery" && <p className="nhan-hang__phu">Quán đi giao trước {gioTron(SHOP_DELIVERY_HOURS.truoc)} và sau {gioTron(SHOP_DELIVERY_HOURS.sau)}.</p>}
      </fieldset>
      {cach === "delivery" && !!soDiaChi?.length && <fieldset className="nhan-hang__muc" role="radiogroup" aria-label="Địa chỉ đã nhớ"><legend>Địa chỉ đã nhớ</legend>
        <div className="nhan-hang__so">
          {soDiaChi.map((d) => <label key={d.delivery_address_id}><input type="radio" name="dia-chi-da-nho" checked={chonDiaChi === d.delivery_address_id} onChange={() => chonTuSo(d)} />
            <span className="min-w-0"><b className="block">{d.label}</b><small className="block break-words">{d.address}</small></span></label>)}
          <label><input type="radio" name="dia-chi-da-nho" checked={chonDiaChi === "khac"} onChange={() => { setChonDiaChi("khac"); setDiaChi(""); }} />Địa chỉ khác</label>
        </div>
      </fieldset>}
      <div className="nhan-hang__o"><label htmlFor="nhan-sdt">Số điện thoại</label>
        <Input id="nhan-sdt" type="tel" inputMode="tel" autoComplete="tel" required value={sdt} onChange={(e) => setSdt(e.target.value)} /></div>
      {cach === "delivery" && <div className="nhan-hang__o"><label htmlFor="nhan-dia-chi">Địa chỉ giao</label>
        <Input id="nhan-dia-chi" autoComplete="street-address" required value={diaChi} onChange={(e) => { setDiaChi(e.target.value); setChonDiaChi("khac"); }} /></div>}
      <div className="nhan-hang__o"><label htmlFor="nhan-gio">Giờ cần hàng</label>
        <Input id="nhan-gio" type="datetime-local" required={cach === "pickup"} aria-describedby="nhan-gio-phu" value={gioCan} onChange={(e) => setGioCan(e.target.value)} />
        <p id="nhan-gio-phu" className="nhan-hang__phu">{cach === "pickup" ? "Giờ bạn tới lấy, theo giờ Việt Nam." : "Theo giờ Việt Nam. Không hẹn giờ thì để trống."}</p></div>
      <div className="nhan-hang__o"><label htmlFor="nhan-ten">Tên</label>
        <Input id="nhan-ten" autoComplete="name" aria-describedby="nhan-ten-phu" value={ten} onChange={(e) => setTen(e.target.value)} />
        <p id="nhan-ten-phu" className="nhan-hang__phu">Không bắt buộc.</p></div>
      <div className="nhan-hang__o"><label htmlFor="nhan-ghi-chu">Ghi chú</label>
        <Input id="nhan-ghi-chu" aria-describedby="nhan-ghi-chu-phu" value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} />
        <p id="nhan-ghi-chu-phu" className="nhan-hang__phu">Không bắt buộc.</p></div>
    </fieldset>
    {/* Bấm Enter trong ô là gửi như nút Đặt đơn ở chân ngăn. */}
    <button type="submit" hidden aria-hidden="true" tabIndex={-1} disabled={!hopLe && !choGuiLai} />
  </form>;
  return <main className="khach-menu min-h-dvh bg-[var(--page)] text-[12px] leading-[1.45] text-[var(--text)]"><div className="phone mx-auto max-w-[472px] bg-[var(--bg)] px-[15px] pb-4">
    <header data-component="PhieuKhachDau" className="qr-dau">
      {/* T-474: đầu màn một hàng theo bản thiết kế ba dạng — ảnh quán, tên quán, h1 Bàn N dạng viên, Theo dõi món thành nút biểu tượng. */}
      <div className="qr-dau__hang">
        <Link href={web ? "/gioi-thieu" : `/gioi-thieu?ban=${encodeURIComponent(ma)}`} aria-label="Xem giới thiệu về quán Bánh cuốn Bà Thanh" className="qr-dau__anh">
          <Image src="/images/gioi-thieu/banh-cuon-ba-thanh.png" alt="Minh họa đĩa bánh cuốn cùng bát canh và rau ăn kèm" width={1264} height={841} priority className="size-11 object-cover object-center" />
        </Link>
        <div className="qr-dau__chu">
          <span className="qr-dau__ten">{SITE_NAME}</span>
          <h1 className="qr-dau__ban">{web ? <><ShoppingBag aria-hidden="true" size={14} />Đặt món</> : <><QrCode aria-hidden="true" size={14} />{nhanBan}</>}</h1>
        </div>
        {/* T-478: nút sáng/tối lên đầu màn bằng bản `dau` có sẵn của ChuyenGiaoDien — nút nổi của root layout tự ẩn khi có bản này. */}
        <ChuyenGiaoDien />
        {!web && <Link href={`/ban/${encodeURIComponent(ma)}/theo-doi`} aria-label="Theo dõi món" title="Theo dõi món" className="qr-dau__nut"><Clock aria-hidden="true" size={22} /></Link>}
      </div>
      <GioiThieuQuan web={web} />
      <ol className="qr-buoc qr-buoc--manh" aria-label={web ? "Các bước đặt món" : "Các bước gọi món"}>
        {["Chọn món", "Xem lại", web ? "Nhận hàng" : "Gửi bếp"].map((ten, i) => <li key={ten} aria-current={buoc === i + 1 ? "step" : undefined}><b aria-hidden="true">{i + 1}</b>{ten}</li>)}
      </ol>
    </header>
    {thongBao}
    {!web && <BanDaGoi ma={ma!} nhanBan={nhanBan} />}
    {/* T-522: dựng lại sau mỗi lượt gửi (key) để khối đọc lại mã đã giữ — máy vừa gửi lượt thì nhận mã của phiên mới. */}
    {!web && <ChamBuaAn key={lanSoan} ma={ma!} />}
    {!web && <BuaVuaAn ma={ma!} menu={menu.data} />}
    {menu.isError && <p role="alert">Chưa đọc được menu. Đang hiện bản đọc lúc {new Date(menu.dataUpdatedAt).toLocaleTimeString("vi-VN")}. <Button onClick={() => void menu.refetch()}>Đọc lại menu</Button></p>}
    <form ref={form} onSubmit={(e) => { e.preventDefault(); if (choGuiLai) void gui(); else if (lines.length) moXemLai(); }}>
      <fieldset disabled={dangGui || choGuiLai}>
        <ThucDonKhach key={lanSoan} maBan={ma} dang={dangXem} doiDang={setDangXem} items={menu.data.items} categories={menu.data.categories} combos={menu.data.combos} lines={lines} onChange={(ds) => sua(khoaNhap, ds)} quotes={quotesKhach}
          yeuThich={<DaiYeuThich menu={menu.data} menuReadAt={menu.dataUpdatedAt} gio={web ? undefined : lines} them={(...ds) => sua(khoaNhap, [...lines, ...ds])} />} />
      </fieldset>
      {bao && <p role="status">{bao}{!web && <Link href={`/ban/${encodeURIComponent(ma!)}/theo-doi`} className="mt-2 flex min-h-11 items-center justify-center rounded-xl border border-[var(--accent)] px-3 text-[var(--accent)]">Theo dõi món</Link>}</p>}
      {/* T-483: ở màn QR, lỗi gửi dính ngay trên ThanhGio — để cuối form thì khuất sau thanh giỏ, khách tưởng đã gửi. */}
      {loi && !(web && xacNhan) && <p role="alert" className="qr-loi-gui"><CircleAlert aria-hidden="true" size={18} />{loi}</p>}
      <div data-component="ThanhGio" className={`thanh-gio${lines.length ? "" : " thanh-gio--trong"}${dangGui || choGuiLai ? " thanh-gio--gui" : ""}`}>
        {/* T-602: cả thanh là một vùng chạm — nút trải ::after phủ thanh; giỏ trống thu thành viên nhỏ, chạm vẫn mở ngăn.
            Giỏ trống thì nút không phải submit, để Enter ở ô tìm không bật ngăn trống. */}
        {/* T-607: mắt chỉ thấy số; chữ đầy đủ để cho trình đọc màn hình. Đang gửi và Gửi lại vẫn hiện chữ.
            T-613: có món thì nút tròn mang số tiền, không hình xe; `key` cho huy hiệu nảy nhẹ mỗi lần số món đổi. */}
        <i key={soDem} className="thanh-gio__dem" aria-hidden="true">{soDem}</i>
        {lines.length ? <span className={`thanh-gio__tien${tienHien.length > 4 ? " thanh-gio__tien--dai" : ""}`} aria-hidden="true">{duMon && tong.isError && !tong.isFetching ? <CircleAlert size={22} /> : tienHien}</span>
          : <ShoppingCart className="thanh-gio__ic" size={22} aria-hidden="true" />}
        <p id="thanh-gio-tom" className="thanh-gio__tom sr-only"><b>{lines.length ? `${soMon} món${soCanh ? ` · ${soCanh} bát canh` : ""}` : "Giỏ đang trống"}</b>{" "}
          <small>{!duMon ? "" : tong.isFetching ? "Đang tính…" : tong.isSuccess ? tien(tong.data.total_vnd) : tong.isError ? "Chưa tính được tổng" : ""}</small></p>
        <button type={moGioTrong ? "button" : "submit"} onClick={moGioTrong ? moXemLai : undefined} className="thanh-gio__nut" aria-describedby="thanh-gio-tom" disabled={dangGui}><span className={dangGui || choGuiLai ? "thanh-gio__chu" : "sr-only"}>{dangGui ? "Đang gửi…" : choGuiLai ? "Gửi lại" : "Xem lại"}</span></button>
      </div>
    </form>
    <NganDay open={xacNhan} onOpenChange={setXacNhan} className="khach-menu xem-lai" tieuDe={web ? (nhanHang ? "Nhận hàng" : "Xem lại đơn") : <>Xem lại · <span>{nhanBan}</span></>} nhanChan={web ? "Đặt đơn" : "Gửi lượt gọi"}
      moTa={lines.length > 0 ? `${soMon} món${soCanh ? ` · ${soCanh} bát canh` : ""}` : undefined}
      chan={<>
        {/* T-481: tổng dính ở chân ngăn, ngay trên hai nút, để luôn thấy khi cuộn giỏ dài. */}
        <p className="xem-lai__tong col-span-2"><span>Tổng tạm tính</span><strong className={duMon && tong.isSuccess && !tong.isFetching ? undefined : "xem-lai__tong--cho"}>{!duMon ? "—" : tong.isSuccess && !tong.isFetching ? tien(tong.data.total_vnd) : tong.isError && !tong.isFetching ? "Chưa tính được" : "Đang tính…"}</strong></p>
        {web ? <>
          {nhanHang && loi && <p role="alert" className="xem-lai__loi-gui col-span-2"><CircleAlert aria-hidden="true" size={18} />{loi}</p>}
          <Button type="button" variant="outline" disabled={dangGui || choGuiLai} onClick={() => { if (nhanHang) setNhanHang(false); else setXacNhan(false); }}>{nhanHang ? "Quay lại" : "Chọn thêm"}</Button>
          {/* Chạm đúp vào Tiếp tục rơi trúng Đặt đơn ở cùng chỗ: chỉ nhận cú chạm đầu. */}
          <Button type="button" className="bg-brand font-bold text-brand-foreground hover:bg-brand/90" disabled={nhanHang ? dangGui || (!choGuiLai && !hopLe) : !giaXong} aria-describedby={lyDoWeb ? "xem-lai-ly-do" : undefined}
            onClick={(e) => { if (e.detail > 1) return; if (nhanHang) void gui(); else setNhanHang(true); }}>{!nhanHang ? (thieuCanh ? "Không lấy canh, tiếp tục" : "Tiếp tục") : dangGui ? "Đang gửi…" : choGuiLai ? "Gửi lại" : "Đặt đơn"}</Button>
        </> : <>
        <Button type="button" variant="outline" onClick={() => setXacNhan(false)}>Chọn thêm</Button>
        <Button type="button" className="bg-brand font-bold text-brand-foreground hover:bg-brand/90" disabled={!hopLe || dangGui} aria-describedby={lyDoTat ? "xem-lai-ly-do" : undefined} onClick={() => { setXacNhan(false); void gui(); }}>{thieuCanh ? "Không lấy canh, vẫn gửi" : "Gửi bếp"}</Button></>}
        {lyDoWeb && <p id="xem-lai-ly-do" className="xem-lai__ly-do col-span-2">{lyDoWeb}</p>}</>}>
      <div ref={thanNgan} tabIndex={-1} className="xem-lai__than">
      {/* QR-14 → T-481: lỗi giá là một khối duy nhất ở đầu ngăn (chân dính không che); dòng lỗi chỉ hiện "—". */}
      {loiGia && <div role="alert" className="xem-lai__loi"><CircleAlert aria-hidden="true" size={18} />
        <div><b>Chưa tính được giá</b><p>{loiGia}</p>
          <Button type="button" variant="outline" className="min-h-11" onClick={tinhLai}>Tính lại</Button></div></div>}
      {web && nhanHang ? nhapNhanHang : <>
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
      </>}
      </div>
    </NganDay>
    {chuyenToi && <DieuHuong toi={chuyenToi} />}
  </div></main>;
}
