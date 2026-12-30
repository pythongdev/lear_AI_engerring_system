"use client";

// Bài đi kèm một việc được giao (DTN-08, ADR-189 điểm 8): cửa chỉ trả đúng bài ấy, có thể ngoài lộ trình của người nhận.
// Đứng trong dòng việc, nên việc bị ẩn hay giao lại cho người khác thì ngăn đóng theo.
import { useState } from "react";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";
import { NoiDungBai, VideoBai, tenPhan } from "./bai-dao-tao";
import { NganDay } from "./ngan-day";

export function BaiCuaViec({ bai }: { bai: components["schemas"]["MyAssignedTask"]["training_lesson"] }) {
  const [mo, setMo] = useState(false);
  if (!bai) return null;
  // Ngăn nằm trong portal nhưng sự kiện React vẫn nổi lên cha: Escape ở ngăn không được đóng luôn ô trò chuyện chứa Hộp tin.
  return <div onKeyDown={(e) => { if (!e.currentTarget.contains(e.target as Node)) e.stopPropagation(); }}>
    <Button type="button" variant="outline" className="h-auto min-h-11 max-w-full justify-start whitespace-normal text-left" onClick={() => setMo(true)}>
      <BookOpen aria-hidden="true" /><span className="min-w-0 wrap-anywhere">Xem bài: {bai.name}{bai.hidden && " (bài đã ẩn)"}</span></Button>
    {mo && <NganDay open onOpenChange={setMo} tieuDe={bai.name} moTa={tenPhan(bai.section)} className="sm:max-w-xl">
      {bai.hidden && <p className="rounded-xl bg-muted p-3 text-base">Bài đã ẩn. Hỏi người giao nếu cách làm đã đổi.</p>}
      <VideoBai key={bai.youtube_code} bai={bai} />
      <NoiDungBai bai={bai} />
    </NganDay>}
  </div>;
}
