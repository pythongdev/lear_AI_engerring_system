"use client";
// QLN-11 (work/backlog_done/backlog-quan-ly-ngay.md): giờ đến phía chủ quán — ngăn *Gửi giờ đến* của hôm nay (`HopGuiGioDen`), ô của ngày mai (`GioDenNgayMai`, HNG-07), trạng thái trên
// `TheNguoi` kèm *Nhắc lại*, và thông báo mỗi giờ khi `reminder_count` tăng (ADR-160 điểm 4). Mỗi người một lời gọi có dấu
// riêng; chưa rõ kết quả thì giữ dấu và thân để *Gửi lại* đúng tin ấy. Ghi xong chỉ làm mất hiệu lực rồi đọc lại.

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Bell, Send } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { congNgay } from "@/components/shared/du-lieu-bao-nghi";

import {
  KHOA_DA_BAO_GIO_DEN, canBaoGioDen, gioHen, loiGioDen, mocGioDen, tinSong, useGuiGioDen, useTinGioDen, type TinGioDen,
} from "./du-lieu-hom-nay";
import { gioVietNam, ngayHien } from "./nhan-vien-hien-thi";

type Nguoi = { person_id: number; display_name: string };
type BaoNghi = { person_id: number; leave_date: string; cancelled_at: string | null };
const gioO = (moc: string) => gioVietNam(moc);

/** Trạng thái giờ đến của một người trên `TheNguoi`: chưa gửi · đã gửi, chưa xác nhận (kèm *Nhắc lại*) · đã xác nhận. */
export function TrangThaiGioDen({ ten, ngay, tin, bao, chiNut = false }: {
  ten: string; ngay: string; tin: TinGioDen | undefined; bao: (s: string) => void;
  /** QLN-17: thẻ người làm tự bày ba bước, chỉ cần nút *Nhắc lại*. */
  chiNut?: boolean;
}) {
  const { gui, docLai } = useGuiGioDen();
  const chot = useRef(false);
  const dauChuaRo = useRef<string | null>(null);
  const [dangGui, setDangGui] = useState(false);
  const [chuaRo, setChuaRo] = useState(false);
  if (!tin) return chiNut ? null : <p className="text-sm text-muted-foreground">Chưa gửi giờ đến</p>;
  const tinNay = tin;
  async function nhacLai() {
    if (chot.current) return;
    chot.current = true; setDangGui(true); bao("");
    // Nhắc lại = gửi lại đúng cả giờ hẹn đến và hẹn về, vì tin mới thay hẳn tin cũ (TQ3-22); backend thay tin cũ bằng tin mới (ADR-160 điểm 2). Chưa rõ thì lần sau dùng lại dấu.
    const submission_code = dauChuaRo.current ?? crypto.randomUUID();
    try {
      const r = await gui({ submission_code, worker_person_id: tinNay.worker_person_id, work_date: ngay, arrive_at: tinNay.arrive_at,
        ...(tinNay.leave_at ? { leave_at: tinNay.leave_at } : {}) });
      dauChuaRo.current = !r.ok && r.failure.kind !== "rejected" ? submission_code : null;
      setChuaRo(dauChuaRo.current !== null);
      bao(r.ok ? `Đã nhắc lại giờ đến cho ${ten}.` : loiGioDen(r.failure));
    } finally {
      await docLai();
      chot.current = false; setDangGui(false);
    }
  }
  const nut = tin.confirmed_at === null && <Button variant="outline" className="min-h-11" disabled={dangGui}
    aria-label={`Nhắc lại giờ đến cho ${ten}`} onClick={() => void nhacLai()}><Bell aria-hidden="true" />{chuaRo ? "Gửi lại" : "Nhắc lại"}</Button>;
  if (chiNut) return nut || null;
  return <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
    <span>Hẹn {gioHen(tin)} · {tin.confirmed_at
      ? `Đã xác nhận ${gioO(tin.confirmed_at)}`
      : `Đã gửi ${gioO(tin.sent_at)} · Chưa xác nhận, báo bạn mỗi giờ`}</span>
    {nut}
  </div>;
}

