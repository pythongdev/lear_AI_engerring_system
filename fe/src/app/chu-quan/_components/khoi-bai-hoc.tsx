"use client";
// TKY-14 (ADR-186 điểm 7, 9): khối *Bài học và việc cần sửa*, theo hàm `canSua`, `kBaiHoc` của bản mẫu docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html.
// Việc nên sửa và kết quả trước, sau do backend quyết; màn chỉ ghép câu theo mã. Sổ bài học không theo kỳ, nên lỗi hay kỳ trống của phần *Nên sửa* không che sổ.

import { useId, useRef, useState, type ReactNode } from "react";
import { cn } from "cn";

import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import { KhoiLon, PhanGap } from "./an-hien";
import { loiBaiHoc, useBaiHoc, useNenSua, useSuaBaiHoc, type SoDo, type ThanViec, type RuiRo, type ViecSua, type ViecThu } from "./du-lieu-bai-hoc";
import { loiDocHomNay } from "./du-lieu-hom-nay";
import { laNgaySai, ngayGon, thuNgay, tienGon, type MaKyDai } from "./du-lieu-tong-ket-dai";
import { dinhDangSo as so, dinhDangTien as tien, soThapPhan } from "./khoi-doanh-thu-ky";
import { DongSo, NhanKhoi, type KieuNhan } from "./khoi-ngay";
import { TEN_TRAM } from "./nhan-vien-tram";

const TEN = "Bài học và việc cần sửa", phu = "text-sm text-muted-foreground";
const le = (s: string) => soThapPhan(s.replace(/\.0$/, ""));
const hoac = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Tên số đo và cách viết giá trị. Món thì thay tên bằng tên món. */
const SO_DO: Record<SoDo, { ten: string; viet: (v: string) => string }> = {
  peak_wait: { ten: "Phút chờ món giờ đông", viet: (v) => `${le(v)} phút` },
  long_wait_tables: { ten: "Bàn đợi lâu mỗi ngày", viet: (v) => `${le(v)} bàn` },
  revenue: { ten: "Tiền bán mỗi ngày", viet: (v) => tien(Number(v)) },
  delivery_orders: { ten: "Đơn giao mỗi ngày", viet: (v) => `${le(v)} đơn` },
  supplies_percent: { ten: "Nguyên liệu trên tiền bán", viet: (v) => `${le(v)}%` },
  dish_quantity: { ten: "Số suất mỗi ngày", viet: (v) => `${le(v)} suất` },
  unreconciled_days: { ten: "Số ngày chưa đối soát két", viet: (v) => `${le(v)}%` },
};
const CHON_DO: SoDo[] = ["peak_wait", "long_wait_tables", "revenue", "delivery_orders", "supplies_percent"];
const tenSoDo = (x: ViecThu) => x.dish_name ? `${x.dish_name} mỗi ngày` : SO_DO[x.metric_code].ten;

