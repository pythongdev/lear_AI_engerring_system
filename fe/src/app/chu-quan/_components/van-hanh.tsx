"use client";

import { KhungXuongDoc } from "@/components/shared/khung-tai";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { RotateCw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { usePhien } from "@/lib/auth/session";
import { useApi } from "@/lib/api/provider";
import { call, type ApiFailure } from "@/lib/api/client";
import { BaoMatKetNoi, TinHieuProvider, useTrangThaiTinHieu } from "@/lib/realtime/tin-hieu";
import { chiaBoQuen, type Muc } from "./buoc-ban";
import { banhNhanLa, cotVanHanh, demBanh } from "./cot-van-hanh";
import { cauChuaCong, cauSo, cong, cotTongThieu, gio, gioPhut, gonTheo, thuCot, type CotHienThi } from "./dem-ban";
import { NganChonSo } from "./dem-ra";
import { useBangVanHanh, useHangChoChuQuan, donChoChac, loiVanHanh, type BangVanHanh, type HangChoChuQuan } from "./du-lieu-van-hanh";
import { choBaoLau } from "./gio-cho";
import { DongLamTruoc } from "./lam-truoc";
import { nhanBan, soBan, tenBanHien } from "./nhan-ban";
import { KhoiNhanXet } from "./nhan-xet-phien";
import { TungBan, type TungBanRef } from "./tung-ban";
import { KetQuaCongThu, ViecTiepTheo, theoGioNhan, type ThuThem } from "./viec-tiep-theo";
import "./van-hanh.css";

type Phien = BangVanHanh["sessions"][number];
const nhanNgan = (label: string) => /^\d+$/.test(label.trim()) ? `B${soBan(label)}` : label.trim();
const nhanBanNgan = (p: Phien) => p.tables.map((b) => nhanNgan(b.label)).join(" + ");
// sale_date là ngày bán backend trả (YYYY-MM-DD); chỉ đảo thứ tự chữ, không qua Date để khỏi lệch múi giờ.
const ngayBan = (d: string) => d.split("-").reverse().join("/");
const khung = "vh-card space-y-2";

// VH3-10 (ADR-174): thứ đang cộng thử — bàn sắp phục vụ hoặc đơn chờ có bàn — cùng một hình để thanh còn thiếu, dòng kết quả và
// bảng so sánh cộng như nhau. `items` của đơn do backend đếm (GET /counter/queue), FE chỉ cộng. `ban` nhận ra bàn đã đếm: đơn gọi
// thêm của bàn đang ra món, hay đơn và bàn cùng cộng thử, chỉ tính một bàn ở câu *N bàn cùng ra món*.
const thuBan = (p: Phien): ThuThem => ({ k: `p${p.table_session_id}`, ten: nhanBan(p), gon: nhanBanNgan(p), hang: nhanBanNgan(p), ban: `p${p.table_session_id}`,
  phu: p.first_ordered_at ? `gọi ${gioPhut(p.first_ordered_at)}` : "", items: p.items });
function thuDon(d: HangChoChuQuan["orders"][number], data: BangVanHanh): ThuThem {
  const phien = data.sessions.find((p) => p.tables.some((b) => b.dining_table_id === d.dining_table_id));
  const label = [...(phien?.tables ?? []), ...data.empty_tables].find((b) => b.dining_table_id === d.dining_table_id)?.label ?? `#${d.dining_table_id}`;
  const ten = `đơn ${d.sales_order_id} (${tenBanHien(label)})`;
  return { k: `d${d.sales_order_id}`, ten, gon: ten, hang: `đơn ${d.sales_order_id}`, phu: `${nhanNgan(label)} · nhận ${gioPhut(d.created_at)}`, items: d.items,
    ban: phien ? `p${phien.table_session_id}` : `b${d.dining_table_id}` };
}
// VH3-06 (ADR-176, bản thử v3 BepCanLam): khối bếp chỉ còn thứ không có chỗ khác — nút *Thử thêm bàn sắp phục vụ* (chỗ duy nhất
// cộng thử một bàn, thay ô tick của *Cộng thử ghép đơn*), bảng so sánh khi đang cộng thử (mỗi bàn một hàng *Thêm*, VH-13; hàng
// *Sau khi cộng* ở thanh còn thiếu nên không lặp, thay thứ tự T-472) và ghi chú trứng theo loại, nhiều nhân. Chỉ cộng đếm `missing`
// theo năm cột, không tiền, không ghi gì. Khoảng chờ = read_at − first_ordered_at, FE trừ chỉ để hiện (VH3-01 câu 4; chữ ở gio-cho.ts).
const theoGioGoi = (a: Phien, b: Phien) => (a.first_ordered_at ? Date.parse(a.first_ordered_at) : Infinity) - (b.first_ordered_at ? Date.parse(b.first_ordered_at) : Infinity);
function BepCanLam({ data, boQuen, serving, waiting, thu, chon, doi }: { data: BangVanHanh; boQuen: string[]; serving: Phien[]; waiting: Phien[]; thu: ThuThem[]; chon: number[]; doi: (ids: number[]) => void }) {
  const tatCa = serving.flatMap((p) => p.items);
  const dangRa = serving.filter((p) => cong(p.items, "missing") > 0);
  const truoc = (c: CotHienThi) => cong(thuCot(tatCa, c), "missing");
  // Cộng bằng `demBanh`, không cộng năm ô: bánh có nhân chưa có ô riêng (nhân mới, nhân đổi tên) vẫn phải nằm trong tổng.
  const tongTruoc = demBanh(tatCa, "missing"), tongThem = demBanh(thu.flatMap((t) => t.items), "missing");
  const them = (ts: ThuThem[]) => (c: CotHienThi) => cong(thuCot(ts.flatMap((t) => t.items), c), "missing");
  const soBanRa = new Set([...dangRa.map((p) => `p${p.table_session_id}`), ...thu.map((t) => t.ban)]).size;
  const trung = new Map<string, number>();
  for (const i of thuCot(tatCa, "Trứng")) if (i.missing > 0) { const loai = cotVanHanh(i).dong.toLowerCase(); trung.set(loai, (trung.get(loai) ?? 0) + i.missing); }
  const nhieu = serving.map((p) => {
    const x = cotTongThieu.map((c) => { const n = cong(thuCot(p.items, c).filter((i) => i.extra_filling), "missing"); return n ? `${n} ${c.toLowerCase()}` : ""; }).concat(gonTheo(banhNhanLa(p.items).filter((i) => i.extra_filling), "missing")).filter(Boolean);
    return x.length ? `${nhanBan(p)}: ${x.join(", ")}` : "";
  }).filter(Boolean);
  const hang = (nhan: ReactNode, f: (c: CotHienThi) => number, lop = "", dau = "") => <div className={`ss-row ${lop}`} role="row">
    <span className="ss-l" role="rowheader">{nhan}</span>
    {cotTongThieu.map((c) => <b key={c} role="cell" data-cot={c} className={f(c) ? undefined : "zero"}>{f(c) ? `${dau}${f(c)}` : dau ? "–" : 0}</b>)}
  </div>;
  const nhanLa = gonTheo(banhNhanLa(tatCa), "missing");
  const coGi = boQuen.length || nhanLa || thu.length || waiting.length || trung.size || nhieu.length;
  return <section id="vh-bep" aria-label="Bếp cần làm" className={`${khung} vh-khoi`}>
    <div className="vh-sec-head"><h2>Bếp cần làm</h2></div>
    {thu.length > 0 && <div className="vh-so-sanh">
      <div role="table" aria-label="So sánh khi cộng thử">
        <div className="ss-row ss-h" role="row"><span className="ss-l" role="columnheader"><span className="sr-only">Hàng</span></span>{cotTongThieu.map((c) => <span key={c} role="columnheader">{c}</span>)}</div>
        {hang(<><b>Trước khi cộng</b><small>{dangRa.length} bàn</small></>, truoc)}
        {thu.map((t) => <Fragment key={t.k}>{hang(<><b>Thêm {t.hang}</b>{t.phu && <small>{t.phu}</small>}</>, them([t]), "ss-add", "+")}</Fragment>)}
      </div>
      <p className="ss-note">Nếu nhận {thu.map((t) => t.ten).join(", ")}: <b>{soBanRa}</b> bàn cùng ra món, tổng thiếu từ <b>{tongTruoc}</b> lên <b>{tongTruoc + tongThem}</b> (+{tongThem}).</p>
    </div>}
    {waiting.length > 0 && <div className="vh-bep-thu">
      <p>Thử thêm bàn sắp phục vụ</p>
      <div role="group" aria-label="Thử thêm bàn vào Tổng còn thiếu">{[...waiting].sort(theoGioGoi).map((p) => {
        const id = p.table_session_id, bat = chon.includes(id);
        return <Button key={id} variant="outline" aria-pressed={bat} onClick={() => doi(bat ? chon.filter((x) => x !== id) : [...chon, id])}>
          {nhanBan(p)} · {cauSo(p.items, "ordered")}{p.first_ordered_at && ` · chờ ${choBaoLau(p.first_ordered_at, data.read_at)}`}</Button>;
      })}</div>
      <p className="vh-note">Cộng thử chỉ trên màn hình, không ghi gì vào đơn.</p>
    </div>}
    {boQuen.map((c) => <p key={c} className="vh-bep-ghi">{c}.</p>)}
    {trung.size > 0 && <p className="vh-bep-ghi"><b>Trứng còn thiếu:</b> {[...trung].map(([loai, n]) => `${loai} ${n}`).join(" · ")}</p>}
    {nhanLa && <p className="vh-bep-ghi"><b>Khác còn thiếu:</b> {nhanLa}</p>}
    {nhieu.length > 0 && <p className="vh-bep-ghi"><b>Nhiều nhân còn thiếu:</b> {nhieu.join(" · ")}</p>}
    {!coGi && <p className="vh-muted">{tongTruoc ? "Chưa có bàn sắp phục vụ để thử thêm." : "Bếp không thiếu gì."}</p>}
  </section>;
}
// VH-15: chip một dòng cho mỗi thứ trong cột — Trứng tách tái/chín, Khác ghi tên thứ (Giò) — để nhãn và số không vỡ dòng.
function NoiDung({ data, thu, chon, doi, chonDon, doiDon, moChonSo, baoDemRa, tungBan, duocGhi, laChu, coCa }: {
  data?: BangVanHanh; thu: ThuThem[]; chon: number[]; doi: (ids: number[]) => void; chonDon: number[]; doiDon: (ids: number[]) => void; moChonSo: (phien: number, luot?: number) => void; baoDemRa: (cau: string) => void; tungBan: RefObject<TungBanRef | null>; duocGhi: boolean; laChu: boolean; coCa: boolean;
}) {
  // Đọc hàng chờ ở đây (gắn từ lần đầu) để khối Từng bàn dùng chung bản đọc, không kéo lại khi nó gắn sau.
  const hang = useHangChoChuQuan();
  const { nay, cu } = data ? chiaBoQuen(data) : { nay: [], cu: [] };
  const waiting = nay.filter((p) => p.service_group === "waiting");
  const serving = nay.filter((p) => p.service_group === "serving").sort((a, b) => Math.min(...a.tables.map((t) => t.dining_table_id)) - Math.min(...b.tables.map((t) => t.dining_table_id)));
  // VDB-02 A4: *Cộng thử* ở thẻ bàn dùng chính hai danh sách của *Thử thêm bàn* và *Cộng thử đơn*, nên mọi nơi cùng một kết quả. Bàn có lượt
  // chờ duyệt thì cộng các lượt ấy; bàn chưa ra món nào mà không có lượt chờ thì cộng cả bàn.
  const maDon = (m: Muc) => m.don.map((d) => d.sales_order_id);
  const bat = (m: Muc) => m.don.length ? maDon(m).every((x) => chonDon.includes(x)) : !!m.phien && chon.includes(m.phien.table_session_id);
  const congThu = { bat, batDon: (id: number) => chonDon.includes(id), doiDon: (id: number) => doiDon(chonDon.includes(id) ? chonDon.filter((x) => x !== id) : [...chonDon, id]), doi: (m: Muc) => {
    if (m.don.length) doiDon(bat(m) ? chonDon.filter((x) => !maDon(m).includes(x)) : [...new Set([...chonDon, ...maDon(m)])]);
    else if (m.phien) { const id = m.phien.table_session_id; doi(bat(m) ? chon.filter((x) => x !== id) : [...chon, id]); }
  } };
  return <>
    {data && <><BepCanLam data={data} boQuen={cu.map(cauChuaCong).filter((c) => c !== null)} serving={serving} waiting={waiting} thu={thu} chon={chon} doi={doi} />
      <TungBan data={data} hang={hang.data} donCho={donChoChac(hang)} congThu={congThu} duocGhi={duocGhi} laChu={laChu} coCa={coCa} moChonSo={moChonSo} baoDemRa={baoDemRa} ref={tungBan} /></>}
    {/* T-523: đọc riêng GET /table-sessions/feedback, nên vẫn hiện khi bảng bàn lỗi. Cuối trang, sau Từng bàn (chủ repo 2026-12-23). */}
    <KhoiNhanXet bang={data} duocGhi={duocGhi} laChu={laChu} />
  </>;
}
// VH3-02 (ADR-176, bản thử v3 ThanhConThieu): thanh dính dưới đầu trang là nơi duy nhất bày tổng còn thiếu năm cột. Số lớn =
// cộng `missing` theo cột của bàn đang phục vụ, cộng thêm bàn và đơn đang cộng thử (+N thay *đặt N*); dòng nhỏ *đặt N* = cộng `ordered`.
// Chỉ cộng đếm, không tiền. Chưa có bản đọc (lỗi hay đang đọc lần đầu) thì năm ô hiện –, hàng chờ vẫn chạy riêng (T-334).
// Thay bốn thẻ số và thanh nhảy của VH-04. Chạm ô tới khối Bếp cần làm (VH3-06, thay Tổng thiếu theo bàn).
function ThanhConThieu({ data, thu }: { data?: BangVanHanh; thu: ThuThem[] }) {
  const tatCa = data ? chiaBoQuen(data).nay.filter((p) => p.service_group === "serving").flatMap((p) => p.items) : [];
  const them = thu.flatMap((t) => t.items);
  return <nav className="vh-thanh-thieu" aria-label="Còn thiếu — chạm để tới Bếp cần làm">{cotTongThieu.map((c) => {
    if (!data) return <a key={c} href="#vh-bep" data-cot={c} className="zero" aria-label={`${c}: chưa đọc được số còn thiếu`}>
      <span>{c}</span><span className="o"><strong>–</strong></span></a>;
    const its = thuCot(tatCa, c), phu = cong(thuCot(them, c), "missing");
    const v = cong(its, "missing") + phu, dat = cong(its, "ordered");
    const nhieu = cong(its.filter((i) => i.extra_filling), "missing");
    return <a key={c} href="#vh-bep" data-cot={c} className={v ? undefined : "zero"}
      aria-label={`${c}: còn thiếu ${v}${phu ? `, gồm ${phu} cộng thử` : `, đặt ${dat}`}${nhieu ? `, ${nhieu} cái nhiều nhân` : ""} — xem Bếp cần làm`}>
      <span>{c}</span>
      <span className="o"><strong>{v}</strong><small>{phu ? <em>+{phu}</em> : `đặt ${dat}`}</small>{nhieu > 0 && <span className="pill-nhieu">{nhieu} nhiều</span>}</span>
    </a>;
  })}</nav>;
}

export function TrangVanHanh() {
  return <TinHieuProvider duong="/counter/events">
    <NoiDungTrangVanHanh />
  </TinHieuProvider>;
}

function ChamTinHieu() {
  const trangThai = useTrangThaiTinHieu();
  const dut = trangThai === "dut";
  return <span className={`vh-live${dut ? " off" : ""}`}><i aria-hidden="true" /><span>{trangThai === "song" ? "Đang nhận tín hiệu" : dut ? "Đang nối lại…" : "Đang nối…"}</span></span>;
}

// Báo đầu trang về nhận đơn (VH-03): đọc cùng khoá hàng chờ với nhóm Duyệt, không thêm lời đọc thứ hai.
function BaoNhanDon() {
  const hang = useHangChoChuQuan();
  const api = useApi();
  const qc = useQueryClient();
  const chot = useRef(false);
  const [dangGhi, setDangGhi] = useState(false);
  const [bao, setBao] = useState("");
  async function moLai() {
    if (chot.current) return;
    chot.current = true; setDangGhi(true); setBao("");
    try {
      const r = await call(api.POST("/shop-blind/reopening"));
      setBao(r.ok ? "Đã mở lại nhận đơn." : loiVanHanh(r.failure));
      await qc.invalidateQueries();
    } finally { chot.current = false; setDangGhi(false); }
  }
  return <>
    {hang.data?.paused_since && <Alert className="vh-bao" role="alert"><AlertDescription><b className="block">Quán đang tạm dừng nhận đơn từ {gioPhut(hang.data.paused_since)}</b></AlertDescription></Alert>}
    {hang.data?.blind_since && <Alert className="vh-bao" role="alert"><AlertDescription>
      <b className="block">Quán đang không thấy đơn từ {gioPhut(hang.data.blind_since)}</b>
      <span className="block">Cần người bấm mở lại trước khi khách đặt món.</span>
      <Button className="vh-primary vh-bao-nut" disabled={dangGhi} onClick={() => void moLai()}>Mở lại nhận đơn</Button>
    </AlertDescription></Alert>}
    {bao && <p role="status">{bao}</p>}
  </>;
}

function NoiDungTrangVanHanh() {
  const query = useBangVanHanh();
  const phien = usePhien();
  const duocGhi = !phien.isError && !!phien.data?.ok && (phien.data.data.is_owner || phien.data.data.counter_duty_id != null);
  const laChu = !!phien.data?.ok && phien.data.data.is_owner;
  // Backend trả 0 khi phiên đăng nhập không mở ca quầy.
  const coCa = !!phien.data?.ok && !!phien.data.data.counter_duty_id;
  // Ngăn Chọn số mở từ thẻ bàn, *Theo lượt gọi* và ngăn báo bếp xong; giữ mã phiên để bày theo lần đọc mới nhất.
  const [chonSo, setChonSo] = useState<{ phien: number; luot?: number } | null>(null);
  const [ketQua, setKetQua] = useState("");
  const moChonSo = (ma: number, luot?: number) => { setKetQua(""); setChonSo({ phien: ma, luot }); };
  const tungBan = useRef<TungBanRef>(null);
  // Bàn và đơn (VH3-10) đang cộng thử: giữ ở đây vì thanh còn thiếu (VH3-02), Việc tiếp theo và Bếp cần làm cùng đọc. Chỉ trên màn, không ghi gì.
  const data = query.data;
  const phienChon = chonSo && data?.sessions.find((p) => p.table_session_id === chonSo.phien);
  const [chon, doi] = useState<number[]>([]);
  const [banTruoc, doiBanTruoc] = useState(data);
  const waiting = data?.sessions.filter((p) => p.service_group === "waiting") ?? [];
  // Điều chỉnh cùng render khi bản đọc đổi để lựa chọn cũ không sống lại ở lần đọc sau.
  if (data !== banTruoc) {
    doiBanTruoc(data);
    doi(chon.filter((id) => waiting.some((p) => p.table_session_id === id)));
  }
  // Đơn rời hàng chờ (đã duyệt, từ chối) thì thôi cộng: lọc lúc dùng, mã đơn không quay lại hàng chờ.
  const hang = useHangChoChuQuan();
  const [chonDon, doiDon] = useState<number[]>([]);
  const thu = data ? [...waiting.filter((p) => chon.includes(p.table_session_id)).map(thuBan),
    ...(hang.data?.orders ?? []).filter((d) => d.dining_table_id != null && chonDon.includes(d.sales_order_id)).sort(theoGioNhan).map((d) => thuDon(d, data))] : [];
  // Lề âm chỉ từ sm: khung chủ quán dưới sm không lề ngang (01-khung-fe §6 *Bề rộng điện thoại*), từ sm là p-6 (VH-12).
  const goc = useRef<HTMLDivElement>(null);
  const [caoThanh, setCaoThanh] = useState(100);
  // Đo thanh còn thiếu (VH3-03): dòng kết quả cộng thử dính ngay dưới thanh, khối cuộn tới không bị che.
  useEffect(() => {
    const thanh = goc.current?.querySelector<HTMLElement>(".vh-thanh-thieu");
    if (!thanh || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setCaoThanh(thanh.offsetHeight));
    ro.observe(thanh);
    return () => ro.disconnect();
  }, []);
  return <div ref={goc} className="trang-van-hanh -mb-3 sm:-mx-2 sm:-mb-2 min-w-0 max-w-7xl space-y-2" style={{ "--vh-thanh-h": `${caoThanh}px` } as CSSProperties}>
    <header className="vh-dau">
      <div className="min-w-0 flex-1">
        <h1>Vận hành</h1>
        <p>{query.data && <span>Ngày bán {ngayBan(query.data.sale_date)} · đọc lúc <time dateTime={query.data.read_at}>{gio(query.data.read_at)}</time></span>}<ChamTinHieu /></p>
      </div>
      {data && duocGhi && <Button variant="outline" className="vh-sm" onClick={() => tungBan.current?.goiHoMoi()}>Gọi hộ khách mới</Button>}
      <Button variant="outline" size="icon" className="vh-icon-btn" aria-label="Đọc lại tình hình bàn" aria-busy={query.isFetching} disabled={query.isFetching} onClick={() => void query.refetch()}><RotateCw aria-hidden="true" /></Button>
    </header>
    <BaoMatKetNoi className="vh-bao-dut" tieuDe={query.data ? `Mất kết nối — đang hiện bản đọc lúc ${gioPhut(query.data.read_at)}` : "Mất kết nối"} moTa="Máy tự nối lại. Số trên màn có thể đã cũ." />
    <BaoNhanDon />
    <ThanhConThieu data={data} thu={thu} />
    <KetQuaCongThu serving={data ? chiaBoQuen(data).nay.filter((p) => p.service_group === "serving") : []} thu={thu} boChon={() => { doi([]); doiDon([]); }} />
    {data && duocGhi && <DongLamTruoc data={data} hang={hang.data} toiThe={(id) => tungBan.current?.toiThe(id)} />}
    <ViecTiepTheo data={data} thu={thu} chonDon={chonDon} doiDon={doiDon} duocGhi={duocGhi} laChu={laChu} />
    {query.isPending && <KhungXuongDoc className="max-sm:px-3" chu={query.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc tình hình bàn…"} />}
    {query.isError && <Alert className="vh-alert" role="alert"><AlertDescription>Chưa đọc được tình hình bàn. {loiVanHanh(query.error as unknown as ApiFailure)}{query.data && ` Đang hiện bản đọc trước, lúc ${gio(query.data.read_at)}.`}</AlertDescription></Alert>}
    {query.data && query.isFetching && <p role="status">Đang đọc lại tình hình bàn…</p>}
    <NoiDung data={data} thu={thu} chon={chon} doi={doi} chonDon={chonDon} doiDon={doiDon} moChonSo={moChonSo} baoDemRa={setKetQua} tungBan={tungBan} duocGhi={duocGhi} laChu={laChu} coCa={coCa} />
    {ketQua && <p role="status" aria-label="Kết quả đem ra">{ketQua}</p>}
    {phienChon && duocGhi && <NganChonSo key={`${chonSo!.phien}-${chonSo!.luot ?? ""}`} phien={phienChon} luot={chonSo!.luot} dong={() => setChonSo(null)} bao={setKetQua} />}
  </div>;
}
