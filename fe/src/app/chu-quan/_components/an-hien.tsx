"use client";
// HNG-01 (ADR-184 điểm 2, 3): Ẩn/Hiện hai tầng của Quản lý hôm nay. Ẩn là đổi thuộc tính `hidden`, không gỡ, nên chữ đang gõ và ghi âm còn
// nguyên; thân của phần chỉ dựng từ lần đầu nó thật sự hiện ra, vì có phần tốn mỗi người một lượt đọc. Cùng chữ, cùng `aria` với nút Ẩn/Hiện
// của trang Vận hành. Khối đứng ngoài `KhungAnHien` (test từng khối, khối tạm trên đầu trang) thì luôn mở.

import { createContext, useContext, useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import {
  Armchair, Box, CircleAlert, ChartNoAxesColumn, ChevronDown, CircleCheck, Clock, Coins, Lightbulb, ListChecks, Moon, Pencil, Plus, Send, ShoppingCart, Store, Sun, User, type LucideIcon, ArrowUpDown, Heart, List, RotateCcw, Star, History, Settings, BookOpen, Wrench, Truck, Flame, ShieldCheck,
} from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";

import type { Pha } from "./du-lieu-hom-nay";
import { useTongQuan } from "./du-lieu-tong-quan";
import { MO_SAN, PHAN_CUA_KHOI, SAU_KHOI } from "./mo-san";

/** Các khối của một trang theo thứ tự đọc, và phần gập của từng khối. Không truyền thì là sáu khối của Quản lý hôm nay; trang Tổng kết theo kỳ có bộ riêng (TKY-03). */
export type BoKhoi = { khoi: readonly string[]; phan: Readonly<Record<string, readonly string[]>> };
const BO_HOM_NAY: BoKhoi = { khoi: SAU_KHOI, phan: PHAN_CUA_KHOI };
type Khung = { bo: BoKhoi; dangMo: (ma: string) => boolean; doi: (ma: string, mo: boolean) => void; toi: (ma: string, o?: string) => void; ngay: string | undefined; laChuQuan: boolean | undefined };
const KhungCtx = createContext<Khung | null>(null);
/** Khối lớn đang bọc quanh, và nó có đang hiện không. */
const TrongKhoiCtx = createContext<{ ma: string; hien: boolean } | null>(null);
/** Mở khối, mở phần của một id rồi cuộn tới. `o`: bộ chọn của ô nhận con trỏ; không có thì tiêu đề nhận. */
export const useToi = () => useContext(KhungCtx)!.toi;
/** Ngày bán và vai do trang đưa xuống. Mỗi nơi tự nghe nguồn thì vẽ lại ở nhịp khác nhau, khối dựng sau sẽ đọc lại nguồn vừa đọc (HNG-02). */
export const useNgayTrang = () => { const k = useContext(KhungCtx); return { ngay: k?.ngay, laChuQuan: k?.laChuQuan }; };
export const useBoKhoi = () => useContext(KhungCtx)?.bo ?? BO_HOM_NAY;
export const useTrongKhoi = () => useContext(TrongKhoiCtx);
/** Ngày bán cho một phần: trong trang thì ngày trang đưa xuống, đứng riêng (test từng phần) thì tự đọc. */
export function useNgayBan() {
  const khung = useContext(KhungCtx), tu = useTongQuan().data?.sale_date;
  return khung ? khung.ngay : tu;
}

/** Hình của từng phần, theo bản mẫu; chỉ để nhận ra phần, chữ mới mang nghĩa (HNG-09). */
const HINH: Record<string, LucideIcon> = {
  "nl-gap": ShoppingCart, "nl-them": Plus, "nl-du": CircleCheck, "nl-tien": Coins, "ng-mat": User, "ng-viec": ListChecks, "ng-cong": Coins, "ng-nhac": Send, "ng-hq": ChartNoAxesColumn,
  "ban-ban": Armchair, "ban-thu": Store, "ban-gio": Clock, "cuoi-dong": Moon, "cuoi-mai": Sun, "cuoi-dinhky": RotateCcw, "cuoi-ghi": Pencil,
  "ky-kenh": Store, "ky-mon": ChartNoAxesColumn, "ky-nguoi": User, "ky-nl": Box, "ky-ds": CircleCheck, "ky-dx": Lightbulb,
  "nhin-nhip": ChartNoAxesColumn, "nhin-kenh": Store, "nhin-lai": Coins,
  "mon-ban": List, "mon-doi": ArrowUpDown, "mon-ngon": Heart,
  "kh-nhom": User, "kh-can": Lightbulb, "kh-quen": RotateCcw, "kh-sao": Star, "kh-hoi": Pencil,
  "tt-troi": Sun, "tt-thu": ChartNoAxesColumn, "tt-gio": Clock,
  "nl-dung": Box, "nl-gia": ArrowUpDown, "nl-mua": Coins,
  "vh-vuong": Settings, "vh-khau": Flame, "vh-ban": Armchair, "vh-giao": Truck, "vh-may": ShieldCheck, "vh-so": History, "vh-nep": CircleCheck,
  "nk-cong": Coins, "nk-suat": ChartNoAxesColumn, "nk-den": Clock, "nk-thay": ArrowUpDown, "nk-viec": ListChecks,
  "tc-hv": Coins, "tc-chi": Box, "tc-nhip": ChartNoAxesColumn, "tc-dong": ArrowUpDown, "tc-du": Clock, "tc-thu": Settings,
  "bh-rui": CircleAlert,
  "kt-du": CircleCheck, "kt-ket": ShieldCheck, "kt-tra": Coins, "kt-chi": List, "kt-no": History, "kt-thue": BookOpen,
  "bh-sua": Wrench, "bh-bai": BookOpen, "bh-ghi": Pencil,
  "mr-dk": CircleCheck, "mr-giao": Truck, "mr-mon": Plus, "mr-gio": Clock, "mr-hai": Store,
};

const khoiCua = (bo: BoKhoi, phan: string) => bo.khoi.find((k) => k === phan || bo.phan[k]?.includes(phan));
/** Khối và phần phải mở để thấy được một neo; `null` là neo không thuộc khối nào. */
function duongToi(bo: BoKhoi, neo: string): { khoi: string; phan: string | null } | null {
  const khoi = khoiCua(bo, neo) ?? (document.getElementById(neo)?.closest<HTMLElement>("[data-khoi]")?.dataset.khoi);
  return khoi ? { khoi, phan: bo.phan[khoi]?.includes(neo) ? neo : null } : null;
}

/** Cuộn tới và đưa focus vào tiêu đề. Ngăn trượt đang đóng còn giữ focus và trả nó về nút cũ, nên đợi ngăn gỡ xong rồi mới tới. */
function denCho(ma: string, coFocus: boolean, o?: string, ngayLap = false) {
  const cho = document.getElementById(ma);
  if (!cho) return;
  const tinh = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  cho.scrollIntoView?.({ block: "start", behavior: tinh || ngayLap ? "auto" : "smooth" });
  const oNhan = o && cho.querySelector<HTMLElement>(o);
  if (oNhan) { oNhan.focus({ preventScroll: true }); return; }
  const ten = cho.matches("h2, h3") ? cho : cho.querySelector<HTMLElement>("h2, h3");
  if (!coFocus || !ten) return;
  if (!ten.hasAttribute("tabindex")) ten.tabIndex = -1;
  ten.focus({ preventScroll: true });
}

export function KhungAnHien({ bo = BO_HOM_NAY, moSan, pha = null, daDoc, ngay, laChuQuan, children }: {
  bo?: BoKhoi; /** Mở sẵn không theo lúc của ngày. */ moSan?: readonly string[];
  /** Lúc của ngày; `null` khi chưa đọc được ngày bán. */
  pha?: Pha | null;
  /** Lượt đọc ngày bán đầu tiên đã xong, dù được hay lỗi. */
  daDoc: boolean;
  ngay: string | undefined; /** `undefined`: chưa biết vai. */ laChuQuan: boolean | undefined; children: ReactNode;
}) {
  // Mở sẵn chỉ đặt một lần; khối người dùng đã tự bấm nằm ở `bam` và luôn thắng.
  const [san, setSan] = useState<ReadonlySet<string> | null>(null);
  const macDinh = moSan ?? (pha && MO_SAN[pha]);
  if (macDinh && !san) setSan(new Set(macDinh));
  const [bam, setBam] = useState<Record<string, boolean>>({});
  const [dich, setDich] = useState<{ ma: string; o?: string } | null>(null);
  const dangMo = (ma: string) => bam[ma] ?? san?.has(ma) ?? false;
  const doi = (ma: string, mo: boolean) => setBam((cu) => ({ ...cu, [ma]: mo }));
  function toi(ma: string, o?: string) {
    const duong = duongToi(bo, ma);
    if (!duong) return;
    setBam((cu) => ({ ...cu, [duong.khoi]: true, ...(duong.phan && { [duong.phan]: true }) }));
    setDich({ ma, o });
  }

  useEffect(() => {
    if (!dich) return;
    let hen: ReturnType<typeof setTimeout>;
    const thu = (lan: number) => {
      if (lan < 40 && document.querySelector('[data-component="NganDay"]')) hen = setTimeout(() => thu(lan + 1), 25);
      else denCho(dich.ma, true, dich.o);
    };
    thu(0);
    return () => clearTimeout(hen);
  }, [dich]);

  // Mở từ trang khác kèm neo (#nguyen-lieu): tới một lần, khi đã biết ngày bán nên chỗ mở sẵn không đổi nữa.
  const daToiNeo = useRef(false);
  useEffect(() => {
    if (!daDoc || daToiNeo.current) return;
    daToiNeo.current = true;
    const neo = window.location.hash.slice(1);
    if (!neo) return;
    neoCho.current = neo;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- neo chỉ đọc được ở trình duyệt, và chỉ một lần
    toi(neo);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- bộ khối của một trang không đổi, và chỉ tới neo một lần
  }, [daDoc]);
  // Khối phía trên đọc xong sau thì đẩy chỗ ấy đi, nên cuộn lại mỗi lần trang đổi chiều cao, tới khi người dùng chạm vào trang. Nghe chiều cao chứ
  // không nghe lượt đọc, vì lượt đọc báo xong trước khi khối kịp vẽ. Phần chỉ dựng sau khi đọc xong (#ky-ds) cũng tới lúc này mới nhận focus (HNG-10).
  const neoCho = useRef<string | null>(null), than = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => { if (neoCho.current) denCho(neoCho.current, document.activeElement === document.body, undefined, true); });
    ro.observe(than.current!);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const thoi = () => { neoCho.current = null; };
    const cac = ["wheel", "touchstart", "pointerdown", "keydown"];
    for (const c of cac) window.addEventListener(c, thoi, { passive: true });
    return () => { for (const c of cac) window.removeEventListener(c, thoi); };
  }, []);

  /** Mọi liên kết `#neo` trong trang, kể cả trong ngăn trượt, đi qua đây: mở khối, mở phần rồi mới tới. */
  function batNeo(e: MouseEvent) {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
    const neo = a?.getAttribute("href")?.slice(1);
    if (!neo || e.ctrlKey || e.metaKey || e.shiftKey || !duongToi(bo, neo)) return;
    e.preventDefault();
    toi(neo);
  }

  return <KhungCtx.Provider value={{ bo, dangMo, doi, toi, ngay, laChuQuan }}><div ref={than} className="space-y-4" onClick={batNeo}>{children}</div></KhungCtx.Provider>;
}