/** Câu của từng việc nên sửa: tên, số làm chứng, việc đem thử. */
function cauSua(f: ViecSua): { ten: string; chung: string; thu: string } {
  const n = f.days ?? 0, ten = f.name ?? "Món này";
  switch (f.code) {
    case "waiting": return { ten: "Khách chờ món giờ đông", chung: `${so(f.long_wait_tables ?? 0)} bàn đợi lâu${f.weekend_focus ? `, ${f.weekend_percent}% vào thứ Bảy, Chủ nhật` : ""}. ${so(n)} ngày có quá nhiều bàn đợi.`,
      thu: f.weekend_focus ? "Thêm một người gấp bánh từ 07:30 tới 09:00 thứ Bảy, Chủ nhật" : "Thêm một người gấp bánh từ 07:00 tới 08:30" };
    case "supply_price": return { ten: `${ten} lên giá ${f.change_percent}%`, chung: f.revenue_percent === null ? "Chưa tính được nguyên liệu chiếm bao nhiêu tiền bán." : `Nguyên liệu đang bằng ${f.revenue_percent}% tiền bán.`,
      thu: `Hỏi giá thêm một mối ${ten[0].toLowerCase()}${ten.slice(1)}, trước khi nghĩ tới tăng giá bán hay bớt nhân` };
    case "short_handed": return { ten: "Thiếu người là chậm ngay", chung: `${so(n)} ngày thiếu người${f.peak_wait_minutes === null ? "." : `, khách chờ trung bình ${le(f.peak_wait_minutes)} phút giờ đông.`}`, thu: "Chỉ cho một người biết làm thay trạm gấp bánh" };
    case "dish_down": return { ten: `${ten} bán chậm dần`, chung: `Từ ${le(f.base_per_sale_day ?? "0")} xuống ${le(f.per_sale_day ?? "0")} suất một ngày.`, thu: `Hỏi vài khách quen vì sao bớt gọi ${ten}, rồi mới quyết giữ hay bỏ` };
    case "cash": return { ten: "Còn ngày chưa đối soát két", chung: `${so(n)} ngày, gần nhất ${f.dates.map(ngayGon).join(", ")}.`, thu: "Đặt một câu nhắc đếm két vào buổi tối" };
  }
}
const thuong = (s: string) => s[0].toLowerCase() + s.slice(1);
/** Câu của từng chỗ dễ khựng lại (TKY-25): điều có thể xảy ra, số làm chứng, việc phòng sẵn. Nói theo việc, không nêu tên người. */
function cauRui(r: RuiRo): { ten: string; chung: string; phong: string } {
  const ten = r.name ?? "Thứ tốn nhất", tram = r.station_codes.map((x) => TEN_TRAM[x]), viec = tram.map(thuong).join("; ");
  switch (r.code) {
    case "one_person_station": return { ten: tram.length === 1 ? `Người làm việc ${viec} nghỉ` : "Người giữ việc không ai thay nghỉ", chung: `Chỉ một người làm được: ${viec}. Nghỉ một ngày thì cả ngày bán ${tienGon(r.amount_vnd ?? 0)} dễ bị ảnh hưởng.`,
      phong: `Cho thêm một người học ${tram.length === 1 ? "việc này" : "từng việc"} lúc quán vắng` };
    case "top_supply": return { ten: `${ten} lên giá hoặc hết hàng`, chung: `${ten} chiếm ${r.percent}% tiền nguyên liệu. Lên ${r.rise_percent}% thì 30 ngày bán lãi bớt ${tienGon(r.amount_vnd ?? 0)}.`, phong: `Có sẵn số của thêm một mối ${thuong(ten)}` };
    case "weekend": return { ten: "Cuối tuần gặp mưa to", chung: `Thứ Bảy và Chủ nhật mang về ${r.percent}% tiền bán.`, phong: "Hôm ấy báo khách quen là quán vẫn nhận giao" };
    case "closure": return { ten: "Phải đóng cửa dài ngày", chung: `${r.amount_vnd === null ? "" : `Mất bảy ngày bán thì lãi bớt khoảng ${tienGon(r.amount_vnd)}. `}Các khoản trả theo tháng vẫn hết ${tienGon(r.monthly_vnd ?? 0)} một tháng.`, phong: `Để riêng ít nhất ${tienGon(r.monthly_vnd ?? 0)}, chỉ dùng khi quán phải nghỉ` };
  }
}
const dangThu = (x: ViecThu) => x.result.outcome === "trying" && !x.result.finished;
/** Gợi ý đã bấm mà việc ấy còn đang thử: cùng mã, cùng món; giá mua thì cùng câu, vì tên nguyên liệu chỉ nằm trong câu. Hết 28 ngày thì cho thử lại. */
const daBam = (f: ViecSua, ds: ViecThu[]) => ds.some((x) => x.fix_code === f.code && (f.code !== "supply_price" || x.body === cauSua(f).thu) && dangThu(x) && x.menu_item_id === f.menu_item_id && x.menu_combo_id === f.menu_combo_id);

function ketQua(x: ViecThu, canNgay: number): { nhan: string; kieu: KieuNhan; cau: string } {
  const { outcome, before, after, finished } = x.result, viet = SO_DO[x.metric_code].viet, ten = tenSoDo(x);
  if (outcome === "trying") {
    const nay = after?.value ?? before?.value, dem = `đo được ${so(before?.days ?? 0)} ngày trước, ${so(after?.days ?? 0)} ngày sau`;
    return { nhan: finished ? "Chưa đủ số" : "Đang thử", kieu: "info", cau: `${ten}: ${nay == null ? "chưa đo được" : `đang là ${viet(nay)}`}. ${hoac(dem)}, cần ${so(canNgay)} ngày mỗi bên` };
  }
  const cau = `${ten}: ${viet(before!.value!)} thành ${viet(after!.value!)} sau ${so(after!.days)} ngày bán`;
  return outcome === "better" ? { nhan: "Có tác dụng", kieu: "ok", cau } : outcome === "worse" ? { nhan: "Kém đi", kieu: "danger", cau } : { nhan: "Chưa thấy khác", kieu: "info", cau };
}