/** Thông báo trong app mỗi khi số giờ chưa xác nhận của một tin tăng; số đã báo nhớ trên máy (localStorage). */
export function BaoGioDen({ ds }: { ds: TinGioDen[] | undefined }) {
  const [thongBao, setThongBao] = useState<TinGioDen[]>([]);
  useEffect(() => {
    if (!ds) return;
    // Sổ số đã báo ở localStorage là hệ ngoài; đối chiếu trong callback để không đặt state đồng bộ trong effect.
    const hen = window.setTimeout(() => {
      let daBao: Record<string, number> = {};
      try { daBao = JSON.parse(window.localStorage.getItem(KHOA_DA_BAO_GIO_DEN) ?? "{}") ?? {}; } catch { daBao = {}; }
      const { moi, sau } = canBaoGioDen(ds, daBao);
      try { window.localStorage.setItem(KHOA_DA_BAO_GIO_DEN, JSON.stringify(sau)); } catch { /* máy chặn lưu: vẫn báo lần này */ }
      if (moi.length > 0) setThongBao((cu) => [...cu.filter((t) => !moi.some((m) => m.arrival_notice_id === t.arrival_notice_id)), ...moi]);
    }, 0);
    return () => window.clearTimeout(hen);
  }, [ds]);
  if (thongBao.length === 0) return null;
  return <Alert role="status" aria-label="Chưa xác nhận giờ đến">
    <AlertDescription className="space-y-2">
      {thongBao.map((t) => <p key={t.arrival_notice_id}>
        {t.worker_name} chưa xác nhận giờ đến {gioO(t.arrive_at)} ngày {ngayHien(t.work_date)} — đã gửi {t.reminder_count} giờ trước.
      </p>)}
      <Button variant="outline" className="min-h-11" onClick={() => setThongBao([])}>Đã xem</Button>
    </AlertDescription>
  </Alert>;
}

type Gio = { gio: string; ve: string };
/** `gio`, `ve` null là chưa ai chạm ô ấy: khi ấy theo giờ điền sẵn, nên gửi lại không làm mất giờ về đã hẹn. */
type Nhap = { gio: string | null; ve: string | null; dau: string | null; loi: { o: "gio" | "ve"; chu: string } | null };
const TRONG: Nhap = { gio: null, ve: null, dau: null, loi: null };
const GIO_HOP_LE = /^([01]\d|2[0-3]):[0-5]\d$/;
const gioCuaTin = (t: TinGioDen | undefined): Gio => ({ gio: t ? gioO(t.arrive_at) : "", ve: t?.leave_at ? gioO(t.leave_at) : "" });

/** Ô giờ của nhiều người và luật gửi, dùng chung cho ngăn của hôm nay và các ô của ngày mai: một người một lời gọi có dấu riêng, chưa rõ
 * kết quả thì giữ dấu và thân để gửi lại đúng tin ấy. `san`: giờ điền sẵn của một người. */
