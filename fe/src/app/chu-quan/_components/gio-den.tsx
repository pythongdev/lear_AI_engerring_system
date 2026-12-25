"use client";
// QLN-11 (work/backlog_done/backlog-quan-ly-ngay.md): giờ đến phía chủ quán — ngăn *Gửi giờ đến* (`HopGuiGioDen`), trạng thái trên
// `TheNguoi` kèm *Nhắc lại*, và thông báo mỗi giờ khi `reminder_count` tăng (ADR-160 điểm 4). Mỗi người một lời gọi có dấu
// riêng; chưa rõ kết quả thì giữ dấu và thân để *Gửi lại* đúng tin ấy. Ghi xong chỉ làm mất hiệu lực rồi đọc lại.

import { useEffect, useId, useRef, useState } from "react";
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

/** `ve` null là chưa ai chạm ô giờ về: khi ấy theo giờ về của tin đang hiệu lực, để gửi lại không làm mất nó. */
type Dong = { chon: boolean; gio: string; ve: string | null; dau: string | null; loi: { o: "gio" | "ve"; chu: string } | null };
const GIO_HOP_LE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Ngăn *Gửi giờ đến*: chọn ngày (hôm nay · mai), tick người, giờ đến và giờ về nếu hẹn; một người một lời gọi. */
export function HopGuiGioDen({ ngayBan, nguoi, baoNghi, bao, bieuTuong = false }: {
  ngayBan: string; nguoi: Nguoi[]; baoNghi: BaoNghi[]; bao: (s: string) => void;
  /** QLN-17: nút ở đầu trang chỉ có biểu tượng (bản thiết kế), kèm nhãn đọc được. */
  bieuTuong?: boolean;
}) {
  const [mo, setMo] = useState(false);
  const mai = congNgay(ngayBan, 1);
  const [ngay, setNgay] = useState(mai);
  const tin = useTinGioDen(mo ? ngay : undefined);
  const song = tinSong(tin.data?.arrival_notices ?? []);
  const [dong, setDong] = useState<Record<number, Dong>>({});
  const [dangGui, setDangGui] = useState(false);
  const chot = useRef(false);
  const id = useId();
  const { gui, docLai } = useGuiGioDen();

  const cua = (p: number): Dong => dong[p] ?? { chon: false, gio: song.get(p) ? gioO(song.get(p)!.arrive_at) : "", ve: null, dau: null, loi: null };
  const veCua = (p: number) => cua(p).ve ?? (song.get(p)?.leave_at ? gioO(song.get(p)!.leave_at!) : "");
  // Đổi thân thì bỏ dấu cũ: cùng dấu khác thân backend sẽ từ chối submission_code_conflict.
  const sua = (p: number, doi: Partial<Dong>) => setDong((d) => ({ ...d, [p]: { ...cua(p), ...doi, dau: null, loi: null } }));
  const chon = nguoi.filter((n) => cua(n.person_id).chon && GIO_HOP_LE.test(cua(n.person_id).gio));
  const coChuaRo = chon.some((n) => cua(n.person_id).dau !== null);

  async function guiTatCa() {
    if (chot.current || chon.length === 0) return;
    chot.current = true; setDangGui(true); bao("");
    let daGui = 0;
    const sau: Record<number, Dong> = { ...dong };
    try {
      for (const n of chon) {
        const d = cua(n.person_id), ve = veCua(n.person_id);
        if (ve && ve <= d.gio) { sau[n.person_id] = { ...d, loi: { o: "ve", chu: "Giờ về phải sau giờ đến." } }; continue; }
        const submission_code = d.dau ?? crypto.randomUUID();
        const r = await gui({ submission_code, worker_person_id: n.person_id, work_date: ngay, arrive_at: mocGioDen(ngay, d.gio),
          ...(ve ? { leave_at: mocGioDen(ngay, ve) } : {}) });
        if (r.ok) { daGui++; sau[n.person_id] = { ...d, chon: false, dau: null, loi: null }; }
        // Giữ đúng giờ về đã gửi, để Gửi lại cùng dấu không đổi thân khi tin đang hiệu lực đổi.
        else sau[n.person_id] = { ...d, ve, dau: r.failure.kind === "rejected" ? null : submission_code,
          loi: { o: r.failure.kind === "rejected" && r.failure.field === "leave_at" ? "ve" : "gio", chu: loiGioDen(r.failure) } };
      }
    } finally {
      setDong(sau);
      await docLai();
      chot.current = false; setDangGui(false);
    }
    const conLoi = Object.values(sau).some((d) => d.loi);
    if (daGui > 0) bao(`Đã gửi giờ đến ngày ${ngayHien(ngay)} cho ${daGui} người.`);
    if (!conLoi) setMo(false);
  }

  return <Dialog open={mo} onOpenChange={(m) => {
    if (dangGui) return;
    if (m) { setNgay(mai); setDong({}); }
    setMo(m);
  }}>
    <DialogTrigger asChild>{bieuTuong
      ? <Button variant="outline" className="size-11" aria-label="Gửi giờ đến cho người làm"><Send aria-hidden="true" /></Button>
      : <Button variant="outline" className="min-h-11"><Send aria-hidden="true" />Gửi giờ đến</Button>}</DialogTrigger>
    <DialogContent data-component="HopGuiGioDen" className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
      <DialogTitle>Gửi giờ đến</DialogTitle>
      <DialogDescription>Mỗi người nhận một tin trong hộp tin và bấm Xác nhận. Giờ về để trống được. Gửi lại cho cùng người cùng ngày thì tin mới thay tin cũ.</DialogDescription>
      <label className="block space-y-1" htmlFor={`${id}-ngay`}><span>Cho ngày</span>
        <select id={`${id}-ngay`} className="block min-h-11 w-full rounded border bg-background px-3" value={ngay} disabled={dangGui}
          onChange={(e) => { setNgay(e.target.value); setDong({}); }}>
          <option value={ngayBan}>Hôm nay · {ngayHien(ngayBan)}</option>
          <option value={mai}>Mai · {ngayHien(mai)}</option>
        </select>
      </label>
      {tin.isPending && <p role="status" className="text-sm text-muted-foreground">Đang đọc tin đã gửi…</p>}
      {tin.isError && <p role="alert" className="text-sm">Chưa đọc được tin đã gửi ngày này. Vẫn gửi được, nhưng tin mới thay cả giờ về đã hẹn trước.</p>}
      <ul aria-label="Người nhận và giờ đến" className="divide-y">{nguoi.map((n) => {
        const d = cua(n.person_id);
        const t = song.get(n.person_id);
        const nghi = baoNghi.some((b) => b.person_id === n.person_id && b.cancelled_at === null && b.leave_date === ngay);
        return <li key={n.person_id} className="space-y-1 py-2">
          <div className="flex min-h-11 flex-wrap items-center gap-3">
            <Checkbox id={`${id}-${n.person_id}`} checked={d.chon} disabled={dangGui}
              onCheckedChange={(c) => sua(n.person_id, { chon: c === true })} />
            <label htmlFor={`${id}-${n.person_id}`} className="flex-1">{n.display_name}{nghi ? " · đã báo nghỉ" : ""}</label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(["gio", "ve"] as const).map((o) => <label key={o} className="space-y-1 text-sm"><span aria-hidden="true">{o === "gio" ? "Đến" : "Về"}</span>
              <Input type="time" className="min-h-11" value={o === "gio" ? d.gio : veCua(n.person_id)} disabled={dangGui}
                aria-label={`Giờ ${o === "gio" ? "đến" : "về"} của ${n.display_name}`}
                aria-invalid={d.loi?.o === o || undefined} aria-describedby={d.loi?.o === o ? `${id}-${n.person_id}-loi` : undefined}
                onChange={(e) => sua(n.person_id, { [o]: e.target.value, chon: true })} /></label>)}
          </div>
          {t && <p className="text-sm text-muted-foreground">Đã gửi hẹn {gioHen(t)} · {t.confirmed_at ? "đã xác nhận" : "chưa xác nhận"}</p>}
          {d.loi && <p role="alert" id={`${id}-${n.person_id}-loi`} className="text-sm text-destructive">{d.loi.chu}</p>}
        </li>;
      })}</ul>
      {dangGui && <p role="status" className="text-sm text-muted-foreground">Đang gửi và đọc lại…</p>}
      <DialogFooter>
        <Button variant="outline" className="min-h-11" disabled={dangGui} onClick={() => setMo(false)}>Huỷ</Button>
        <Button className="min-h-11" disabled={dangGui || chon.length === 0} onClick={() => void guiTatCa()}>
          {coChuaRo ? "Gửi lại" : `Gửi cho ${chon.length} người`}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}