/** Một khoá ghi cho cả khối. Chưa rõ kết quả thì giữ dấu, bấm lại cùng việc sẽ gửi đúng dấu ấy; việc khác thì dấu mới (I-024). */
function useGhiThu() {
  const sua = useSuaBaiHoc(), chot = useRef(false), cho = useRef<{ than: string; dau: string } | null>(null);
  const [dang, setDang] = useState(false), [bao, setBao] = useState<{ o: string; chu: string; loi: boolean } | null>(null);
  async function lam(o: string, chu: string, viec: () => ReturnType<typeof sua.them> | ReturnType<typeof sua.an>) {
    if (chot.current) return false;
    chot.current = true; setDang(true); setBao(null);
    try {
      const r = await viec();
      setBao({ o, chu: r.ok ? chu : loiBaiHoc(r.failure), loi: !r.ok });
      return r.ok;
    } finally { chot.current = false; setDang(false); }
  }
  return {
    dang, bao, datLoi: (o: string, chu: string) => setBao({ o, chu, loi: true }),
    them: (o: string, than: ThanViec) => lam(o, "Đã ghi vào sổ. Từ ngày mai máy bắt đầu đo.", async () => {
      const chu = JSON.stringify(than), dau = cho.current?.than === chu ? cho.current.dau : crypto.randomUUID();
      const r = await sua.them({ ...than, submission_code: dau });
      cho.current = !r.ok && r.failure.kind !== "rejected" ? { than: chu, dau } : null;
      return r;
    }),
    an: (o: string, id: number) => lam(o, "Đã ẩn khỏi sổ.", () => sua.an(id)),
  };
}
type Ghi = ReturnType<typeof useGhiThu>;
const Bao = ({ g, o }: { g: Ghi; o: string }) => g.bao?.o !== o ? null : <p role={g.bao.loi ? "alert" : "status"} className={cn("text-sm", g.bao.loi && "text-destructive")}>{g.bao.chu}</p>;

