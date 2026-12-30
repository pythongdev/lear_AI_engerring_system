"use client";

// Bài học của chính người đang đăng nhập (DTN-05, ADR-189 điểm 5; U-172). Cửa đọc chỉ trả bài trong lộ trình và lời ghi của từng bài;
// không có đánh giá theo kỳ, ghi chú riêng hay tên người khác.
import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight, Eye } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { usePhien } from "@/lib/auth/session";
import { AnhPhan, BiaBai, CAC_PHAN, NoiDungBai, VideoBai, tenPhan } from "./bai-dao-tao";
import { ChuyenDangXem, type DangXem } from "./chuyen-dang-xem";
import { KhoiTrangThaiDoc } from "./khoi-trang-thai-doc";
import { NganDay } from "./ngan-day";
import { NhanTrangThai, TEN_TRANG_THAI, VongTienDo, type TrangThaiBai } from "./tien-do-hoc";

type LoTrinh = components["schemas"]["MyTrainingPath"];
type BaiCuaToi = components["schemas"]["MyTrainingLesson"];
type Khung = "/quay" | "/tram";
const KHOA = "training-progress";

function useBaiHocCuaToi(personId: number | undefined) {
  const api = useApi();
  return useQuery<LoTrinh, ApiFailure>({ queryKey: [KHOA, "current", personId], enabled: personId !== undefined, queryFn: async () => {
    const r = await call(api.GET("/training-progress/current"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
/** Bấm *đã xem*. Kết quả nào cũng đọc lại; không tự gửi lại. */
function useDaXem() {
  const api = useApi(), qc = useQueryClient();
  return useMutation({ retry: false, mutationFn: (training_lesson_id: number) => call(api.POST("/training-lessons/{training_lesson_id}/view", { params: { path: { training_lesson_id } } })),
    onSettled: () => qc.invalidateQueries({ queryKey: [KHOA] }) });
}
const loiDaXem = (f: ApiFailure) => f.kind !== "rejected" ? "Chưa rõ đã báo hay chưa. Xem lại trạng thái của bài; còn ghi Chưa học thì bấm lại."
  : f.code === "training_lesson_not_found" ? "Bài này không còn trong phần học của bạn."
  : f.code === "unauthenticated" ? "Phiên đăng nhập đã hết. Hãy đăng nhập lại." : `Chưa báo được. Mã: ${f.code}`;

const NOI: Record<TrangThaiBai, string> = { passed: "Bạn đã làm được bài này.", needs_coaching: "Bạn sẽ được kèm lại bài này.",
  viewed: "Đã báo chủ quán. Lúc vắng khách bạn sẽ được làm thử.", not_started: "" };
const ngay = (iso: string) => new Date(iso).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric" });
/** Bài nên mở tiếp: chưa học trước, rồi bài cần kèm, rồi bài chờ kèm; cùng nhóm thì bài có video trước. */
export function hocTiep(ds: BaiCuaToi[]) {
  for (const t of ["not_started", "needs_coaching", "viewed"] as const) {
    const nhom = ds.filter((b) => b.status === t);
    if (nhom.length) return nhom.find((b) => b.youtube_code) ?? nhom[0];
  }
}

/** Lối vào ở trang Cá nhân. */
export function LoiVaoBaiHoc({ khung, personId }: { khung: Khung; personId: number }) {
  const q = useBaiHocCuaToi(personId);
  const tiep = q.data && hocTiep(q.data.lessons);
  return <section aria-label="Bài học của tôi" className="space-y-3 rounded border p-4">
    <h2 className="text-xl font-semibold">Bài học của tôi</h2>
    {q.data ? <p>{q.data.lesson_count === 0 ? "Chưa có bài học nào cho bạn." : `Làm được ${q.data.passed_count} trên ${q.data.lesson_count} bài.${tiep ? ` Học tiếp: ${tiep.name}.` : ""}`}</p>
      : q.isError ? <p role="alert">Chưa đọc được bài học.</p> : <p role="status">Đang đọc bài học…</p>}
    <Button asChild className="min-h-11"><Link href={`${khung}/ca-nhan/bai-hoc`}>Mở bài học của tôi</Link></Button>
  </section>;
}

type Tin = { chu: string; loi: boolean } | null;
const loiNhan = (tin: Tin) => tin && <p role={tin.loi ? "alert" : "status"} className={cn("col-span-2", tin.loi && "text-destructive")}>{tin.chu}</p>;

// Lời báo do trang giữ: bài vừa bị ẩn thì ngăn đóng theo, mà người bấm vẫn phải đọc được vì sao.
function NganBaiCuaToi({ bai, dong, tin, bao }: { bai: BaiCuaToi; dong: () => void; tin: Tin; bao: (t: Tin) => void }) {
  const xem = useDaXem();
  const chot = useRef(false); // hai lần chạm liền chỉ gửi một lệnh; isPending đổi muộn hơn cú chạm thứ hai
  const bam = async () => {
    if (chot.current) return;
    chot.current = true; bao(null);
    const r = await xem.mutateAsync(bai.training_lesson_id);
    chot.current = false;
    bao(r.ok ? { chu: "Đã báo chủ quán.", loi: false } : { chu: loiDaXem(r.failure), loi: true });
  };
  const ghi = bai.last_record;
  return <NganDay open onOpenChange={(m) => { if (!m) dong(); }} tieuDe={bai.name} moTa={tenPhan(bai.section)} className="sm:max-w-xl"
    chan={(tin || bai.status === "not_started") && <>{loiNhan(tin)}
      {bai.status === "not_started" && <Button className="col-span-2 min-h-12 bg-brand text-base text-brand-foreground hover:bg-brand/90" disabled={xem.isPending} onClick={() => void bam()}><Eye aria-hidden="true" />{xem.isPending ? "Đang báo…" : "Tôi đã xem, nhờ kèm"}</Button>}</>}>
    {bai.status !== "not_started" && <section aria-label="Bạn học tới đâu" className="space-y-2 rounded-xl bg-muted p-3 text-base"><NhanTrangThai t={bai.status} className={bai.status === "viewed" ? "bg-background" : undefined} /><p>{NOI[bai.status]}</p>
      {ghi && <p className="wrap-anywhere">{ghi.remark ? <>Lời ghi ngày {ngay(ghi.created_at)}: {ghi.remark}</> : <>Ghi ngày {ngay(ghi.created_at)}.</>}</p>}</section>}
    <VideoBai key={bai.youtube_code} bai={bai} />
    <NoiDungBai bai={bai} />
  </NganDay>;
}

function DanhSachBai({ ds, dang, mo }: { ds: BaiCuaToi[]; dang: DangXem; mo: (id: number) => void }) {
  if (dang === "the") return <ul className="grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3">{ds.map((b) => <li key={b.training_lesson_id}>
    <button type="button" className="flex size-full flex-col gap-2 text-left" onClick={() => mo(b.training_lesson_id)}><BiaBai bai={b} className="w-full" />
      <b className="text-base font-semibold wrap-anywhere">{b.name}</b><NhanTrangThai t={b.status} /></button></li>)}</ul>;
  return <ul className="divide-y rounded-xl border bg-card">{ds.map((b) => <li key={b.training_lesson_id}>
    <button type="button" className={cn("flex w-full items-center gap-3 px-3 text-left", dang === "gon" ? "min-h-11 py-1" : "min-h-16 py-2")} onClick={() => mo(b.training_lesson_id)}>
      {dang === "danh-sach" && <BiaBai bai={b} className="w-20 rounded-lg [&>span]:size-6 [&_svg]:size-3" />}
      <span className="min-w-0 flex-1 space-y-1"><b className="block text-base font-semibold wrap-anywhere">{b.name}</b>{dang === "danh-sach" && <NhanTrangThai t={b.status} />}</span>
      {dang === "gon" && <span className="shrink-0 text-sm text-muted-foreground">{TEN_TRANG_THAI[b.status]}</span>}
      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" /></button></li>)}</ul>;
}

export function TrangBaiHocCuaToi({ khung }: { khung: Khung }) {
  const phien = usePhien();
  const s = phien.data?.ok ? phien.data.data : null;
  const q = useBaiHocCuaToi(s?.person_id);
  const [dang, setDang] = useState<DangXem>("the");
  const [mo, datMo] = useState<number | null>(null);
  const [tin, bao] = useState<Tin>(null);
  const setMo = (id: number | null) => { bao(null); datMo(id); };
  // Layout KhungTheoVai xử lý phiên lỗi, hết hạn và chuyển khung.
  if (!s) return null;
  const d = q.data, tiep = d && hocTiep(d.lessons), bai = d?.lessons.find((b) => b.training_lesson_id === mo);
  const viTri = d?.sections.find((p) => p.section !== "chung")?.section;
  return <div className="mx-auto max-w-3xl space-y-6">
    <Link href={`${khung}/ca-nhan`} className="inline-flex min-h-11 items-center underline">Về Cá nhân</Link>
    <header className="relative flex min-h-40 flex-col justify-end overflow-hidden rounded-2xl p-3 text-overlay-foreground">
      <AnhPhan phan={viTri ?? "chung"} /><span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-overlay from-50% to-transparent" />
      <div className="relative flex items-end justify-between gap-3"><div className="min-w-0"><h1 className="text-2xl font-semibold">Bài học của tôi</h1>
        <p className="text-base wrap-anywhere">{s.display_name}{d && d.lesson_count > 0 && `, làm được ${d.passed_count} trên ${d.lesson_count} bài`}</p></div>
        {d && <VongTienDo ten={s.display_name} lam={d.passed_count} kem={d.lessons.filter((b) => b.status === "needs_coaching").length} tong={d.lesson_count} className="size-16" />}</div>
    </header>
    <KhoiTrangThaiDoc dangTaiLanDau={q.isPending} chuTai={q.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc bài học…"} dangCapNhat={q.isFetching && !q.isPending} chuCapNhat="Đang đọc lại bài học…"
      loi={q.isError ? <p>Chưa đọc được bài học.{d && " Đang hiện bản đọc trước."}</p> : null} docLai={() => void q.refetch()} chuDocLai="Đọc lại bài học" dangDocLai={q.isFetching} />
    {!bai && loiNhan(tin)}
    {d && !viTri && <p className="rounded-xl bg-muted p-3">Bạn chưa được chọn vị trí nên chưa có bài riêng. Nhờ chủ quán chọn vị trí cho bạn ở hồ sơ.</p>}
    {d && (d.lessons.length === 0 ? <p>Chưa có bài học nào cho bạn. Hỏi chủ quán để được thêm bài.</p> : <>
      {tiep && <section aria-labelledby="hoc-tiep" className="space-y-2"><h2 id="hoc-tiep" className="text-xl font-semibold">Học tiếp</h2>
        <button type="button" className="flex w-full flex-col gap-3 rounded-2xl border bg-card p-3 text-left sm:flex-row sm:items-center" onClick={() => setMo(tiep.training_lesson_id)}><BiaBai bai={tiep} className="w-full sm:w-64" />
          <span className="min-w-0 space-y-1"><b className="block text-xl font-semibold wrap-anywhere">{tiep.name}</b><NhanTrangThai t={tiep.status} /></span></button></section>}
      <ChuyenDangXem nhan="Dạng hiển thị bài học" dangChon={dang} chon={setDang} />
      {CAC_PHAN.filter((p) => d.lessons.some((b) => b.section === p.ma)).map((p) => {
        const ds = d.lessons.filter((b) => b.section === p.ma);
        return <section key={p.ma} aria-label={p.ten} className="space-y-2"><h2 className="flex items-baseline justify-between gap-2 text-xl font-semibold">{p.ten}
          <span className="shrink-0 text-sm font-normal text-muted-foreground">{d.sections.some((x) => x.section === p.ma && x.added) && "Học thêm, "}{ds.filter((b) => b.status === "passed").length} trên {ds.length}</span></h2>
          <DanhSachBai ds={ds} dang={dang} mo={setMo} /></section>;
      })}
    </>)}
    {bai && <NganBaiCuaToi key={bai.training_lesson_id} bai={bai} dong={() => setMo(null)} tin={tin} bao={bao} />}
  </div>;
}
