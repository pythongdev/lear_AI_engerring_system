"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AnhPhan, BiaBai, type PhanHoc } from "@/components/shared/bai-dao-tao";
import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";
import { NganDay } from "@/components/shared/ngan-day";
import { VongTienDo } from "@/components/shared/tien-do-hoc";
import { useKhoBai, type Bai } from "./du-lieu-kho-bai";
import { tenVai, useCongNhanVien } from "./du-lieu-nhan-vien";
import { canKem, chuCanKem, nenQuay, soKem, useTienDo, viSao, type NguoiHoc } from "./du-lieu-tien-do";
import { ngayVietNam } from "./nhan-vien-hien-thi";
import { TEN_TRAM, useTramNhanVien } from "./nhan-vien-tram";

const luc = (ms: number) => new Date(ms).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
const hoSo = (id: number) => `/chu-quan/nhan-vien?nguoi=${id}`;
const vaiCua = (p: NguoiHoc) => tenVai(p.role) ?? "Chưa chọn vị trí";
const tomTat = (p: NguoiHoc) => `${p.passed_count} trên ${p.lesson_count} bài làm được`;
export const Vong = ({ p, className }: { p: NguoiHoc; className?: string }) => <VongTienDo ten={p.display_name} lam={p.passed_count} kem={soKem(p)} tong={p.lesson_count} className={className} />;
const timBai = (kho: Bai[], id: number | null) => kho.find((b) => b.training_lesson_id === id);
const PHAN_VAI: Record<string, PhanHoc> = { quay: "quay", trang_banh: "trang_banh", gap_banh: "gap_banh", canh_don_ban: "canh" };

const dongNut = "flex min-h-20 w-full items-center gap-3 rounded-2xl border bg-card p-3 text-left text-card-foreground";
const Mui = () => <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />;

/** Hôm nay nên làm: người có đi làm mà đang chờ kèm, và một bài nên quay video. Chỉ khung chủ quán, vì ô công là sổ của chủ quán. */
export function HomNayNenLam({ moKem, moBai }: { moKem: (nguoi: number) => void; moBai: (id: number) => void }) {
  const homNay = ngayVietNam(new Date());
  const tienDo = useTienDo(), kho = useKhoBai(), cong = useCongNhanVien(homNay, homNay);
  if (!tienDo.data || !kho.data) return null;
  const coMat = new Set(cong.data?.attendance_days.filter((o) => o.cancelled_at === null).map((o) => o.worker_person_id));
  const ds = tienDo.data.people.filter((p) => coMat.has(p.person_id) && canKem(p).length > 0);
  const quay = nenQuay(kho.data.training_lessons, tienDo.data.people);
  const chuaBiet = cong.isError && !cong.data && tienDo.data.people.some((p) => canKem(p).length > 0);
  if (!ds.length && !quay && !chuaBiet) return null;
  return <section aria-labelledby="hom-nay-nen-lam" className="space-y-2 px-3 sm:px-0">
    <h2 id="hom-nay-nen-lam" className="text-xl font-semibold">Hôm nay nên làm</h2>
    {chuaBiet && <p role="alert">Chưa đọc được ô công hôm nay nên chưa biết ai đang có mặt để kèm.</p>}
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {ds.map((p) => <li key={p.person_id}><button type="button" className={dongNut} onClick={() => moKem(p.person_id)}><Vong p={p} />
        <span className="min-w-0 flex-1"><b className="block text-base font-semibold wrap-anywhere">Kèm {p.display_name}</b><span className="text-sm text-muted-foreground">{chuCanKem(p)}</span></span><Mui /></button></li>)}
      {quay && <li><button type="button" className={dongNut} onClick={() => moBai(quay.bai.training_lesson_id)}><BiaBai bai={quay.bai} className="w-24" />
        <span className="min-w-0 flex-1"><span className="block text-sm text-muted-foreground">Quay video, {quay.so} người đang cần</span><b className="text-base font-semibold wrap-anywhere">{quay.bai.name}</b></span><Mui /></button></li>}
    </ul>
  </section>;
}

