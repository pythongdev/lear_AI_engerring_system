"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CircleCheck, Info, RefreshCw, Soup, TriangleAlert } from "lucide-react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { DongMonDaGhi } from "@/components/shared/dong-mon-da-ghi";
import { call, type ApiFailure } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { useApi } from "@/lib/api/provider";
import { banTrenMay, maTrenMay } from "@/lib/khach/don-tren-may";
import { useTheoDoi } from "@/lib/khach/tien-do-ban";
import { hetPhien } from "@/lib/khach/session";
import { loiTaiKhoan } from "@/lib/auth/messages";
import { KhungKhach } from "./khung";
import { MonDaDat } from "./mon-da-dat";
import { ChanDon, DonKhac, ThongTinDon } from "./don-khac";
import { TheLuotCuaBan } from "./the-luot";

type Don = components["schemas"]["CustomerOrder"];

// DKL-04 (cách đọc 3 của work/backlog_done/backlog-don-khach-luot.md): đơn chưa xong = khác bốn trạng thái kết thúc.
const XONG = new Set(["delivered", "completed", "rejected", "cancelled"]);
export const chuaXong = (d: Don) => !XONG.has(d.status);
// Đơn đang theo dõi: đơn khách vừa chọn (DKL-07), không thì đơn `vua-dat`, không thì đơn chưa xong mới nhất, không thì đơn
// mới nhất — chỉ tính đơn đang có trong danh sách.
export function donTheoDoi(ds: Don[], vuaDat: string | null, chon?: number): number | undefined {
  if (chon !== undefined && ds.some((d) => d.sales_order_id === chon)) return chon;
  const dau = ds.find((d) => String(d.sales_order_id) === vuaDat);
  if (dau) return dau.sales_order_id;
  const lon = (xs: Don[]) => xs.reduce<number | undefined>((m, d) => (m === undefined || d.sales_order_id > m ? d.sales_order_id : m), undefined);
  return lon(ds.filter(chuaXong)) ?? lon(ds);
}
const NHIP = 15_000;
const nhipDocLai = (ds: Don[] | undefined) => (ds?.some(chuaXong) ? NHIP : false);
const gioPhut = (t: number) => new Date(t).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hour12: false });

const trangThaiLuot: Record<string, string> = { awaiting_counter: "Quán chưa xác nhận", in_kitchen: "Bếp đang làm", kitchen_done: "Bếp đã làm xong" };

