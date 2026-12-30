"use client";

import { useState } from "react";
import { ChevronRight, LayoutGrid, Plus, Video } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";
import { NganDay } from "@/components/shared/ngan-day";
import { AnhPhan, BiaBai, CAC_PHAN, NoiDungBai, VideoBai, tenPhan, type PhanHoc } from "@/components/shared/bai-dao-tao";
import { NhanTrangThai } from "@/components/shared/tien-do-hoc";
import { useKhoBai, type Bai } from "./du-lieu-kho-bai";
import { chuLamDuoc, nguoiHocBai, useTienDo } from "./du-lieu-tien-do";
import { Vong } from "./nguoi-hoc";
import { NganAnBai, NganSuaBai, NganThemBai, NganVideo } from "./kho-bai-form";

const luc = (ms: number) => new Date(ms).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
type Mo = "xem" | "sua" | "video" | "go";

/** Đầu trang: ảnh, số bài, nút Thêm bài của chủ quán. */
export function DauTrangDaoTao({ chiDoc, them }: { chiDoc: boolean; them: () => void }) {
  const q = useKhoBai();
  const ds = q.data?.training_lessons;
  return <header className="relative flex min-h-48 flex-col justify-end overflow-hidden p-3 text-overlay-foreground sm:rounded-2xl sm:p-6">
    {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã nén sẵn */}
    <img src="/images/dao-tao/bia.webp" alt="" className="absolute inset-0 size-full object-cover" />
    <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-overlay from-50% to-transparent" />
    <div className="relative flex items-end justify-between gap-3">
      <div className="min-w-0"><h1 className="text-3xl font-semibold">Đào tạo</h1>
        <p className="text-base">{ds ? `${ds.length} bài, ${ds.filter((b) => b.youtube_code).length} bài có video` : "Bài học theo vị trí"}</p></div>
      {!chiDoc && <Button className="min-h-11 shrink-0 bg-brand text-brand-foreground hover:bg-brand/90" onClick={them}><Plus aria-hidden="true" />Thêm bài</Button>}
    </div>
  </header>;
}