function useGuiNhieuNguoi(ngay: string, san: (p: number) => Gio) {
  const [nhap, setNhap] = useState<Record<number, Nhap>>({});
  const [dangGui, setDangGui] = useState(false);
  const chot = useRef(false);
  const { gui, docLai } = useGuiGioDen();
  const cua = (p: number) => { const n = nhap[p] ?? TRONG, s = san(p); return { ...n, gio: n.gio ?? s.gio, ve: n.ve ?? s.ve }; };
  return {
    cua, dangGui, xoaHet: () => setNhap({}),
    coGio: (p: number) => GIO_HOP_LE.test(cua(p).gio),
    // Đổi thân thì bỏ dấu cũ: cùng dấu khác thân backend sẽ từ chối submission_code_conflict.
    sua: (p: number, doi: Partial<Gio>) => setNhap((d) => ({ ...d, [p]: { ...(d[p] ?? TRONG), ...doi, dau: null, loi: null } })),
    /** Trả các người đã gửi được và có ai còn lỗi không; `null` khi lượt trước chưa xong. */
    async guiCho(ds: Nguoi[]): Promise<{ daGui: number[]; conLoi: boolean } | null> {
      if (chot.current || ds.length === 0) return null;
      chot.current = true; setDangGui(true);
      const daGui: number[] = [], loi: Record<number, Nhap> = {};
      try {
        for (const { person_id: p } of ds) {
          const { gio, ve, dau } = cua(p);
          if (ve && ve <= gio) { loi[p] = { gio, ve, dau, loi: { o: "ve", chu: "Giờ về phải sau giờ đến." } }; continue; }
          const submission_code = dau ?? crypto.randomUUID();
          const r = await gui({ submission_code, worker_person_id: p, work_date: ngay, arrive_at: mocGioDen(ngay, gio), ...(ve ? { leave_at: mocGioDen(ngay, ve) } : {}) });
          if (r.ok) daGui.push(p);
          // Giữ đúng giờ đã gửi, để Gửi lại cùng dấu không đổi thân khi tin đang hiệu lực đổi.
          else loi[p] = { gio, ve, dau: r.failure.kind === "rejected" ? null : submission_code,
            loi: { o: r.failure.kind === "rejected" && r.failure.field === "leave_at" ? "ve" : "gio", chu: loiGioDen(r.failure) } };
        }
      } finally {
        await docLai();
        // Người đã gửi bỏ bản nháp để ô theo tin vừa đọc lại.
        setNhap((d) => ({ ...Object.fromEntries(Object.entries(d).filter(([p]) => !daGui.includes(Number(p)))), ...loi }));
        chot.current = false; setDangGui(false);
      }
      return { daGui, conLoi: Object.keys(loi).length > 0 };
    },
  };
}

/** Một người: tên (hay ô chọn), ô giờ đến, ô giờ về không bắt buộc, tin đã gửi, lỗi gắn đúng ô. */
function HangGio({ id, n, cua, tin, khoa, sua, children }: {
  id: string; n: Nguoi; cua: Gio & Pick<Nhap, "loi">; tin: TinGioDen | undefined; khoa: boolean; sua: (doi: Partial<Gio>) => void; children: ReactNode;
}) {
  return <li className="space-y-1 py-2">
    {children}
    <div className="grid grid-cols-2 gap-3">
      {(["gio", "ve"] as const).map((o) => <label key={o} className="space-y-1 text-sm"><span aria-hidden="true">{o === "gio" ? "Đến" : "Về"}</span>
        <Input type="time" className="min-h-11" value={cua[o]} disabled={khoa} aria-label={`Giờ ${o === "gio" ? "đến" : "về"} của ${n.display_name}`}
          aria-invalid={cua.loi?.o === o || undefined} aria-describedby={cua.loi?.o === o ? `${id}-loi` : undefined}
          onChange={(e) => sua({ [o]: e.target.value })} /></label>)}
    </div>
    {tin && <p className="text-sm text-muted-foreground">Đã gửi hẹn {gioHen(tin)} · {tin.confirmed_at ? "đã xác nhận" : "chưa xác nhận"}</p>}
    {cua.loi && <p role="alert" id={`${id}-loi`} className="text-sm text-destructive">{cua.loi.chu}</p>}
  </li>;
}
const LOI_DOC_TIN = "Chưa đọc được tin đã gửi ngày này. Vẫn gửi được, nhưng tin mới thay cả giờ về đã hẹn trước.";