// T-464 (chủ repo 2026-12-11): lượt gọi tại bàn qua QR, đọc công khai bằng mã bàn máy giữ — không cần đăng nhập.
// Cùng khoá Query với /ban/[ma]/theo-doi; phiên bàn đã đóng (session null) thì ẩn khối.
function GoiTaiBan({ ma }: { ma: string }) {
  const tienDo = useTheoDoi(ma);
  const phien = tienDo.data?.session;
  if (!phien?.rounds.length) return null;
  return <section aria-label="Gọi tại bàn" className="space-y-3 border-b pb-4">
    <h2 className="font-semibold">Gọi tại {phien.tables.length ? `bàn ${phien.tables.join(", ")}` : "bàn"}</h2>
    {phien.rounds.some((r) => r.status === "awaiting_counter") && <p role="status">Quán chưa xác nhận lượt gọi của bàn. Món được làm sau khi quầy duyệt; trang tự cập nhật.</p>}
    {tienDo.isError && <p role="status">Chưa đọc lại được — số dưới có thể đã cũ.</p>}
    {[...phien.rounds].reverse().map((r) => <section key={r.round_no} aria-label={`Lượt ${r.round_no}`} className="space-y-1">
      <p>Lượt {r.round_no} · <time dateTime={r.created_at}>{new Date(r.created_at).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" })}</time> · {trangThaiLuot[r.status] ?? r.status}</p>
      <DongMonDaGhi lines={r.lines} total={r.total_vnd} />
    </section>)}
    <Link href={`/ban/${encodeURIComponent(ma)}/theo-doi`} className="inline-flex min-h-11 items-center underline">Theo dõi món</Link>
  </section>;
}

// Dòng phụ của đầu trang: chấm + mốc đọc; đếm lùi tới lần tự đọc lại khi còn đơn chưa xong.
function DongPhu({ loi, dangCho, docLuc }: { loi: boolean; dangCho: boolean; docLuc: number }) {
  const [bayGio, setBayGio] = useState(() => Date.now());
  useEffect(() => {
    if (!dangCho || loi) return;
    const t = setInterval(() => setBayGio(Date.now()), 1000);
    return () => clearInterval(t);
  }, [dangCho, loi, docLuc]);
  const chu = loi ? `Chưa cập nhật được · lúc ${gioPhut(docLuc || bayGio)}`
    : !docLuc ? "Đang tải…"
    : dangCho ? `Tự cập nhật · đọc lại sau ${Math.min(NHIP / 1000, Math.max(0, Math.ceil((docLuc + NHIP - bayGio) / 1000)))} giây`
    : `Cập nhật lúc ${gioPhut(docLuc)}`;
  const xanh = dangCho && !loi && !!docLuc;
  return <p className="flex items-center gap-2 text-sm text-muted-foreground">
    <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${xanh ? "animate-pulse bg-success motion-reduce:animate-none" : "bg-muted-foreground"}`} />
    <span>{chu}</span>
  </p>;
}

// DKL-08: các khối báo của trang theo bản thiết kế — màu qua token chung (success · destructive · muted), nút 44 px.
const BAO = "flex gap-3 rounded-2xl border px-4 py-3 text-sm";
const NUT_VIEN = "mt-2 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-current px-3 text-sm font-semibold";

// T-403 (ADR-151 điểm 5): không phiên khách thì đọc đơn web đặt trên máy này bằng mã máy giữ, không chuyển đăng nhập.
// DKL-08: chỉ còn lời mời đăng nhập; tải, lỗi, rỗng bày chung với nhánh tài khoản. Bản thiết kế không có màu *info* trong
// token của repo nên khối này dùng nền muted.
function DonTrenMay() {
  return <div data-component="DonTrenMay" className={`${BAO} border-border bg-muted`}>
    <Info aria-hidden="true" size={20} className="mt-0.5 shrink-0" />
    <div><p className="text-[15px] font-bold">Đơn đặt trên máy này</p>
      <p className="mt-0.5">Đăng nhập để theo dõi đơn ở mọi máy và xem lại các đơn trước.</p>
      <Link href="/khach/dang-nhap" className={`${NUT_VIEN} text-brand`}>Đăng nhập</Link></div>
  </div>;
}

// DKL-08 (LoiDocKhach của bản thiết kế): lỗi đọc giữ bản cũ kèm mốc; mất mạng nói *Mất kết nối*, lỗi khác nói chưa đọc lại
// được kèm chữ theo mã; chưa có bản nào thì *Chưa đọc được đơn*.
function LoiDocDon({ error, docLuc, docLai, dangDoc }: { error: ApiFailure; docLuc: number; docLai: () => void; dangDoc: boolean }) {
  const matMang = error.kind === "no_response";
  const dau = !docLuc ? "Chưa đọc được đơn" : matMang ? "Mất kết nối — số dưới đây có thể đã cũ" : "Chưa đọc lại được — số dưới đây có thể đã cũ";
  const moc = docLuc ? `Đang hiện bản đọc lúc ${gioPhut(docLuc)}.` : "";
  const chu = matMang ? `${docLuc ? moc : "Không nối được máy chủ."} Trang sẽ tự đọc lại khi có mạng.` : `${loiTaiKhoan(error)} ${moc}`.trim();
  return <div role="alert" className={`${BAO} border-destructive/30 bg-destructive/10 text-destructive`}>
    <TriangleAlert aria-hidden="true" size={20} className="mt-0.5 shrink-0" />
    <div><p className="text-[15px] font-bold">{dau}</p><p className="mt-0.5">{chu}</p>
      <button type="button" onClick={docLai} disabled={dangDoc} aria-busy={dangDoc} className={`${NUT_VIEN} disabled:opacity-60`}>
        <RefreshCw aria-hidden="true" size={16} className={dangDoc ? "animate-spin motion-reduce:animate-none" : undefined} />Đọc lại ngay
      </button></div>
  </div>;
}

// DKL-08: khung xương lúc tải lần đầu — hai khối, vạch nhấp nháy tắt khi prefers-reduced-motion.
function KhungXuong() {
  const vach = (w: string, h = "h-3") => <i className={`block ${h} ${w} animate-pulse rounded-md bg-muted motion-reduce:animate-none`} />;
  const khoi = (cao: string) => <div className={`space-y-2.5 rounded-2xl border border-border bg-card p-4 ${cao}`}>{vach("w-[45%]", "h-4")}{vach("w-[70%]")}{vach("w-[90%]")}</div>;
  return <><div data-component="KhungXuong" aria-hidden="true" className="space-y-3">{khoi("h-[210px]")}{khoi("")}</div>
    <p role="status" className="sr-only">Đang tải đơn…</p></>;
}

function DonRong() {
  return <div data-component="DonRong" className="px-4 pt-10 pb-4 text-center">
    <div className="mx-auto mb-3 grid size-16 place-items-center rounded-[20px] bg-muted text-muted-foreground"><Soup aria-hidden="true" size={30} /></div>
    <h2 className="mb-1 text-lg font-semibold">Bạn chưa có đơn nào</h2>
    <p className="mb-4 text-[15px] text-muted-foreground">Đặt món giao tận nơi hoặc đến lấy, đơn sẽ hiện ở đây để bạn theo dõi.</p>
    <Link href="/dat-mon" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-brand px-4 font-bold text-brand-foreground">Xem menu</Link>
  </div>;
}

const khongDoi = () => () => {};

export function DonKhach() {
  const api = useApi();
  const vuaDat = useSearchParams().get("vua-dat");
  const don = useInfiniteQuery({ queryKey: ["customer-accounts", "current", "orders"], initialPageParam: undefined as number | undefined,
    queryFn: async ({ pageParam }) => {
      const r = await call(api.GET("/customer-accounts/current/orders", { params: { query: { before_id: pageParam } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    }, getNextPageParam: (p) => p.next_before_id ?? undefined, retry: false,
    refetchInterval: (q) => nhipDocLai(q.state.data?.pages.flatMap((p) => p.orders)),
  });
  const error = don.error as ApiFailure | null;
  const may = hetPhien(error);
  const [ma] = useState(maTrenMay);
  const traMay = useQuery({ queryKey: ["online-orders", "lookup", ma], enabled: may && ma.length > 0, retry: false,
    queryFn: async () => {
      const r = await call(api.POST("/online-orders/lookup", { body: { submission_codes: ma } }));
      if (!r.ok) throw r.failure;
      return r.data;
    }, refetchInterval: (q) => nhipDocLai(q.state.data?.orders) });
  // Đọc sau hydrate (server không có localStorage) để không lệch HTML.
  const ban = useSyncExternalStore(khongDoi, banTrenMay, () => null);
  const ds = may ? traMay.data?.orders ?? [] : don.data?.pages.flatMap((p) => p.orders) ?? [];
  const [chon, setChon] = useState<number>();
  const [baoChon, setBaoChon] = useState("");
  const theoDoi = donTheoDoi(ds, vuaDat, chon);
  const donDangTheoDoi = ds.find((d) => d.sales_order_id === theoDoi);
  const dangCho = ds.filter(chuaXong);
  const cacDangCho = dangCho.length > 1 ? dangCho : [];
  // DKL-08: đơn trên máy không có mục *Đơn trước* (bản thiết kế, trạng thái *Chưa đăng nhập*) — xem lại đơn cũ cần đăng nhập.
  const truoc = may ? [] : ds.filter((d) => d.sales_order_id !== theoDoi && !cacDangCho.includes(d));
  const chonDon = (id: number) => { setChon(id); setBaoChon(`Đang theo dõi đơn #${id}.`); window.scrollTo?.({ top: 0, behavior: "smooth" }); };
  const dangDung = may ? traMay : don;
  const loiDoc = (may ? traMay.error : error) as ApiFailure | null;
  const loi = !!loiDoc;
  const taiDau = may ? ma.length > 0 && traMay.isPending : don.isPending;
  const daDoc = may ? ma.length === 0 || traMay.isSuccess || !!traMay.data : !!don.data;
  const cu = loi && dangDung.dataUpdatedAt > 0;
  const dangDoc = dangDung.isFetching;
  const phu = <DongPhu loi={loi} dangCho={ds.some(chuaXong)} docLuc={dangDung.dataUpdatedAt} />;
  const nut = <button type="button" aria-label="Đọc lại đơn" aria-busy={dangDoc} disabled={dangDoc || (may && ma.length === 0)} onClick={() => void dangDung.refetch()}
    className="grid size-11 shrink-0 place-items-center rounded-xl border border-border bg-card disabled:opacity-60">
    <RefreshCw aria-hidden="true" size={18} className={dangDoc ? "animate-spin motion-reduce:animate-none" : undefined} />
  </button>;
  // DKL-10: không thẻ viền bao cả trang (bản thiết kế: đầu trang phẳng, từng khối là thẻ riêng).
  return <KhungKhach title="Đơn của bạn" phu={phu} hanhDong={nut} vien={false}>
    {vuaDat && <div data-component="BaoDaGui" role="status" className={`${BAO} border-success/30 bg-success/10`}>
      <CircleCheck aria-hidden="true" size={20} className="mt-0.5 shrink-0 text-success" />
      <div><p className="text-[15px] font-bold">Đã gửi đơn cho quán</p>
        <p className="mt-0.5">Giữ trang này để theo dõi. Trang tự cập nhật, bạn không cần tải lại.</p></div>
    </div>}
    {may && <DonTrenMay />}
    {ban && <GoiTaiBan ma={ban} />}
    {taiDau && <KhungXuong />}
    {loiDoc && <LoiDocDon error={loiDoc} docLuc={dangDung.dataUpdatedAt} docLai={() => void dangDung.refetch()} dangDoc={dangDoc} />}
    {daDoc && ds.length === 0 && <DonRong />}
    <div data-cu={cu ? "true" : undefined} className={cu ? "space-y-6 opacity-60" : "space-y-6"}>
      {donDangTheoDoi && <section aria-label={`Đơn ${donDangTheoDoi.sales_order_id}`} aria-current="true" data-component="DonDangTheoDoi" className="space-y-4">
        <TheLuotCuaBan d={donDangTheoDoi} />
        <MonDaDat d={donDangTheoDoi} />
        <ThongTinDon d={donDangTheoDoi} />
        {!chuaXong(donDangTheoDoi) && <ChanDon coDonTruoc={truoc.length > 0} />}
      </section>}
      <DonKhac dangCho={cacDangCho} truoc={truoc} theoDoi={theoDoi} chon={chonDon}
        xemThem={may ? undefined : { co: !!don.hasNextPage, dang: don.isFetchingNextPage, tai: () => void don.fetchNextPage() }} />
    </div>
    <p className="sr-only" role="status">{baoChon}</p>
  </KhungKhach>;
}