function DanhSach({ ds, dang, mo }: { ds: Bai[]; dang: DangXem; mo: (id: number) => void }) {
  const hoc = useTienDo().data?.people;
  const video = (b: Bai) => b.youtube_code ? "Có video" : "Chưa có video";
  // Chưa đọc được tiến độ thì chỉ nói về video, không đoán số người.
  const phu = (b: Bai) => <span className="block text-sm text-muted-foreground">{video(b)}{hoc && <><br />{chuLamDuoc(hoc, b.training_lesson_id)}</>}</span>;
  if (dang === "the") return <ul className="grid grid-cols-2 gap-x-2 gap-y-4 px-3 pt-2 sm:grid-cols-3 sm:px-0 lg:grid-cols-5">{ds.map((b) => <li key={b.training_lesson_id}>
    <button type="button" className="flex size-full flex-col gap-2 text-left" onClick={() => mo(b.training_lesson_id)}>
      <BiaBai bai={b} className="w-full" /><span><b className="block text-base font-semibold wrap-anywhere">{b.name}</b>{phu(b)}</span></button></li>)}</ul>;
  return <ul className="divide-y border-y bg-card sm:rounded-xl sm:border-x">{ds.map((b) => <li key={b.training_lesson_id}>
    <button type="button" className={cn("flex w-full items-center gap-3 px-3 text-left", dang === "gon" ? "min-h-11 py-1" : "min-h-16 py-2")} onClick={() => mo(b.training_lesson_id)}>
      {dang === "danh-sach" && <BiaBai bai={b} className="w-20 rounded-lg [&>span]:size-6 [&_svg]:size-3" />}
      <span className="min-w-0 flex-1"><b className="block text-base font-semibold wrap-anywhere">{b.name}</b>{dang === "danh-sach" && phu(b)}</span>
      {dang === "gon" && <span className="shrink-0 text-sm text-muted-foreground">{video(b)}</span>}
      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" /></button></li>)}</ul>;
}

/** Danh sách bài học theo vị trí. */
export function KhoBai({ chiDoc, moBai, them, dongThem, bao }: { chiDoc: boolean; moBai: (id: number) => void; them: boolean; dongThem: () => void; bao: (s: string) => void }) {
  const q = useKhoBai();
  const [phan, setPhan] = useState<PhanHoc | "tat">("tat");
  const [chua, setChua] = useState(false);
  const [dang, setDang] = useState<DangXem>("the");
  const ds = q.data?.training_lessons ?? [];
  const trong = ds.filter((b) => phan === "tat" || b.section === phan);
  const loc = trong.filter((b) => !chua || !b.youtube_code);
  const o = (ma: PhanHoc | "tat", ten: string) => <button key={ma} type="button" aria-pressed={phan === ma} onClick={() => setPhan(ma)}
    className="flex w-24 shrink-0 flex-col items-center gap-1 rounded-2xl border-2 border-transparent p-1 pb-2 text-center text-sm font-semibold aria-pressed:border-foreground aria-pressed:bg-card sm:w-auto sm:flex-1">
    <span className="relative grid aspect-4/3 w-full place-items-center overflow-hidden rounded-xl bg-muted">{ma === "tat" ? <LayoutGrid aria-hidden="true" className="size-7" /> : <AnhPhan phan={ma} />}</span>
    <span>{ten}</span><span className="font-normal text-muted-foreground">{ds.filter((b) => ma === "tat" || b.section === ma).length} bài</span></button>;
  return <section aria-label="Bài học" className="space-y-4">
    <KhoiTrangThaiDoc className="px-3 sm:px-0" dangTaiLanDau={q.isPending} chuTai={q.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc bài học…"}
      dangCapNhat={q.isFetching && !q.isPending} chuCapNhat="Đang đọc lại bài học…"
      loi={q.isError ? <p>Chưa đọc được bài học.{q.data && ` Đang hiện bản đọc trước, lúc ${luc(q.dataUpdatedAt)}.`}</p> : null}
      docLai={() => void q.refetch()} chuDocLai="Đọc lại bài học" dangDocLai={q.isFetching} />
    {q.data && (ds.length === 0 ? <p className="px-3 sm:px-0">{chiDoc ? "Quán chưa có bài học nào. Chủ quán thêm bài ở trang Đào tạo của mình." : "Chưa có bài học nào. Bấm Thêm bài để viết bài đầu tiên."}</p> : <>
      <div role="group" aria-label="Chọn vị trí" className="flex gap-2 overflow-x-auto px-3 py-1 sm:px-0">{o("tat", "Tất cả")}{CAC_PHAN.map((p) => o(p.ma, p.ten))}</div>
      <div className="flex flex-col gap-2 px-3 sm:flex-row sm:items-center sm:justify-between sm:px-0">
        <Button variant={chua ? "default" : "outline"} className="min-h-11" aria-pressed={chua} onClick={() => setChua(!chua)}><Video aria-hidden="true" />Chưa có video: {trong.filter((b) => !b.youtube_code).length} bài</Button>
        <ChuyenDangXem nhan="Dạng hiển thị bài học" dangChon={dang} chon={setDang} className="sm:w-80" /></div>
      {loc.length === 0 ? <p className="px-3 text-muted-foreground sm:px-0">Không có bài nào ở đây.</p> : CAC_PHAN.filter((p) => loc.some((b) => b.section === p.ma)).map((p) => {
        const nhom = loc.filter((b) => b.section === p.ma);
        return <section key={p.ma} aria-label={p.ten} className="space-y-2"><h2 className="flex items-baseline justify-between px-3 text-xl font-semibold sm:px-0">{p.ten}<span className="text-sm font-normal text-muted-foreground">{nhom.length} bài</span></h2>
          <DanhSach ds={nhom} dang={dang} mo={moBai} /></section>;
      })}
    </>)}
    {them && !chiDoc && <NganThemBai phan={phan === "tat" ? "chung" : phan} dong={dongThem} bao={bao} />}
  </section>;
}

/** Ngăn của một bài: xem, ai cần học, ghi nhận; chủ quán sửa, đổi video, ẩn. Mở được từ mọi mục của trang. */
export function NganBai({ chiDoc, ma, dong, ghi, tin, bao, focusThay }: {
  chiDoc: boolean; ma: number; dong: () => void; ghi: (nguoi: number) => void; tin: string; bao: (s: string) => void; focusThay?: () => HTMLElement | null;
}) {
  const kho = useKhoBai().data?.training_lessons;
  const tienDo = useTienDo();
  const [mo, setMo] = useState<Mo>("xem");
  const [an, setAn] = useState<Bai | null>(null); // giữ bản lúc bấm ẩn: ẩn xong bài rời danh sách trước khi ngăn kịp đóng
  const bai = kho?.find((b) => b.training_lesson_id === ma);
  const lui = () => setMo("xem");
  if (!kho) return null;
  if (an) return <NganAnBai bai={an} dong={() => setAn(null)} xong={dong} bao={bao} focusThay={focusThay} />;
  if (!bai) return <p role="alert" className="px-3 sm:px-0">Không tìm thấy bài này, có thể bài đã ẩn.</p>;
  const hoc = tienDo.data && nguoiHocBai(tienDo.data.people, ma);
  if (mo === "sua") return <NganSuaBai bai={bai} dong={lui} bao={bao} />;
  if (mo === "video" || mo === "go") return <NganVideo bai={bai} go={mo === "go"} dong={lui} bao={bao} />;
  return <NganDay open onOpenChange={(m) => { if (!m) dong(); }} tieuDe={bai.name} moTa={tenPhan(bai.section)} className="sm:max-w-xl" nhanChan="Sửa bài học" focusThay={focusThay}
    chan={!chiDoc && <><Button variant="outline" onClick={() => setAn(bai)}>Ẩn bài</Button><Button variant="outline" onClick={() => setMo("sua")}>Sửa bài</Button></>}>
    {tin && <p role="status">{tin}</p>}
    <VideoBai key={bai.youtube_code} bai={bai} />
    {!chiDoc && <div className="flex flex-wrap gap-2"><Button className="min-h-11" variant={bai.youtube_code ? "outline" : "default"} onClick={() => setMo("video")}>{bai.youtube_code ? "Đổi video" : "Dán link YouTube"}</Button>
      {bai.youtube_code && <Button className="min-h-11" variant="outline" onClick={() => setMo("go")}>Gỡ video</Button>}</div>}
    <NoiDungBai bai={bai} />
    <section className="space-y-2"><h3 className="font-semibold">Ai cần học bài này</h3>
      {hoc ? <p className="text-sm text-muted-foreground">{hoc.length ? chuLamDuoc(tienDo.data!.people, ma) : "Chưa ai làm vị trí này."}</p> : <p role={tienDo.isError ? "alert" : "status"}>{tienDo.isError ? "Chưa đọc được người học." : "Đang đọc người học…"}</p>}
      {!!hoc?.length && <ul className="divide-y">{hoc.map(({ p, b }) => <li key={p.person_id} className="flex items-center gap-3 py-2"><Vong p={p} className="size-11" />
        <div className="min-w-0 flex-1 space-y-1"><b className="block text-base font-semibold wrap-anywhere">{p.display_name}</b><NhanTrangThai t={b.status} /></div>
        <Button variant="outline" className="min-h-11 shrink-0" aria-label={`Ghi nhận ${p.display_name}`} onClick={() => ghi(p.person_id)}>Ghi nhận</Button></li>)}</ul>}</section>
  </NganDay>;
}