/** Ngăn *Gửi giờ đến* của hôm nay: tick người, giờ đến, giờ về nếu hẹn. Ngày mai có ô ngay trong *Chuẩn bị ngày mai* (`GioDenNgayMai`). */
export function HopGuiGioDen({ ngayBan, nguoi, baoNghi, bao }: { ngayBan: string; nguoi: Nguoi[]; baoNghi: BaoNghi[]; bao: (s: string) => void }) {
  const [mo, setMo] = useState(false);
  const tin = useTinGioDen(mo ? ngayBan : undefined);
  const song = tinSong(tin.data?.arrival_notices ?? []);
  const [chonNguoi, setChonNguoi] = useState<ReadonlySet<number>>(new Set());
  const o = useGuiNhieuNguoi(ngayBan, (p) => gioCuaTin(song.get(p)));
  const id = useId();
  const doiChon = (p: number, co: boolean) => setChonNguoi((cu) => { const moi = new Set(cu); if (co) moi.add(p); else moi.delete(p); return moi; });
  const chon = nguoi.filter((n) => chonNguoi.has(n.person_id) && o.coGio(n.person_id));

  async function gui() {
    bao("");
    const r = await o.guiCho(chon);
    if (!r) return;
    for (const p of r.daGui) doiChon(p, false);
    if (r.daGui.length > 0) bao(`Đã gửi giờ đến ngày ${ngayHien(ngayBan)} cho ${r.daGui.length} người.`);
    if (!r.conLoi) setMo(false);
  }

  return <Dialog open={mo} onOpenChange={(m) => {
    if (o.dangGui) return;
    if (m) { o.xoaHet(); setChonNguoi(new Set()); }
    setMo(m);
  }}>
    <DialogTrigger asChild><Button variant="outline" className="min-h-11"><Send aria-hidden="true" />Gửi giờ đến hôm nay</Button></DialogTrigger>
    <DialogContent data-component="HopGuiGioDen" className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
      <DialogTitle>Gửi giờ đến hôm nay</DialogTitle>
      <DialogDescription>Mỗi người nhận một tin trong hộp tin và bấm Xác nhận. Giờ về để trống được. Gửi lại cho cùng người thì tin mới thay tin cũ.</DialogDescription>
      {tin.isPending && <p role="status" className="text-sm text-muted-foreground">Đang đọc tin đã gửi…</p>}
      {tin.isError && <p role="alert" className="text-sm">{LOI_DOC_TIN}</p>}
      <ul aria-label="Người nhận và giờ đến" className="divide-y">{nguoi.map((n) => {
        const p = n.person_id, nghi = baoNghi.some((b) => b.person_id === p && b.cancelled_at === null && b.leave_date === ngayBan);
        return <HangGio key={p} id={`${id}-${p}`} n={n} cua={o.cua(p)} tin={song.get(p)} khoa={o.dangGui} sua={(doi) => { o.sua(p, doi); doiChon(p, true); }}>
          <div className="flex min-h-11 flex-wrap items-center gap-3">
            <Checkbox id={`${id}-${p}`} checked={chonNguoi.has(p)} disabled={o.dangGui} onCheckedChange={(c) => doiChon(p, c === true)} />
            <label htmlFor={`${id}-${p}`} className="flex-1">{n.display_name}{nghi ? " · đã báo nghỉ" : ""}</label>
          </div>
        </HangGio>;
      })}</ul>
      {o.dangGui && <p role="status" className="text-sm text-muted-foreground">Đang gửi và đọc lại…</p>}
      <DialogFooter>
        <Button variant="outline" className="min-h-11" disabled={o.dangGui} onClick={() => setMo(false)}>Huỷ</Button>
        <Button className="min-h-11" disabled={o.dangGui || chon.length === 0} onClick={() => void gui()}>
          {chon.some((n) => o.cua(n.person_id).dau) ? "Gửi lại" : `Gửi cho ${chon.length} người`}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}

