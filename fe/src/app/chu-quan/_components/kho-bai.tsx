"use client";

import { useState } from "react";
import { ChevronRight, LayoutGrid, Plus, Video } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";
import { NganDay } from "@/components/shared/ngan-day";
import { AnhPhan, BiaBai, CAC_PHAN, NoiDungBai, VideoBai, tenPhan, type PhanHoc } from "@/components/shared/bai-dao-tao";
import { useKhoBai, type Bai } from "./du-lieu-kho-bai";
import { NganAnBai, NganSuaBai, NganThemBai, NganVideo } from "./kho-bai-form";

const luc = (ms: number) => new Date(ms).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
type Mo = "xem" | "sua" | "video" | "go" | "an";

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
  const video = (b: Bai) => b.youtube_code ? "Có video" : "Chưa có video";
  if (dang === "the") return <ul className="grid grid-cols-2 gap-x-2 gap-y-4 px-3 pt-2 sm:grid-cols-3 sm:px-0 lg:grid-cols-5">{ds.map((b) => <li key={b.training_lesson_id}>
    <button type="button" className="flex size-full flex-col gap-2 text-left" onClick={() => mo(b.training_lesson_id)}>
      <BiaBai bai={b} className="w-full" /><span><b className="block text-base font-semibold wrap-anywhere">{b.name}</b><span className="text-sm text-muted-foreground">{video(b)}</span></span></button></li>)}</ul>;
  return <ul className="divide-y border-y bg-card sm:rounded-xl sm:border-x">{ds.map((b) => <li key={b.training_lesson_id}>
    <button type="button" className={cn("flex w-full items-center gap-3 px-3 text-left", dang === "gon" ? "min-h-11 py-1" : "min-h-16 py-2")} onClick={() => mo(b.training_lesson_id)}>
      {dang === "danh-sach" && <BiaBai bai={b} className="w-20 rounded-lg [&>span]:size-6 [&_svg]:size-3" />}
      <span className="min-w-0 flex-1"><b className="block text-base font-semibold wrap-anywhere">{b.name}</b>{dang === "danh-sach" && <span className="text-sm text-muted-foreground">{video(b)}</span>}</span>
      {dang === "gon" && <span className="shrink-0 text-sm text-muted-foreground">{video(b)}</span>}
      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" /></button></li>)}</ul>;
}

/** Danh sách bài học, ngăn xem một bài và các ngăn sửa của chủ quán. Bài đang mở ở `bai` trên đường dẫn do trang giữ. */
export function KhoBai({ chiDoc, bai: maBai, moBai, them, dongThem }: { chiDoc: boolean; bai: number | undefined; moBai: (id: number | null) => void; them: boolean; dongThem: () => void }) {
  const q = useKhoBai();
  const [phan, setPhan] = useState<PhanHoc | "tat">("tat");
  const [chua, setChua] = useState(false);
  const [dang, setDang] = useState<DangXem>("the");
  const [mo, setMo] = useState<Mo>("xem");
  const [thongBao, bao] = useState("");
  const ds = q.data?.training_lessons ?? [];
  const trong = ds.filter((b) => phan === "tat" || b.section === phan);
  const loc = trong.filter((b) => !chua || !b.youtube_code);
  const bai = ds.find((b) => b.training_lesson_id === maBai);
  const o = (ma: PhanHoc | "tat", ten: string) => <button key={ma} type="button" aria-pressed={phan === ma} onClick={() => setPhan(ma)}
    className="flex w-24 shrink-0 flex-col items-center gap-1 rounded-2xl border-2 border-transparent p-1 pb-2 text-center text-sm font-semibold aria-pressed:border-foreground aria-pressed:bg-card sm:w-auto sm:flex-1">
    <span className="relative grid aspect-4/3 w-full place-items-center overflow-hidden rounded-xl bg-muted">{ma === "tat" ? <LayoutGrid aria-hidden="true" className="size-7" /> : <AnhPhan phan={ma} />}</span>
    <span>{ten}</span><span className="font-normal text-muted-foreground">{ds.filter((b) => ma === "tat" || b.section === ma).length} bài</span></button>;
  const lui = () => setMo("xem");
  return <section aria-label="Bài học" className="space-y-4">
    {thongBao && <p role="status" className="px-3 sm:px-0">{thongBao}</p>}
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
          <DanhSach ds={nhom} dang={dang} mo={(id) => { bao(""); setMo("xem"); moBai(id); }} /></section>;
      })}
    </>)}
    {maBai && q.data && !bai && <p role="alert" className="px-3 sm:px-0">Không tìm thấy bài này, có thể bài đã ẩn.</p>}
    {them && !chiDoc && <NganThemBai phan={phan === "tat" ? "chung" : phan} dong={dongThem} bao={bao} />}
    {bai && (mo === "xem" || chiDoc) && <NganDay open onOpenChange={(m) => { if (!m) moBai(null); }} tieuDe={bai.name} moTa={tenPhan(bai.section)} className="sm:max-w-xl" nhanChan="Sửa bài học"
      chan={!chiDoc && <><Button variant="outline" onClick={() => setMo("an")}>Ẩn bài</Button><Button variant="outline" onClick={() => setMo("sua")}>Sửa bài</Button></>}>
      <VideoBai key={bai.youtube_code} bai={bai} />
      {!chiDoc && <div className="flex flex-wrap gap-2"><Button className="min-h-11" variant={bai.youtube_code ? "outline" : "default"} onClick={() => setMo("video")}>{bai.youtube_code ? "Đổi video" : "Dán link YouTube"}</Button>
        {bai.youtube_code && <Button className="min-h-11" variant="outline" onClick={() => setMo("go")}>Gỡ video</Button>}</div>}
      {thongBao && <p role="status">{thongBao}</p>}
      <NoiDungBai bai={bai} /></NganDay>}
    {bai && !chiDoc && mo === "sua" && <NganSuaBai bai={bai} dong={lui} bao={bao} />}
    {bai && !chiDoc && (mo === "video" || mo === "go") && <NganVideo bai={bai} go={mo === "go"} dong={lui} bao={bao} />}
    {bai && !chiDoc && mo === "an" && <NganAnBai bai={bai} dong={lui} bao={bao} />}
  </section>;
}