/** Các bài đang chờ kèm của một người. */
export function NganKem({ nguoi, kho, chiDoc, dong, moBai, ghi, tin, focusThay }: {
  nguoi: NguoiHoc; kho: Bai[]; chiDoc: boolean; dong: () => void; moBai: (id: number) => void; ghi: (bai: number) => void; tin: string; focusThay?: () => HTMLElement | null;
}) {
  const ds = canKem(nguoi).flatMap((b) => { const bai = timBai(kho, b.training_lesson_id); return bai ? [{ b, bai }] : []; });
  return <NganDay open onOpenChange={(m) => { if (!m) dong(); }} tieuDe={`Kèm ${nguoi.display_name}`} moTa={`${vaiCua(nguoi)}, ${tomTat(nguoi)}`} focusThay={focusThay}>
    {tin && <p role="status">{tin}</p>}
    {ds.length === 0 ? <p>Không còn bài nào chờ kèm.</p> : <ul className="divide-y">{ds.map(({ b, bai }) => <li key={bai.training_lesson_id} className="space-y-2 py-3">
      <button type="button" className="flex min-h-14 w-full items-center gap-3 text-left" onClick={() => moBai(bai.training_lesson_id)}><BiaBai bai={bai} className="w-24" />
        <span className="min-w-0 flex-1"><b className="block text-base font-semibold wrap-anywhere">{bai.name}</b><span className="text-sm text-muted-foreground wrap-anywhere">{viSao(b)}</span></span></button>
      <Button variant="outline" className="min-h-11 w-full" aria-label={`Ghi nhận bài ${bai.name}`} onClick={() => ghi(bai.training_lesson_id)}>Ghi nhận</Button></li>)}</ul>}
    {!chiDoc && <Button asChild variant="outline" className="min-h-11 w-full"><Link href={hoSo(nguoi.person_id)}>Mở hồ sơ {nguoi.display_name}</Link></Button>}
  </NganDay>;
}

/** Năm trạm, mỗi trạm ai tự làm được. Dấu này chủ quán tick ở hồ sơ, không suy từ bài học. */
function AiThayDuocAi() {
  const q = useTramNhanVien();
  return <section aria-labelledby="ai-thay-duoc-ai" className="space-y-2 px-3 sm:px-0">
    <h2 id="ai-thay-duoc-ai" className="text-xl font-semibold">Ai thay được ai</h2>
    <KhoiTrangThaiDoc dangTaiLanDau={q.isPending} chuTai="Đang đọc việc từng người làm được…" docLai={() => void q.refetch()} chuDocLai="Đọc lại" dangDocLai={q.isFetching}
      loi={q.isError ? <p>Chưa đọc được ai làm được việc gì.{q.data && ` Đang hiện bản đọc trước, lúc ${luc(q.dataUpdatedAt)}.`}</p> : null} />
    {q.data && <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">{q.data.station_codes.map((ma) => {
      const ai = q.data.staff.filter((x) => x.station_codes.includes(ma));
      return <li key={ma} className="overflow-hidden rounded-2xl border bg-card"><span className="relative block aspect-video bg-muted"><AnhPhan phan={ma} /></span>
        <div className="space-y-1 p-3"><b className="block text-base font-semibold">{TEN_TRAM[ma]}</b>
          {ai.length < 2 && <Badge variant="outline" className="border-transparent bg-brand-soft text-sm text-brand-soft-foreground">Thiếu người thay</Badge>}
          <p className="text-sm text-muted-foreground wrap-anywhere">{ai.length ? ai.map((x) => x.display_name).join(", ") : "Chưa ai được tick"}</p></div></li>;
    })}</ul>}
  </section>;
}