/** `luc`: nhãn lúc của ngày, đứng đây vì nhãn khối *Bán hàng* nhường cho bàn đợi lâu (HNG-05). */
export function NutCaSauKhoi({ luc }: { luc?: ReactNode }) {
  const khung = useContext(KhungCtx)!;
  const cac = khung.bo.khoi, moHet = cac.every(khung.dangMo);
  const nut = useRef<HTMLButtonElement>(null);
  function bam() {
    if (moHet && document.activeElement?.closest("[data-khoi]")) nut.current?.focus({ preventScroll: true });
    for (const k of cac) khung.doi(k, !moHet);
  }
  return <div className="flex items-center justify-between gap-2 max-sm:px-3">
    <span>{luc}</span>
    {cac.length > 1 && <Button ref={nut} type="button" variant="outline" className="min-h-11" onClick={bam}>{moHet ? "Ẩn" : "Hiện"} cả {cac.length} khối</Button>}
  </div>;
}

/** Hàng đầu của khối hay phần: tên, nhãn, tóm tắt, nút Ẩn/Hiện. Chạm chỗ trống cũng đổi; bàn phím và trình đọc màn hình dùng nút. */
function HangDau({ cap, Hinh, idTen, ten, nhan, tom, mo, doi, vung }: {
  cap: 2 | 3; Hinh?: LucideIcon; idTen: string; ten: string; nhan?: ReactNode; tom?: ReactNode; mo: boolean; doi: () => void; vung: string;
}) {
  const The = cap === 2 ? "h2" : "h3";
  const nut = useRef<HTMLButtonElement>(null);
  /** Chỗ sắp ẩn đang giữ con trỏ thì focus về nút, không rơi khỏi trang. Chạm chỗ trống thì trình duyệt đã bỏ focus trước khi tới đây (HNG-10 A5). */
  function bam(choTrong: boolean) {
    if (mo && (choTrong || document.getElementById(vung)?.contains(document.activeElement))) nut.current?.focus({ preventScroll: true });
    doi();
  }
  return <div className={cn("flex cursor-pointer items-center gap-3 px-3", cap === 2 ? "py-3" : "min-h-15 py-2")}
    onClick={(e) => { if (!(e.target as Element).closest("button, a, input, label")) bam(true); }}>
    {Hinh && <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-muted"><Hinh className="size-4" /></span>}
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <The id={idTen} tabIndex={-1} className={cn("font-semibold outline-none focus-visible:underline", cap === 2 ? "text-xl" : "text-base")}>{ten}</The>{nhan}
      </div>
      {tom && <div data-tom className="text-sm text-muted-foreground tabular-nums [overflow-wrap:anywhere]">{tom}</div>}
    </div>
    <Button ref={nut} type="button" variant={cap === 2 ? "outline" : "ghost"} className={cn("min-h-11 shrink-0 gap-1 px-3 text-sm font-semibold aria-expanded:bg-transparent", cap === 3 && "-mr-2 px-2")}
      aria-expanded={mo} aria-controls={vung} aria-label={`${mo ? "Ẩn" : "Hiện"} ${ten}`} onClick={() => bam(false)}>
      {mo ? "Ẩn" : "Hiện"}<ChevronDown aria-hidden="true" className={cn("size-4 transition-transform motion-reduce:transition-none", mo && "rotate-180")} />
    </Button>
  </div>;
}

/** Một trong sáu khối. `tomKhiAn`: tóm tắt nói lại điều thân đã có, nên chỉ hiện khi khối đang ẩn. */
export function KhoiLon({ ma, cn: ten0, ten, nhan, tom, tomKhiAn = false, bao, children }: {
  ma: string; /** Tên component ở bản mẫu. */ cn: string; ten: string; nhan?: ReactNode; tom?: ReactNode; tomKhiAn?: boolean; /** Dòng báo thấy cả khi khối gập. */ bao?: ReactNode; children: ReactNode;
}) {
  const khung = useContext(KhungCtx);
  const id = useId();
  const mo = khung?.dangMo(ma) ?? true;
  return <section id={ma} data-khoi={ma} data-component={ten0} aria-labelledby={`${id}-ten`}
    className="min-w-0 scroll-mt-2 overflow-clip border-y bg-card text-card-foreground sm:rounded-xl sm:border-x">
    <HangDau cap={2} idTen={`${id}-ten`} ten={ten} nhan={nhan} tom={tomKhiAn && mo ? undefined : tom} mo={mo} doi={() => khung?.doi(ma, !mo)} vung={`${id}-than`} />
    {bao}
    <div id={`${id}-than`} hidden={!mo}><TrongKhoiCtx.Provider value={{ ma, hien: mo }}>
      <div className="divide-y border-t">{children}</div>
    </TrongKhoiCtx.Provider></div>
  </section>;
}

/** Một phần trong khối. Tóm tắt chỉ hiện khi phần đang gập, vì thân đã nói đủ. */
export function PhanGap({ id, ma, ten, nhan, tom, children }: { id: string; ma: string; ten: string; nhan?: ReactNode; tom?: ReactNode; children: ReactNode }) {
  const khung = useContext(KhungCtx);
  const trong = useContext(TrongKhoiCtx);
  const idTen = useId();
  const mo = khung?.dangMo(id) ?? true;
  const hien = mo && (trong?.hien ?? true);
  const [daHien, setDaHien] = useState(hien);
  if (hien && !daHien) setDaHien(true);
  return <section id={id} data-phan={id} data-component={ma} aria-labelledby={`${idTen}-ten`} className="min-w-0 scroll-mt-2">
    <HangDau cap={3} Hinh={HINH[id]} idTen={`${idTen}-ten`} ten={ten} nhan={nhan} tom={mo ? undefined : tom} mo={mo} doi={() => khung?.doi(id, !mo)} vung={`${idTen}-than`} />
    <div id={`${idTen}-than`} hidden={!mo}>{daHien && children}</div>
  </section>;
}
