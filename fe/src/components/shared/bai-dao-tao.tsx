"use client";

import { useState } from "react";
import { Check, ExternalLink, Play } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";

// Bài học theo vị trí (DTN-03, ADR-189 điểm 1, 2): hình bìa, khung video và nội dung một bài, dùng ở khung chủ quán và khung quầy.
export type PhanHoc = components["schemas"]["TrainingSection"];
type Bai = Pick<components["schemas"]["TrainingLesson"], "section" | "name" | "steps" | "pass_criteria" | "common_mistakes" | "youtube_code">;

export const CAC_PHAN: { ma: PhanHoc; ten: string; anh: string }[] = [
  { ma: "chung", ten: "Ai cũng học", anh: "chung.svg" },
  { ma: "quay", ten: "Đứng quầy", anh: "quay.svg" },
  { ma: "trang_banh", ten: "Tráng bánh", anh: "trang-banh.webp" },
  { ma: "gap_banh", ten: "Gấp bánh", anh: "gap-banh.webp" },
  { ma: "canh", ten: "Canh, nước chấm", anh: "canh.webp" },
  { ma: "don_ban", ten: "Dọn bàn", anh: "don-ban.svg" },
  { ma: "di_giao", ten: "Đi giao", anh: "di-giao.svg" },
];
export const tenPhan = (ma: PhanHoc) => CAC_PHAN.find((p) => p.ma === ma)!.ten;
export const linkYoutube = (ma: string) => `https://youtu.be/${ma}`;
const dong = (s: string | null) => (s ?? "").split("\n").map((x) => x.trim()).filter(Boolean);

/** Ảnh của một phần học; chữ tên phần luôn đứng cạnh nên ảnh không mang lời. */
export function AnhPhan({ phan, className }: { phan: PhanHoc; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ đã nén, có cả SVG mà bộ tối ưu của Next không nhận
  return <img src={`/images/dao-tao/${CAC_PHAN.find((p) => p.ma === phan)!.anh}`} alt="" loading="lazy" className={cn("absolute inset-0 size-full object-cover", className)} />;
}
function AnhBia({ bai }: { bai: Bai }) {
  const [hong, setHong] = useState<string | null>(null);
  const ma = bai.youtube_code;
  if (!ma || hong === ma) return <AnhPhan phan={bai.section} />;
  // Video không còn thì YouTube vẫn trả một ảnh xám rộng 120 px: coi như không có ảnh.
  // eslint-disable-next-line @next/next/no-img-element -- ảnh của YouTube, không đi qua máy chủ quán
  return <img src={`https://i.ytimg.com/vi/${ma}/hqdefault.jpg`} alt="" loading="lazy" className="absolute inset-0 size-full object-cover"
    onError={() => setHong(ma)} onLoad={(e) => { if (e.currentTarget.naturalWidth === 120) setHong(ma); }} />;
}
const NutPhat = ({ to = false }: { to?: boolean }) => <span className={cn("relative grid place-items-center rounded-full bg-background text-brand-soft-foreground shadow-md", to ? "size-16" : "size-10")}>
  <Play aria-hidden="true" className={cn("fill-current", to ? "size-7" : "size-4")} /></span>;

/** Hình bìa của một bài trong danh sách. */
export function BiaBai({ bai, className }: { bai: Bai; className?: string }) {
  return <span aria-hidden="true" className={cn("relative grid aspect-video shrink-0 place-items-center overflow-hidden rounded-xl bg-muted", className)}>
    <AnhBia bai={bai} />{bai.youtube_code && <NutPhat />}
  </span>;
}

/** Khung video: chỉ nối tới YouTube để phát khi người xem bấm (ADR-189 điểm 2). */
export function VideoBai({ bai }: { bai: Bai }) {
  const [phat, setPhat] = useState(false);
  const ma = bai.youtube_code;
  const khung = "relative grid aspect-video w-full place-items-center overflow-hidden rounded-xl bg-muted";
  if (!ma) return <div className={khung}><AnhPhan phan={bai.section} /><span className="absolute right-2 bottom-2 rounded-md bg-overlay px-2 text-sm text-overlay-foreground">Chưa có video</span></div>;
  return <div className="space-y-2">
    {phat ? <div className={khung}><iframe className="absolute inset-0 size-full border-0" src={`https://www.youtube-nocookie.com/embed/${ma}?autoplay=1&playsinline=1&rel=0`}
      title={`Video ${bai.name}`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>
      : <button type="button" className={khung} aria-label={`Xem video ${bai.name}`} onClick={() => setPhat(true)}><AnhBia bai={bai} /><NutPhat to /></button>}
    <Button asChild variant="outline" className="min-h-11"><a href={linkYoutube(ma)} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" />Mở trên YouTube</a></Button>
  </div>;
}

export function TieuChi({ chu }: { chu: string }) {
  return <ul className="space-y-2">{dong(chu).map((x, i) => <li key={i} className="flex gap-3"><Check aria-hidden="true" className="mt-0.5 size-5 shrink-0" /><span className="min-w-0 wrap-anywhere">{x}</span></li>)}</ul>;
}
/** Các bước, thế nào là làm được, lỗi hay gặp. Mỗi dòng chữ đã lưu là một mục. */
export function NoiDungBai({ bai }: { bai: Bai }) {
  const loi = dong(bai.common_mistakes);
  return <div className="space-y-4 text-base">
    <section className="space-y-3"><h3 className="font-semibold">Các bước</h3>
      <ol className="space-y-3">{dong(bai.steps).map((x, i) => <li key={i} className="flex gap-3">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground text-sm font-semibold text-background">{i + 1}</span><span className="min-w-0 pt-1 wrap-anywhere">{x}</span></li>)}</ol></section>
    <section className="space-y-2"><h3 className="font-semibold">Thế nào là làm được</h3><TieuChi chu={bai.pass_criteria} /></section>
    {loi.length > 0 && <section className="space-y-2"><h3 className="font-semibold">Lỗi hay gặp</h3>{loi.map((x, i) => <p key={i} className="wrap-anywhere">{x}</p>)}</section>}
  </div>;
}