export function MucNguoiHoc({ chiDoc, moBai, moKem }: { chiDoc: boolean; moBai: (id: number) => void; moKem: (nguoi: number) => void }) {
  const q = useTienDo(), kho = useKhoBai().data?.training_lessons ?? [];
  const [dang, setDang] = useState<DangXem>("the");
  // Quầy không vào được hồ sơ: chạm một người thì mở các bài chờ kèm của người ấy.
  const vao = (p: NguoiHoc, lop: string, con: ReactNode, nhan: string) => chiDoc
    ? <button type="button" className={cn("text-left", lop)} aria-label={nhan} onClick={() => moKem(p.person_id)}>{con}</button> : <Link href={hoSo(p.person_id)} className={lop} aria-label={nhan}>{con}</Link>;
  const nhan = (p: NguoiHoc) => chiDoc ? `Bài chờ kèm của ${p.display_name}` : `Mở hồ sơ ${p.display_name}`;
  return <div className="space-y-6">
    {!chiDoc && <AiThayDuocAi />}
    <section aria-labelledby="tung-nguoi" className="space-y-3">
      <div className="flex flex-col gap-2 px-3 sm:flex-row sm:items-center sm:justify-between sm:px-0"><h2 id="tung-nguoi" className="text-xl font-semibold">Từng người</h2>
        <ChuyenDangXem nhan="Dạng hiển thị người học" dangChon={dang} chon={setDang} className="sm:w-80" /></div>
      <KhoiTrangThaiDoc className="px-3 sm:px-0" dangTaiLanDau={q.isPending} chuTai={q.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc người học…"}
        dangCapNhat={q.isFetching && !q.isPending} chuCapNhat="Đang đọc lại người học…" docLai={() => void q.refetch()} chuDocLai="Đọc lại người học" dangDocLai={q.isFetching}
        loi={q.isError ? <p>Chưa đọc được người học.{q.data && ` Đang hiện bản đọc trước, lúc ${luc(q.dataUpdatedAt)}.`}</p> : null} />
      {q.data && (q.data.people.length === 0 ? <p className="px-3 sm:px-0">Quán chưa có người làm nào.</p>
        : dang === "the" ? <ul aria-label="Người học" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{q.data.people.map((p) => {
          const tiep = timBai(kho, p.next_training_lesson_id), can = chuCanKem(p);
          return <li key={p.person_id} className="flex flex-col overflow-hidden border-y bg-card text-card-foreground sm:rounded-2xl sm:border-x">
            <span className="relative block h-20 bg-muted">{<AnhPhan phan={p.role ? PHAN_VAI[p.role] : "chung"} />}</span>
            <div className="flex flex-1 flex-col gap-3 p-3 pt-0"><Vong p={p} className="relative -mt-8 size-16" />
              <div><h3 className="text-xl font-semibold wrap-anywhere">{p.display_name}</h3><p className="text-sm text-muted-foreground">{vaiCua(p)}</p><p className="text-sm text-muted-foreground">{tomTat(p)}{can && `, ${can}`}</p></div>
              {tiep && <button type="button" className="mt-auto flex min-h-14 w-full items-center gap-3 rounded-xl bg-muted p-2 text-left" onClick={() => moBai(tiep.training_lesson_id)}><BiaBai bai={tiep} className="w-24" />
                <span className="min-w-0 flex-1"><span className="block text-sm text-muted-foreground">Dạy tiếp</span><b className="text-base font-semibold wrap-anywhere">{tiep.name}</b></span></button>}
              {vao(p, "grid min-h-11 w-full place-items-center rounded-md border text-sm font-medium", chiDoc ? "Bài chờ kèm" : "Mở hồ sơ", nhan(p))}
            </div></li>;
        })}</ul> : <ul aria-label="Người học" className="divide-y border-y bg-card sm:rounded-xl sm:border-x">{q.data.people.map((p) => <li key={p.person_id}>
          {vao(p, cn("flex w-full items-center gap-3 px-3", dang === "gon" ? "min-h-11 py-1" : "min-h-16 py-2"), <>
            {dang === "danh-sach" && <Vong p={p} />}
            <span className="min-w-0 flex-1"><b className="block text-base font-semibold wrap-anywhere">{p.display_name}</b>{dang === "danh-sach" && <span className="block text-sm text-muted-foreground">{vaiCua(p)}<br />{tomTat(p)}{chuCanKem(p) && <><br />{chuCanKem(p)}</>}</span>}</span>
            {dang === "gon" && <span className="shrink-0 text-sm text-muted-foreground">{p.passed_count} trên {p.lesson_count}</span>}<Mui /></>, nhan(p))}</li>)}</ul>)}
    </section>
  </div>;
}
