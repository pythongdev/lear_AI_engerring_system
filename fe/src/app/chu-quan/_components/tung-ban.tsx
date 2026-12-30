"use client";

import { useEffect, useId, useImperativeHandle, useState, type ReactNode, type Ref } from "react";
import { AlignJustify, Check, ChevronDown, CircleAlert, Clock, LayoutGrid, List, Rows2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { NganBatDauPhucVu } from "./bat-dau-phuc-vu";
import { MonDaBot, NganBotMon, NganMangVe, coDongBot, coDongGoi } from "./bot-mon";
import { BUOC, ST, banGanXong, chuTrangThai, demBan, doiQuan, lucMoi, mucBao, mucCua, type Muc } from "./buoc-ban";
import { cotVanHanh, demBanh, laBanh, type ThuVanHanh } from "./cot-van-hanh";
import { NutAnHien, cauSo, chuLuaChon, cong, cotTongThieu, demGon, gioPhut, gonTheo, phuCua, thuCot } from "./dem-ban";
import { demRaCua, gonDem, luotConThieu, tongDaLam, useGuiDemRa } from "./dem-ra";
import { loiVanHanh, useBangSanXuat, useBanQuan, type BangVanHanh, type BanQuan, type HangChoChuQuan } from "./du-lieu-van-hanh";
import { cauMoBan, choBaoLau, ngayThang } from "./gio-cho";
import { useGoiHo } from "./goi-ho";
import { CacLuot, TheoLuotGoi, useDauGap } from "./luot-goi";
import { nhanBan, tenBanHien } from "./nhan-ban";
import { NganPhienCu, luotHomNay } from "./phien-cu";
import { ChuGiaiSoDo, NutSoDo, SoDoBan, type OBan } from "./so-do-ban";
import { useThuTien } from "./thu-tien-ban";
import { useTraLoiDon } from "./tra-loi-don";
import { NganViecKhac, viecKhac } from "./viec-khac";
import type { ApiFailure } from "@/lib/api/client";

type Phien = BangVanHanh["sessions"][number];
// VH-05: thẻ bàn có năm ô (từ VH3-06 thẻ ở khối Từng bàn). Số lớn = missing backend trả, dòng nhỏ
// = ordered; màn chỉ cộng đếm theo cột, không tính tiền. Trứng ghi thêm số theo loại (tái · chín) vì bếp cần biết — lệch có lý
// do so với bản thiết kế, ghi ở dòng §2. Ô chỉ để xem; ghi đem ra ở nhóm Bàn đang phục vụ (VH3-04).
function CacO({ items, them = [], dat = true }: { items: ThuVanHanh[]; them?: ThuVanHanh[]; dat?: boolean }) {
  return <div className="vh-cells">{cotTongThieu.map((c) => {
    const its = thuCot(items, c), phu = cong(thuCot(them, c), "missing");
    const v = cong(its, "missing") + phu, soDat = cong(its, "ordered");
    const nhieu = its.some((i) => i.extra_filling && i.missing > 0);
    const loai = c === "Trứng" ? its.filter((i) => i.missing > 0).map((i) => `${cotVanHanh(i).dong} ${i.missing}`).join(" · ") : "";
    return <div key={c} data-cot={c} className={`vh-o${v || soDat ? "" : " zero"}${nhieu ? " nhieu" : ""}`}>
      <span>{c}</span>
      <strong>{v}{nhieu && "*"}</strong>
      {phu > 0 ? <em>+{phu}</em> : dat && <small>đặt {soDat}</small>}
      {loai && <small>{loai}</small>}
    </div>;
  })}</div>;
}
// T-546: thứ còn thiếu mà không thuộc ô nào của CacO (canh, nước chấm), để thẻ không ghi *còn thiếu* trong khi năm ô đều 0.
const thieuNgoaiO = (items: ThuVanHanh[]) => gonTheo(items.filter((i) => !cotTongThieu.some((c) => thuCot([i], c).length)), "missing");
type CongThu = { bat: (m: Muc) => boolean; doi: (m: Muc) => void; batDon: (id: number) => boolean; doiDon: (id: number) => void };
// VDB-02 (ADR-188 điểm 1): thanh năm bước. Bước xong có dấu ✓, bước đang ở mang aria-current; chữ dưới là số backend trả hoặc trạng thái.
function ThanhBuoc({ m }: { m: Muc }) {
  const items = m.phien?.items ?? [], dat = demBanh(items, "ordered");
  const phu = ["", m.don.length ? `${m.don.length} chờ` : m.buoc > 1 && m.phien ? "đã duyệt" : "", dat ? `${demBanh(items, "served")}/${dat}` : "",
    m.tt === "thu" ? "đang chờ" : m.tt === "don" ? "đã thu" : "", m.tt === "don" ? "đang chờ" : ""];
  return <ol className="vh-buoc" aria-label={`Vòng đời của ${m.nhan}`}>{BUOC.map((ten, i) => {
    const xong = i < m.buoc, dang = i === m.buoc;
    return <li key={ten} className={xong ? "xong" : dang ? "dang" : i === 2 && dat ? "do-dang" : undefined} aria-current={dang ? "step" : undefined}>
      <i aria-hidden="true">{xong ? <Check /> : i + 1}</i><b>{ten}</b>{(xong || dang) && <span className="sr-only">{xong ? ", đã xong" : ", đang ở bước này"}</span>}
      {phu[i] && <small>{phu[i]}</small>}</li>;
  })}</ol>;
}
function NhanDoi({ m, luc }: { m: Muc; luc: string }) {
  if (m.cu) return <span className="vh-doi do"><CircleAlert aria-hidden="true" />Mở từ {ngayThang(m.cu)}, chưa đóng</span>;
  const muc = mucBao(m, luc);
  return muc && <span className={`vh-doi ${muc}`}><Clock aria-hidden="true" />Đã đợi {choBaoLau(m.doiTu!, luc)}</span>;
}
function NutThuBan({ m, congThu }: { m: Muc; congThu: CongThu }) {
  const bat = congThu.bat(m);
  return <Button variant="outline" className="vh-nut-thu" aria-pressed={bat} aria-label={`Cộng thử ${m.nhan}`} onClick={() => congThu.doi(m)}>{bat && <Check aria-hidden="true" />}Cộng thử</Button>;
}
// A4: cộng thử được lượt chờ duyệt của bàn và bàn chưa ra món nào — đúng những thứ *Thử thêm bàn* và *Cộng thử đơn* cộng.
const coCongThu = (m: Muc) => m.don.length > 0 || (m.tt === "sap" && !m.cu);
// VH3-07 (ADR-176) · VDB-08 (ADR-188 điểm 2): thẻ là **chỗ bấm duy nhất** của một bàn. Mỗi lượt gọi một dòng (luot-goi.tsx), một nút chính đổi
// theo bước, việc ít gặp ở *Việc khác*. Trạng thái suy từ `service_group`, `session_status`, `missing` cộng và bàn `needs_cleaning`. Người chỉ được
// xem không có nút ghi. Thẻ mang id `vh-ban-{phiên}` để dòng *Làm trước* và Sơ đồ cuộn tới.
type ViecThe = { tinhTien: (p: Phien) => void; moThu: (p: Phien) => void; daDon: (b: BanQuan) => void; dangGhi: boolean };
type NutChinh = { chu: string; nhan: string; lam: () => void; loai: "bep" | "khac" };
function TheBan({ m, phien, history, readAt, congThu, duocGhi, dangGhi, chinh, khac, tra, tin }: {
  m: Muc; phien: Phien; history: BangVanHanh["serve_history"]; readAt: string; congThu?: CongThu; duocGhi: boolean; dangGhi: boolean;
  chinh: NutChinh | null; khac: (() => void) | null; tra: ReturnType<typeof useTraLoiDon>; tin: string;
}) {
  const [moMon, setMoMon] = useState(false);
  const id = useId();
  const ban = nhanBan(phien), { tt, don } = m, st = ST[tt];
  const D = demBanh(phien.items, "ordered"), R = demBanh(phien.items, "served"), T = cong(phien.items, "missing");
  const banh = phien.items.filter(laBanh), phuDat = phuCua(phien.items, "ordered"), phuRa = phuCua(phien.items, "served");
  const maBan = new Set(phien.tables.map((b) => b.dining_table_id));
  const lan = new Set(history.filter((h) => maBan.has(h.dining_table_id)).map((h) => `${h.dining_table_id}@${Date.parse(h.served_at)}`)).size;
  const ngoaiO = thieuNgoaiO(phien.items);
  const luot = <CacLuot m={m} luc={readAt} mo={moMon} duocGhi={duocGhi} dangGhi={dangGhi} duyet={(d, ten) => tra.duyet(d.sales_order_id, ten)}
    tuChoi={(d, ten) => tra.tuChoi({ id: d.sales_order_id, ten })} congThu={congThu && { bat: congThu.batDon, doi: congThu.doiDon }} />;
  return <div id={`vh-ban-${phien.table_session_id}`} tabIndex={-1} className={`vh-need vh-ban vh-khoi${m.cu ? " cu" : ""}`} role="group" aria-label={tt === "sap" ? `${ban} · sắp phục vụ` : ban} data-tt={tt}>
    <div className="vh-need-head"><h3>{ban}</h3><span className={`vh-badge st-${tt}`}><span aria-hidden="true">{st.hinh}</span> {chuTrangThai(m)}</span></div>
    <NhanDoi m={m} luc={readAt} />
    <ThanhBuoc m={m} />
    {tt === "chua" ? <>
      <p className="vh-need-sub">Đã mở bàn, chưa có món đã duyệt.</p>
      {luot}
      <MonDaBot cuts={phien.cuts} />
    </> : <>
      {phien.first_ordered_at && <p className="vh-need-sub"><time dateTime={phien.first_ordered_at}>{cauMoBan(phien.first_ordered_at, readAt)}</time>{tt === "sap" && " · chưa ra món"}</p>}
      {tt === "sap" ? <p className="vh-need-sub">Đặt {D > 0 && <><b>{D}</b> cái: <span className="vh-gon">{demGon(banh)}</span></>}{D ? phuDat && <span className="block">Kèm {phuDat}</span> : phuDat}</p>
        : T > 0 ? <>
          {D > 0 && <div className="vh-tien-do"><span className="thanh" aria-hidden="true"><i style={{ width: `${D ? Math.round(R / D * 100) : 0}%` }} /></span>
            <small>Đã ra {R} / khách đặt {D} cái · còn thiếu {demBanh(phien.items, "missing")}</small></div>}
          <CacO items={phien.items} />
          {ngoaiO && <p className="vh-need-sub vh-ngoai-o">Còn {ngoaiO}</p>}
        </> : <p className="vh-need-sub">Đã ra đủ {R > 0 && <><b>{R}</b> cái: {gonTheo(banh, "served")}</>}{phuRa && `${R ? " · kèm " : ""}${phuRa}`}</p>}
      {luot}
      {tt === "thu" ? <>
        <p className="vh-ban-thu"><span>Phải thu</span><b>{tien(phien.served_amount_vnd)}</b></p>
        {T > 0 && <p className="vh-note">Còn thiếu {cauSo(phien.items, "missing")} chưa ra; thu tiền sẽ huỷ phần chưa ra, không thu phần ấy.</p>}
      </> : <p className="vh-ban-tien"><span className="vh-badge">Chưa tính tiền</span><span>{tt !== "sap" && <>Thu lúc này <b>{tien(phien.served_amount_vnd)}</b> · </>}{tt === "sap" ? "Cả đơn" : "cả đơn"} <b>{tien(phien.lines_total_vnd)}</b></span></p>}
      {congThu && !don.length && coCongThu(m) && <NutThuBan m={m} congThu={congThu} />}
    </>}
    {tin && <p role="status" aria-label={`Kết quả ở ${ban}`}>{tin}</p>}
    {(chinh || khac) && <div className={`vh-hd${chinh && khac ? "" : " mot"}`}>
      {chinh && <Button variant={don.length ? "outline" : "default"} className={don.length ? undefined : "vh-primary"} disabled={dangGhi} aria-label={chinh.nhan} onClick={chinh.lam}>{chinh.chu}</Button>}
      {khac && <Button variant="outline" disabled={dangGhi} data-viec-khac="" aria-label={`Việc khác của ${ban}`} onClick={khac}>Việc khác</Button>}</div>}
    {tt !== "chua" && <><Button variant="ghost" className="vh-mon-btn" aria-expanded={moMon} aria-controls={id} aria-label={`${moMon ? "Ẩn" : "Hiện"} chi tiết ${ban}`} onClick={() => setMoMon(!moMon)}>
      <ChevronDown aria-hidden="true" className="vh-chev" />{moMon ? "Ẩn" : "Hiện"} chi tiết{tt !== "sap" && ` · ${lan} lần đem ra`}</Button>
      {moMon && <MonDaDat id={id} phien={phien} history={history} lichSu={tt !== "sap"} />}</>}
  </div>;
}
function TheChoDon({ m, b, luc, duocGhi, viec }: { m: Muc; b: BanQuan; luc: string; duocGhi: boolean; viec: ViecThe }) {
  const ban = tenBanHien(b.label);
  return <div id={`vh-ban-don-${b.dining_table_id}`} tabIndex={-1} className="vh-need vh-ban vh-khoi" role="group" aria-label={ban} data-tt="don">
    <div className="vh-need-head"><h3>{ban}</h3><span className="vh-badge st-don"><span aria-hidden="true">△</span> Chờ dọn</span></div>
    <NhanDoi m={m} luc={luc} />
    <ThanhBuoc m={m} />
    <p className="vh-need-sub">Đã thu tiền · bàn chờ dọn.</p>
    {duocGhi && <div className="vh-hd mot"><Button className="vh-primary" disabled={viec.dangGhi} aria-label={`Đã dọn ${ban}`} onClick={() => viec.daDon(b)}>Đã dọn</Button></div>}
  </div>;
}
// VH-06: ba phần của Hiện món đã đặt theo bản thiết kế. Không hiện tiền (bản thiết kế không có); *lúc HH:MM* của Khách gọi là
// first_ordered_at backend trả (VH-02), null thì không hiện — không suy ở FE (VH-01 a).
function gomCua(d: Phien["lines"][number]) {
  if (d.portions?.length) return "gồm " + d.portions.map((p) => [p.quantity, p.item_name.toLowerCase(), chuLuaChon(p.options)].filter(Boolean).join(" ")).join(" + ");
  if (d.components.length > 1) return `${d.quantity > 1 ? "mỗi phần gồm" : "gồm"} ` + d.components.map((c) => `${c.quantity} ${c.component_name.toLowerCase()}`).join(" + ");
  return "";
}
const tenThanhPhan = (i: ThuVanHanh) => [i.component_name, chuLuaChon(i.options)].filter(Boolean).join(" · ");
// VH-24 (dời từ Lịch sử ở VH3-07): có lựa chọn backend chụp thì ghi lựa chọn, không có thì ghi tên thành phần.
const monRa = (h: BangVanHanh["serve_history"][number]) => (h.options.length ? h.options.map((o) => o.option_name).join(" · ") : h.component_name).toLowerCase();
function MonDaDat({ id, phien, history, lichSu = true }: { id: string; phien: Phien; history: BangVanHanh["serve_history"]; lichSu?: boolean }) {
  const maBan = new Set(phien.tables.map((b) => b.dining_table_id));
  const ra = history.filter((h) => maBan.has(h.dining_table_id));
  const lan = lanCuaBan(history);
  const soLan = new Set(ra.map((h) => `${h.dining_table_id}@${Date.parse(h.served_at)}`)).size;
  return <div id={id} className="vh-mon">
    <h4>Khách gọi{phien.first_ordered_at && <span className="vh-muted"> · lúc <time dateTime={phien.first_ordered_at}>{gioPhut(phien.first_ordered_at)}</time></span>}</h4>
    {phien.lines.length ? <ul className="mon-goc">{phien.lines.map((d, i) => {
      const gom = gomCua(d), chon = chuLuaChon(d.options);
      return <li key={i}><b>{d.quantity}</b><div><strong>{d.item_name}</strong>{chon && ` · ${chon}`}{gom && <small>{gom}</small>}</div></li>;
    })}</ul> : <p className="vh-muted">Chưa có dòng món đã ghi.</p>}
    <h4>Tách theo thành phần <span className="vh-muted">· để theo dõi đã ra</span></h4>
    <ul className="mon-list">{phien.items.filter((i) => i.ordered > 0).map((i, k) => <li key={k}>
      <b>{i.ordered}</b><div>{tenThanhPhan(i)}<small>đã ra {i.served}{i.missing > 0 && ` · còn ${i.missing}`}</small></div>
      <span className="r">{i.missing > 0 ? <span className="vh-badge warn">◆ Còn {i.missing}</span> : <span className="vh-badge ok">✓ Đủ</span>}</span>
    </li>)}</ul>
    <MonDaBot cuts={phien.cuts} />
    {lichSu && <><h4>Đã đem ra <span className="vh-muted">· {soLan} lần</span></h4>
    {ra.length ? <ul className="mon-ra">{ra.map((h, k) => <li key={k}>
      <time dateTime={h.served_at}>{gioPhut(h.served_at)}</time> · {h.quantity} {monRa(h)} · {h.person_name} <span className="vh-muted">(lần {lan(h)})</span>
    </li>)}</ul> : <p className="vh-muted">Chưa đem ra lần nào.</p>}</>}
  </div>;
}
// Mỗi mốc thời gian khác nhau của cùng mã bàn là một lần, tính từ cũ nhất. Dùng chung cho Lịch sử và Hiện món đã đặt.
function lanCuaBan(history: BangVanHanh["serve_history"]) {
  const moc = new Map<number, number[]>();
  for (const h of history) {
    const ds = moc.get(h.dining_table_id) ?? [];
    const t = Date.parse(h.served_at);
    if (!ds.includes(t)) ds.push(t);
    moc.set(h.dining_table_id, ds);
  }
  for (const ds of moc.values()) ds.sort((a, b) => a - b);
  return (h: BangVanHanh["serve_history"][number]) => moc.get(h.dining_table_id)!.indexOf(Date.parse(h.served_at)) + 1;
}
// VDB-02 (ADR-188 điểm 1, thay sáu ô lọc theo trạng thái của VH3-07): tiêu đề nói mấy bàn mở, mấy bàn trống; năm ô bước cộng lại bằng số
// bàn đang mở và chờ dọn (bàn ghép đếm đủ bàn), dưới là *Tất cả* và *Đợi quán*. Thẻ, Danh sách, Gọn chia năm nhóm theo đúng trình tự;
// trong nhóm bàn chờ lâu hơn đứng trên (buoc-ban.ts). VH3-08: bốn dạng xem cùng danh sách, mặc định Thẻ, không nhớ qua lần mở trang;
// Gọn và Sơ đồ chạm tên hay ô thì về dạng Thẻ và cuộn tới thẻ. Sơ đồ bốn cột (VH3-01 câu 7), chia bốn nhóm ở so-do-ban.tsx (VDB-03).
const DANG = [["the", "Thẻ", Rows2], ["ds", "Danh sách", List], ["gon", "Gọn", AlignJustify], ["so-do", "Sơ đồ", LayoutGrid]] as const;
type Dang = (typeof DANG)[number][0];
type Loc = "tat-ca" | "doi" | number;
function tomTat(m: Muc, readAt: string) {
  if (m.tt === "don" || !m.phien) return "đã thu tiền, chờ dọn";
  const p = m.phien, thieu = cauSo(p.items, "missing", true);
  if (m.tt === "chua") return m.don.length ? `đơn ${m.don[0].sales_order_id} chờ duyệt` : "chưa gọi món";
  const goiThem = m.don.length ? `gọi thêm ${m.don.length} đơn chờ duyệt · ` : "";
  if (m.tt === "sap") return `${goiThem}${cauSo(p.items, "ordered")}${p.first_ordered_at ? ` · chờ ${choBaoLau(p.first_ordered_at, readAt)}` : ""}`;
  if (m.tt === "ra") return `${goiThem}thiếu ${thieu} · chưa tính tiền`;
  if (m.tt === "du") return `${goiThem}đủ món · chưa tính tiền · thu lúc này ${tien(p.served_amount_vnd)}`;
  return `${goiThem}phải thu ${tien(p.served_amount_vnd)}${cong(p.items, "missing") ? ` · còn thiếu ${thieu}` : ""}`;
}
function soGon(m: Muc) {
  const p = m.phien; if (!p) return "";
  if (m.don.length) return `${m.don.length} đơn chờ duyệt`;
  return m.tt === "ra" ? `thiếu ${cauSo(p.items, "missing", true)}` : m.tt === "thu" || m.tt === "du" ? tien(p.served_amount_vnd) : m.tt === "sap" ? cauSo(p.items, "ordered") : "";
}
export type TungBanRef = { toiThe: (id: string) => void; goiHoMoi: () => void };
export function TungBan({ data, hang, donCho, congThu, duocGhi, laChu, coCa, moChonSo, baoDemRa, ref }: {
  data: BangVanHanh; hang?: HangChoChuQuan; /** `undefined` là chưa biết chắc, kể cả khi `hang` còn bản cũ. */ donCho: HangChoChuQuan["orders"] | undefined; congThu?: CongThu; duocGhi: boolean; laChu: boolean; /** Người đang xem có ca quầy; cửa gọi hộ đòi điều này kể cả với chủ quán (L5). */ coCa: boolean;
  moChonSo: (phien: number, luot?: number) => void; baoDemRa: (cau: string) => void; ref?: Ref<TungBanRef>;
}) {
  const [xem, setXem] = useState<"ban" | "luot">("ban");
  const [moBan, setMoBan] = useState(true);
  const [loc, setLoc] = useState<Loc>("tat-ca");
  const [dang, setDang] = useState<Dang>("the");
  const [moDs, setMoDs] = useState<string[]>([]);
  // Ngăn giữ mã phiên, nên luôn bày theo lần đọc mới nhất; phiên rời bảng thì ngăn tự đóng.
  const [batDau, setBatDau] = useState<number | null>(null), [khac, setKhac] = useState<number | null>(null), [phienCu, setPhienCu] = useState<number | null>(null);
  const [suaMon, setSuaMon] = useState<{ viec: "bot" | "ve"; phien: number } | null>(null);
  // VDB-10 A5: bàn bỏ quên mà khách vẫn ngồi thì phục vụ tiếp như bàn thường; chỉ nhớ trong lần mở trang, thẻ vẫn báo đỏ.
  const [vanNgoi, setVanNgoi] = useState<number[]>([]);
  const canXuLy = (m: Muc) => !!m.cu && m.tt !== "chua" && !vanNgoi.includes(m.phien!.table_session_id);
  const phienCua = (ma: number | null) => data.sessions.find((p) => p.table_session_id === ma);
  const [tin, setTin] = useState<{ k: string; cau: string }>({ k: "", cau: "" });
  const [cauGap, setCauGap] = useState(""), [cauGoiHo, setCauGoiHo] = useState("");
  const sx = useBangSanXuat(), demRa = useGuiDemRa(), gap = useDauGap(setCauGap);
  // Kết quả duyệt, từ chối hiện ngay ở thẻ vừa bấm.
  const tra = useTraLoiDon((cau) => setTin((t) => ({ ...t, cau })));
  const banQuan = useBanQuan();
  const luc = lucMoi(data.read_at, hang?.read_at);
  const choDon = banQuan.data?.tables.filter((b) => b.state === "needs_cleaning") ?? [];
  const muc = mucCua(data, hang, choDon);
  const tt = useThuTien(laChu, (p) => donCho && (muc.find((m) => m.phien?.table_session_id === p.table_session_id)?.don ?? []));
  const viec: ViecThe = { tinhTien: (p) => void tt.tinhTien(p), moThu: tt.moThu, daDon: (b) => void tt.daDon(b), dangGhi: tt.dangGhi };
  const theo = (v: Loc) => (m: Muc) => v === "tat-ca" || (v === "doi" ? doiQuan(m) : m.buoc === v);
  // Nhóm đang lọc vừa hết bàn thì bày lại tất cả.
  const locHien: Loc = muc.some(theo(loc)) ? loc : "tat-ca";
  const khop = theo(locHien), ds = muc.filter(khop), so = demBan(muc), soDoi = demBan(muc.filter(doiQuan));
  const maChoDon = new Set(choDon.map((b) => b.dining_table_id));
  // Bàn chờ dọn cũng nằm ở empty_tables, nên chưa đọc được GET /dining-tables thì không nói số bàn trống.
  const trong = banQuan.data ? data.empty_tables.filter((b) => !maChoDon.has(b.dining_table_id)).length : null;
  const goiHo = useGoiHo({ coCa, trong: data.empty_tables.filter((b) => !maChoDon.has(b.dining_table_id)).map((b) => ({ ma: b.dining_table_id, label: b.label })), xong: (x) => {
    const cau = `Đã gọi hộ ${x.ban.ten}, tổng ${tien(x.tong)}. Bếp thấy ngay.`;
    if (!x.docDuoc) { setCauGoiHo(`${cau} Chưa đọc lại được bảng bàn, hãy bấm đọc lại.`); return; }
    setTin({ k: `p${x.phien}`, cau }); toiThe(`vh-ban-${x.phien}`);
  } });
  const moGoiHo = (m: Muc | null) => { setCauGoiHo(""); setTin({ k: "", cau: "" }); goiHo.mo(m && { ma: m.phien!.tables[0].dining_table_id, ten: m.nhan }); };
  const chuaGoi = (m: Muc) => m.tt === "chua" && !m.don.length;
  const dangGhi = viec.dangGhi || demRa.dangGhi || tra.dangGhi;
  async function demHet(m: Muc, p: Phien) {
    setTin({ k: m.k, cau: "" });
    const r = await demRa.gui(p, null, demRaCua(p, sx.data).map((d) => ({ ...d, so: d.daLam })));
    if (r.ok) baoDemRa(r.cau); else if (r.loi) setTin({ k: m.k, cau: r.loi });
  }
  const demRaCu = (p: Phien) => { const nay = luotHomNay(p, data.sale_date), con = luotConThieu(p).find((r) => nay.includes(r)); moChonSo(p.table_session_id, con?.sales_order_id); };
  // Một nút chính theo bước. Bàn ghép không đem ra cả bàn một chạm được vì cửa theo bàn chỉ nhận một mã bàn; ngăn chọn số ghi theo từng lượt.
  function nutChinh(m: Muc): NutChinh | null {
    const p = m.phien;
    if (!duocGhi || !p) return null;
    if (canXuLy(m)) return { chu: "Xử lý phiên cũ", nhan: `Xử lý phiên cũ của ${m.nhan}`, lam: () => setPhienCu(p.table_session_id), loai: "khac" };
    if (chuaGoi(m)) return { chu: "Gọi hộ", nhan: `Gọi hộ ${m.nhan}`, lam: () => moGoiHo(m), loai: "khac" };
    if (m.tt === "sap" || m.tt === "ra") {
      const ds = demRaCua(p, sx.data).filter((d) => d.daLam > 0), n = tongDaLam(ds);
      if (p.tables.length > 1 && !luotConThieu(p).length) return null;
      // Bàn bỏ quên có khách mới: một chạm sẽ gom cả món cũ bếp đã báo xong, nên mở ngăn chọn số ở đúng lượt của hôm nay.
      if (n > 0 && m.cu) return { chu: "Đem ra", nhan: `Đem ra ${m.nhan}`, lam: () => demRaCu(p), loai: "khac" };
      if (n > 0 && p.tables.length === 1) return { chu: `Đem ra ${n}`, nhan: `Đem ra ${n} cái cho ${m.nhan}: ${gonDem(ds.map((d) => ({ item: d.item, so: d.daLam })))}`, lam: () => void demHet(m, p), loai: "khac" };
      if (n > 0 || (m.tt === "ra" && sx.isError)) return { chu: "Đem ra", nhan: `Đem ra ${m.nhan}`, lam: () => moChonSo(p.table_session_id), loai: "khac" };
      const chu = m.tt === "sap" ? "Bắt đầu phục vụ" : "Báo bếp xong";
      return { chu, nhan: `${chu} ${m.nhan}`, lam: () => setBatDau(p.table_session_id), loai: "bep" };
    }
    if (m.tt === "du") return { chu: "Tính tiền", nhan: `Tính tiền ${m.nhan}`, lam: () => viec.tinhTien(p), loai: "khac" };
    return m.tt === "thu" ? { chu: "Thu tiền", nhan: `Thu tiền ${m.nhan}`, lam: () => viec.moThu(p), loai: "khac" } : null;
  }
  const viecKhacCua = (m: Muc) => duocGhi ? viecKhac(m, nutChinh(m)?.loai === "bep", { chonSo: () => moChonSo(m.phien!.table_session_id), baoBep: () => setBatDau(m.phien!.table_session_id),
    gap: (r) => { gap.doi(r, `lượt ${r.round_no} của ${m.nhan}`); }, tinhTien: () => viec.tinhTien(m.phien!),
    botMon: m.phien && !canXuLy(m) && coDongBot(m.phien) ? () => { setTin({ k: m.k, cau: "" }); setSuaMon({ viec: "bot", phien: m.phien!.table_session_id }); } : undefined,
    mangVe: m.phien && !canXuLy(m) && coDongGoi(m.phien) ? () => setSuaMon({ viec: "ve", phien: m.phien!.table_session_id }) : undefined,
    goiHo: m.phien && !canXuLy(m) && !chuaGoi(m) ? () => moGoiHo(m) : undefined,
    phienCu: m.cu && m.tt !== "chua" && !canXuLy(m) ? () => setPhienCu(m.phien!.table_session_id) : undefined }) : [];
  const the = (m: Muc) => m.phien
    ? <TheBan key={m.k} m={m} phien={m.phien} history={data.serve_history} readAt={luc} congThu={congThu} duocGhi={duocGhi} dangGhi={dangGhi} chinh={nutChinh(m)}
      khac={viecKhacCua(m).length ? () => setKhac(m.phien!.table_session_id) : null}
      tra={{ ...tra, duyet: (id, ten) => { setTin({ k: m.k, cau: "" }); tra.duyet(id, ten); }, tuChoi: (x) => { setTin({ k: m.k, cau: "" }); tra.tuChoi(x); } }} tin={tin.k === m.k ? tin.cau : ""} />
    : <TheChoDon key={m.k} m={m} b={m.ban!} luc={luc} duocGhi={duocGhi} viec={viec} />;
  // Chạm tên ở Gọn hay ô ở Sơ đồ: về dạng Thẻ, bỏ lọc, cuộn tới thẻ sau khi vẽ lại.
  const toiThe = (id: string) => {
    setMoBan(true); setXem("ban"); setDang("the"); setLoc("tat-ca");
    requestAnimationFrame(() => { const the = document.getElementById(id); the?.scrollIntoView?.({ block: "start" }); the?.focus({ preventScroll: true }); });
  };
  useImperativeHandle(ref, () => ({ toiThe, goiHoMoi: () => moGoiHo(null) }));
  // VDB-04 A2: dòng đỏ ở Quản lý hôm nay dẫn tới /chu-quan/van-hanh#vh-ban-{phiên}; bảng đọc xong thì khối này mới gắn, nên tự đi tới thẻ.
  useEffect(() => {
    const the = /^#vh-ban-\d+$/.test(location.hash) ? document.getElementById(location.hash.slice(1)) : null;
    the?.scrollIntoView?.({ block: "start" }); the?.focus({ preventScroll: true });
  }, []);
  // Nút nhanh = nút chính của thẻ (VH3-07 A3), một nút mỗi bàn; người chỉ được xem không có.
  const nhanh = (m: Muc) => {
    if (!duocGhi) return null;
    const p = m.phien;
    const n = (chu: string, ten: string, lam: () => void, chinh = false) => <Button size="sm" variant={chinh ? "default" : "outline"} className={chinh ? "vh-primary vh-nhanh" : "vh-nhanh"}
      disabled={dangGhi} aria-label={`${ten} ${m.nhan}`} onClick={lam}>{chu}</Button>;
    // Ở đây không thấy đủ món, nên lượt chờ duyệt thì đưa tới thẻ chứ không duyệt ngay (ADR-188, phương án bỏ).
    if (m.don.length) return n("Xem đơn", "Xem đơn của", () => toiThe(m.id), true);
    if (p && canXuLy(m)) return n("Xử lý", "Xử lý phiên cũ của", () => setPhienCu(p.table_session_id));
    if (p && (p.tables.length === 1 || luotConThieu(p).length)) {
      if (m.tt === "sap") return n("Bắt đầu", "Bắt đầu phục vụ", () => setBatDau(p.table_session_id));
      if (m.tt === "ra") return n("Đem ra", "Đem ra", () => m.cu ? demRaCu(p) : moChonSo(p.table_session_id));
    }
    if (p && chuaGoi(m)) return n("Gọi hộ", "Gọi hộ", () => moGoiHo(m));
    if (m.tt === "du" && p) return n("Tính tiền", "Tính tiền", () => viec.tinhTien(p));
    if (m.tt === "thu" && p) return n("Thu tiền", "Thu tiền", () => viec.moThu(p), true);
    if (m.tt === "don" && m.ban) return n("Đã dọn", "Đã dọn", () => viec.daDon(m.ban!));
    return null;
  };
  const nutThu = (m: Muc) => congThu && coCongThu(m) && <NutThuBan m={m} congThu={congThu} />;
  const g = (m: Muc) => <span className={`vh-g st-${m.tt}`} aria-hidden="true">{ST[m.tt].hinh}</span>;
  const nhom = (ve: (x: Muc[], ten: string) => ReactNode) => BUOC.map((ten, i) => {
    const x = ds.filter((m) => m.buoc === i);
    return x.length > 0 && <section key={ten} className="vh-nhom-b" aria-label={`Bước ${i + 1}, ${ten}`}>
      <h3><i aria-hidden="true">{i + 1}</i>{ten}<small>{demBan(x)} bàn</small></h3>{ve(x, ten)}</section>;
  });
  // Sơ đồ: mọi bàn của quán — bàn của phiên (bàn ghép tô cùng trạng thái), bàn trống, bàn chờ dọn — theo mã bàn.
  const o: OBan[] = [...muc.filter((m) => m.phien).flatMap((m) => m.phien!.tables.map((b) => ({ ma: b.dining_table_id, label: b.label, m }))),
    ...data.empty_tables.map((b) => ({ ma: b.dining_table_id, label: b.label, m: muc.find((x) => x.ban?.dining_table_id === b.dining_table_id) }))]
    .sort((a, b) => a.ma - b.ma);
  const ganXong = trong === 0 ? banGanXong(muc) : [];
  return <section id="vh-tung-ban" aria-label="Từng bàn" className="vh-card space-y-2 vh-khoi">
    <div className="vh-sec-head"><h2>Từng bàn{so > 0 && <span className="vh-muted"> · {so} bàn đang mở{trong !== null && `, ${trong} bàn trống`}</span>}</h2>
      {so > 0 && <NutAnHien mo={moBan} doi={() => setMoBan(!moBan)} ten="từng bàn" vung="vh-tung-ban-than" />}</div>
    {cauGoiHo && <p role="status" aria-label="Kết quả gọi hộ">{cauGoiHo}</p>}
    {!so && <p className="vh-muted">Chưa có bàn nào đang mở.</p>}
    <div id="vh-tung-ban-than" hidden={!moBan} className="space-y-2">
      {so > 0 && trong === 0 && <div className="vh-het-ban" role="note"><b>Hết bàn trống</b>
        <p>{ganXong.length ? "Bàn gần trống nhất, để xếp khách đang đứng chờ:" : "Chưa bàn nào gần xong."}</p>
        {ganXong.length > 0 && <div>{ganXong.map((m) => <Button key={m.k} variant="outline" className="vh-sm" onClick={() => toiThe(m.id)}>{m.nhan}, {chuTrangThai(m).toLowerCase()}</Button>)}</div>}</div>}
      {banQuan.isError && <p role="alert">Chưa đọc được bàn chờ dọn. {loiVanHanh(banQuan.error as unknown as ApiFailure)}</p>}
      {(so > 0 || data.queue.length > 0) && <div className="vh-xem" role="group" aria-label="Xem theo">
        <button type="button" aria-pressed={xem === "ban"} onClick={() => setXem("ban")}>Theo bàn</button>
        <button type="button" aria-pressed={xem === "luot"} onClick={() => setXem("luot")}>Theo lượt gọi <b>{data.queue.length}</b></button></div>}
      {cauGap && <p role="status" aria-label="Kết quả đánh dấu gấp">{cauGap}</p>}
      {xem === "luot" ? <TheoLuotGoi data={data} hang={hang} muc={muc} luc={luc} duocGhi={duocGhi} demRa={moChonSo} gap={gap} toiThe={toiThe} /> : <>
      {so > 0 && <div className="vh-dang" role="group" aria-label="Dạng hiển thị từng bàn">{DANG.map(([k, chu, Hinh]) =>
        <button key={k} type="button" aria-pressed={dang === k} onClick={() => setDang(k)}><Hinh aria-hidden="true" />{chu}</button>)}</div>}
      {so > 0 && <><div className="vh-loc-buoc" role="group" aria-label="Lọc bàn theo bước">{BUOC.map((ten, i) => {
        const n = demBan(muc.filter((m) => m.buoc === i));
        return <button key={ten} type="button" aria-pressed={locHien === i} aria-label={`${ten}, ${n} bàn`} disabled={!n} onClick={() => setLoc(locHien === i ? "tat-ca" : i)}><b>{n}</b><span>{ten}</span></button>;
      })}</div>
      <div className="vh-loc-hai" role="group" aria-label="Lọc bàn">{([["tat-ca", "Tất cả", so], ["doi", "! Đợi quán", soDoi]] as const).map(([k, chu, n]) =>
        <button key={k} type="button" aria-pressed={locHien === k} disabled={!n} onClick={() => setLoc(k)}>{chu} <b>{n}</b></button>)}</div></>}
      {muc.filter((m) => m.cu).map((m) => <button key={m.k} type="button" className="vh-nhac-cu" onClick={() => toiThe(m.id)}><CircleAlert aria-hidden="true" />
        <span><b>{m.nhan} còn mở từ {ngayThang(m.cu!)}</b><small>Chưa ai đóng, chạm để tới thẻ</small></span></button>)}
      {so > 0 && dang === "so-do" ? <>
        <ChuGiaiSoDo />
        <SoDoBan o={o} luc={luc} khop={khop} toiThe={(m) => toiThe(m.id)} />
      </>
      : dang === "ds" ? nhom((x, ten) => <ul className="vh-ds" aria-label={`Danh sách bàn, ${ten}`}>{x.flatMap((m) => {
        const mo = moDs.includes(m.k), bao = m.cu ? null : mucBao(m, luc);
        return [<li key={m.k} className="vh-ds-dong">
          <button type="button" className="vh-ds-mo" aria-expanded={mo} aria-controls={`vh-dsc-${m.k}`} aria-label={`${m.nhan}, ${chuTrangThai(m)}, ${tomTat(m, luc)}${m.cu ? `, mở từ ${ngayThang(m.cu)}, chưa đóng` : bao ? `, đã đợi ${choBaoLau(m.doiTu!, luc)}` : ""}`}
            onClick={() => setMoDs(mo ? moDs.filter((k) => k !== m.k) : [...moDs, m.k])}>{g(m)}
            <span className="vh-ds-than"><b>{m.nhan}</b><small>{chuTrangThai(m)}{m.phien?.first_ordered_at && ` · gọi ${gioPhut(m.phien.first_ordered_at)}`}</small>
              <small>{tomTat(m, luc)}</small><NhanDoi m={m} luc={luc} /></span></button><div className="vh-ds-nut">{nhanh(m)}{nutThu(m)}</div></li>,
          <li key={`${m.k}-c`} id={`vh-dsc-${m.k}`} className="vh-ds-chi" hidden={!mo}>{mo && the(m)}</li>];
      })}</ul>)
      : dang === "gon" ? nhom((x, ten) => <ul className="vh-gon-ds" aria-label={ten}>{x.map((m) => <li key={m.k}>
        <button type="button" className="vh-gon-ten" aria-label={`Mở thẻ ${m.nhan}`} onClick={() => toiThe(m.id)}>{m.nhan}</button>
        <span className="vh-gon-so">{soGon(m)}<NhanDoi m={m} luc={luc} /></span>{nutThu(m)}{nhanh(m)}</li>)}</ul>)
      : nhom((x) => x.map(the))}
      {dang === "the" && ds.some((m) => m.tt === "ra") && <p className="vh-note">* nhiều nhân</p>}
      </>}
    </div>
    {o.length > 0 && <NutSoDo o={o} muc={muc} luc={luc} toiThe={toiThe} />}
    {tt.bao && <p role="status" aria-label="Kết quả thu tiền">{tt.bao}</p>}
    {tt.ngan}
    {/* VH3-04 A4: phần Đem ra của ngăn Bắt đầu phục vụ mở ngăn Chọn số của bàn. */}
    {phienCua(batDau) && <NganBatDauPhucVu phien={phienCua(batDau)!} dong={() => setBatDau(null)} demRa={({ phien: p }) => moChonSo(p.table_session_id)} />}
    {(() => { const m = khac === null ? undefined : muc.find((x) => x.phien?.table_session_id === khac); return m && <NganViecKhac ten={m.nhan} viec={viecKhacCua(m)} dong={() => setKhac(null)} />; })()}
    {(() => { const m = phienCu === null ? undefined : muc.find((x) => x.phien?.table_session_id === phienCu); return m?.cu && m.phien && <NganPhienCu key={phienCu} m={m} phien={m.phien} saleDate={data.sale_date} chuaDocDon={!donCho}
      dong={() => setPhienCu(null)} docLai={() => void tt.docLai()} xong={(cau) => { setPhienCu(null); tt.xongNgoai(cau); }}
      vanNgoi={() => { setVanNgoi((ds) => [...ds.filter((x) => x !== phienCu), phienCu!]); setPhienCu(null); }} />; })()}
    {(() => { const m = suaMon && muc.find((x) => x.phien?.table_session_id === suaMon.phien); if (!m || !m.phien) return null;
      const chung = { m, phien: m.phien, coCa, dong: () => setSuaMon(null) };
      return suaMon.viec === "bot" ? <NganBotMon {...chung} xong={(cau) => { setSuaMon(null); setTin({ k: m.k, cau }); }} /> : <NganMangVe {...chung} />; })()}
    {tra.ngan}
    {goiHo.ngan}
  </section>;
}