/** HNG-07 A4: giờ đến ngày mai, ô mở sẵn trong *Chuẩn bị ngày mai*. `nguoi` là người đi làm ngày mai, không có người báo nghỉ. Điền sẵn tin của ngày
 * mai, chưa có thì giờ hẹn hôm nay; xoá giờ đến của ai thì không gửi cho người ấy. Người có tin rồi mà không ai sửa giờ thì không gửi lần hai,
 * vì tin mới làm mất lời xác nhận cũ; *Gửi lại* chỉ tới người chưa xác nhận. */
export function GioDenNgayMai({ ngayBan, nguoi, tin, nay }: {
  ngayBan: string; nguoi: Nguoi[];
  /** Tin của ngày mai và của hôm nay; phần đọc rồi đưa xuống, vì ô dựng muộn hơn mà tự đọc thì mỗi lần mở trang đọc hai lượt. */
  tin: ReturnType<typeof useTinGioDen>; nay: ReturnType<typeof useTinGioDen>;
}) {
  const mai = congNgay(ngayBan, 1);
  const song = tinSong(tin.data?.arrival_notices ?? []), songNay = tinSong((nay.data?.arrival_notices ?? []).filter((t) => t.work_date === ngayBan));
  const o = useGuiNhieuNguoi(mai, (p) => gioCuaTin(song.get(p) ?? (tin.data ? songNay.get(p) : undefined)));
  const id = useId();
  const [bao, setBao] = useState("");
  const daDung = (p: number) => { const t = song.get(p), c = o.cua(p), cu = gioCuaTin(t); return !!t && !c.dau && c.gio === cu.gio && c.ve === cu.ve; };
  const coGio = nguoi.filter((n) => o.coGio(n.person_id)), moi = coGio.filter((n) => !daDung(n.person_id));
  const chuaXN = coGio.filter((n) => song.get(n.person_id)?.confirmed_at === null);
  const ds = moi.length > 0 ? moi : chuaXN;
  const chu = moi.length === 0 ? `Gửi lại cho ${chuaXN.length} người chưa xác nhận` : moi.some((n) => o.cua(n.person_id).dau) ? "Gửi lại" : `Gửi cho ${moi.length} người`;

  async function gui() {
    setBao("");
    const r = await o.guiCho(ds);
    if (r && r.daGui.length > 0) setBao(`Đã gửi giờ đến ngày ${ngayHien(mai)} cho ${r.daGui.length} người.`);
  }
  if (tin.isPending) return <p role="status" className="text-sm text-muted-foreground">Đang đọc tin đã gửi…</p>;
  return <div data-component="GioDenNgayMai" className="space-y-2">
    {tin.isError && <p role="alert" className="text-sm">{LOI_DOC_TIN}</p>}
    {nay.isError && !nay.data && <p role="alert" className="text-sm">Chưa đọc được giờ hẹn hôm nay để điền sẵn.</p>}
    <ul aria-label="Giờ đến ngày mai" className="divide-y">{nguoi.map((n) => <HangGio key={n.person_id} id={`${id}-${n.person_id}`} n={n} cua={o.cua(n.person_id)}
      tin={song.get(n.person_id)} khoa={o.dangGui} sua={(doi) => { setBao(""); o.sua(n.person_id, doi); }}><b className="font-medium">{n.display_name}</b></HangGio>)}</ul>
    <p className="text-sm text-muted-foreground">Chưa bấm gửi thì chưa ai nhận gì. Để trống giờ đến thì không gửi cho người ấy; giờ về để trống được.</p>
    {bao && <p role="status" className="text-sm">{bao}</p>}
    {coGio.length > 0 && ds.length === 0 ? <p className="text-sm">Mọi người đã xác nhận.</p>
      : <Button type="button" variant={moi.length > 0 ? "default" : "outline"} className="min-h-11" disabled={o.dangGui || ds.length === 0} onClick={() => void gui()}>
        {o.dangGui ? "Đang gửi…" : ds.length === 0 ? "Gửi giờ đến" : chu}</Button>}
  </div>;
}