export function KhoiBaiHoc({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  const nen = useNenSua(period, ngay), bai = useBaiHoc(), g = useGhiThu(), ds = nen.data?.fixes;
  if (laNgaySai(nen.error)) return null;
  return <KhoiLon ma="bh" cn="BaiHocVaCaiThien" ten={TEN} nhan={!!ds?.length && <NhanKhoi kieu="info">{ds.length} việc</NhanKhoi>}
    tom={ds?.[0] ? `Sửa trước: ${cauSua(ds[0]).ten.replace(/^Khách|^Thiếu|^Còn/, (x) => x.toLowerCase())}` : ds && "Chưa thấy việc nào cần sửa"}>
    <PhanNenSua q={nen} bai={bai.data?.trials} g={g} /><PhanDeKhung q={nen} /><PhanDaThu q={bai} g={g} /><PhanGhi g={g} />
  </KhoiLon>;
}

/** Trạng thái đọc của một phần: đang đọc, lỗi kèm nút đọc lại. */
const Doc = ({ q, chu }: { q: { data: unknown; isError: boolean; isFetching: boolean; error: Parameters<typeof loiDocHomNay>[0] | null; refetch: () => unknown }; chu: string }) => <KhoiTrangThaiDoc dangTaiLanDau={!q.data && !q.isError} chuTai={`Đang đọc ${chu}…`}
  loi={q.isError ? `${q.data ? "Không đọc được bản mới. Đang hiện bản đọc trước." : `Chưa đọc được ${chu}.`} ${loiDocHomNay(q.error!)}` : undefined} docLai={() => void q.refetch()} chuDocLai="Đọc lại" dangDocLai={q.isFetching} />;

function PhanNenSua({ q, bai, g }: { q: ReturnType<typeof useNenSua>; bai: ViecThu[] | undefined; g: Ghi }) {
  const ds = q.data?.fixes;
  return <PhanGap id="bh-sua" ma="NenSuaGiTruoc" ten="Nên sửa gì trước" tom={!ds ? undefined : ds.length ? "Xếp theo mức khách thấy rõ nhất" : "Kỳ này chưa thấy việc nào"}><div className="space-y-2 px-3 pb-3 tabular-nums">
    <Doc q={q} chu="việc nên sửa" />
    {ds?.length === 0 && <p>Trong những số đã ghi, chưa thấy việc nào cần sửa trước.</p>}
    {!!ds?.length && <ol aria-label="Nên sửa gì trước" className="space-y-2">{ds.map((f, i) => {
      const c = cauSua(f), da = !!bai && daBam(f, bai);
      return <li key={f.code} className="space-y-2 rounded-lg border p-3 [overflow-wrap:anywhere]"><p className="font-semibold">{i + 1}. {c.ten}</p><p className={phu}>{c.chung}</p><p>Thử: {c.thu[0].toLowerCase() + c.thu.slice(1)}.</p>
        <Button type="button" variant="outline" className="min-h-11" disabled={g.dang || !bai || da} aria-label={`${da ? "Đang thử" : "Thử việc này"}: ${c.ten}`}
          onClick={() => void g.them(f.code, { body: c.thu, metric_code: f.metric_code, fix_code: f.code, menu_item_id: f.menu_item_id, menu_combo_id: f.menu_combo_id })}>{da ? "Đang thử" : "Thử việc này"}</Button>
        <Bao g={g} o={f.code} /></li>; })}</ol>}
  </div></PhanGap>;
}

function PhanDeKhung({ q }: { q: ReturnType<typeof useNenSua> }) {
  const ds = q.data?.risks;
  return <PhanGap id="bh-rui" ma="ChoDeKhungLai" ten="Chỗ quán dễ khựng lại" tom={!ds ? undefined : ds.length ? `${ds.length} điều nên phòng sẵn` : "Chưa đủ số để nói"}><div className="space-y-2 px-3 pb-3 tabular-nums">
    <Doc q={q} chu="chỗ quán dễ khựng lại" />
    {ds?.length === 0 && <p>Kỳ này chưa đủ số để nói chỗ nào dễ khựng lại.</p>}
    {!!ds?.length && <ul aria-label="Chỗ quán dễ khựng lại" className="space-y-2">{ds.map((r) => { const c = cauRui(r); return <li key={r.code} className="space-y-1 rounded-lg border p-3 [overflow-wrap:anywhere]"><p className="font-semibold">{c.ten}</p><p className={phu}>{c.chung}</p><p>Phòng sẵn: {thuong(c.phong)}.</p></li>; })}</ul>}
  </div></PhanGap>;
}

function PhanDaThu({ q, g }: { q: ReturnType<typeof useBaiHoc>; g: Ghi }) {
  const [dang, setDang] = useState<DangXem>("the"), d = q.data, ds = d?.trials ?? [];
  const tot = ds.filter((x) => x.result.outcome === "better").length;
  return <PhanGap id="bh-bai" ma="DaThuGi" ten="Đã thử gì, kết quả ra sao" tom={!d ? undefined : ds.length ? `${so(ds.length)} việc, ${so(tot)} việc có tác dụng` : "Chưa ghi việc nào"}><div className="space-y-2 px-3 pb-3 tabular-nums">
    <Doc q={q} chu="sổ bài học" />
    {d && ds.length === 0 && <p>Ghi việc bạn định thử. Đủ {so(d.rules.minimum_days)} ngày bán thì máy tự so trước và sau.</p>}
    {d && ds.length > 0 && <><ChuyenDangXem nhan="Dạng hiển thị sổ bài học" dangChon={dang} chon={setDang} />
      <ul aria-label="Đã thử gì" className={dang === "the" ? "space-y-2" : "divide-y"}>{ds.map((x) => {
        const k = ketQua(x, d.rules.minimum_days), nhan = <NhanKhoi kieu={k.kieu}>{k.nhan}</NhanKhoi>;
        if (dang === "gon") return <li key={x.improvement_trial_id} className="flex min-h-11 items-center justify-between gap-3 py-1"><span className="min-w-0 truncate">{x.body}</span>{nhan}</li>;
        const an = <NutAn x={x} g={g} />;
        if (dang === "danh-sach") return <DongSo key={x.improvement_trial_id} ten={x.body} phu={<>{nhan} Từ {thuNgay(x.start_date)}</>} so={an} />;
        return <li key={x.improvement_trial_id} className="space-y-1 rounded-lg border p-3 [overflow-wrap:anywhere]"><p className="flex flex-wrap items-center gap-2 font-semibold"><span>{x.body}</span>{nhan}</p>
          <p className={phu}>Từ {thuNgay(x.start_date)}. {k.cau}.</p>{an}</li>; })}</ul></>}
    <Bao g={g} o="an" />
    <p className={phu}>{d && `Máy so ${so(d.rules.window_days)} ngày trước với ${so(d.rules.window_days)} ngày sau; đổi từ ${so(d.rules.change_percent)}% mới nói là có khác. `}Hai thứ đổi cùng lúc thì không biết nhờ việc nào.</p>
  </div></PhanGap>;
}

/** Ẩn có hỏi lại, vì sổ không có nút bỏ ẩn. */
function NutAn({ x, g }: { x: ViecThu; g: Ghi }): ReactNode {
  const [mo, setMo] = useState(false);
  return <Dialog open={mo} onOpenChange={setMo}>
    <DialogTrigger asChild><Button type="button" variant="ghost" className="-ml-2 min-h-11 px-2" disabled={g.dang} aria-label={`Ẩn việc: ${x.body}`}>Ẩn</Button></DialogTrigger>
    <DialogContent><DialogTitle>Ẩn việc này khỏi sổ?</DialogTitle><DialogDescription className="[overflow-wrap:anywhere]">{x.body.replace(/\.$/, "")}. Ẩn rồi thì trang không hiện lại được, kể cả kết quả.</DialogDescription>
      <DialogFooter><Button type="button" variant="outline" className="min-h-11" disabled={g.dang} onClick={() => setMo(false)}>Giữ lại</Button>
        <Button type="button" className="min-h-11" disabled={g.dang} onClick={async () => { await g.an("an", x.improvement_trial_id); setMo(false); }}>{g.dang ? "Đang ẩn…" : "Ẩn việc này"}</Button></DialogFooter></DialogContent>
  </Dialog>;
}

function PhanGhi({ g }: { g: Ghi }) {
  const id = useId(), o = useRef<HTMLTextAreaElement>(null);
  const [viec, setViec] = useState(""), [doBang, setDoBang] = useState<SoDo>("peak_wait");
  const sai = g.bao?.o === "ghi" && g.bao.loi;
  async function gui() {
    if (viec.trim() === "") { g.datLoi("ghi", "Ghi việc định thử trước khi lưu."); o.current?.focus(); return; }
    if (await g.them("ghi", { body: viec.trim(), metric_code: doBang })) setViec("");
  }
  return <PhanGap id="bh-ghi" ma="GhiViecThu" ten="Ghi một việc muốn thử" tom="Một việc, một con số để đo"><form aria-label="Ghi một việc muốn thử" noValidate className="space-y-3 px-3 pb-3" onSubmit={(e) => { e.preventDefault(); void gui(); }}>
    <div className="space-y-1"><label htmlFor={`${id}-viec`} className="block font-medium">Việc định thử</label>
      <textarea ref={o} id={`${id}-viec`} rows={2} maxLength={500} required value={viec} disabled={g.dang} aria-invalid={sai || undefined} aria-describedby={sai ? `${id}-bao` : undefined} onChange={(e) => setViec(e.target.value)}
        className="min-h-14 w-full rounded-md border bg-background p-3 text-base focus-visible:outline-2 focus-visible:outline-ring aria-invalid:border-destructive" /></div>
    <div className="space-y-1"><label htmlFor={`${id}-do`} className="block font-medium">Đo bằng số nào</label>
      <select id={`${id}-do`} value={doBang} disabled={g.dang} onChange={(e) => setDoBang(e.target.value as SoDo)} className="min-h-11 w-full rounded-md border bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-ring">
        {CHON_DO.map((m) => <option key={m} value={m}>{SO_DO[m].ten}</option>)}</select></div>
    <div id={`${id}-bao`}><Bao g={g} o="ghi" /></div>
    <Button type="submit" className="min-h-11 w-full" disabled={g.dang}>{g.dang ? "Đang lưu…" : "Bắt đầu thử từ hôm nay"}</Button>
  </form></PhanGap>;
}
