"use client";

import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { useState } from "react";

// Tài nguyên trình bày, không sửa dữ liệu món hay hợp đồng API.
const thuMucAnh = "/images/san-pham/";
const anhTheoTen: Record<string, string> = {
  "banh cuon": "banh-cuon.png",
  "gio": "gio.jpeg",
  "gio ban roi": "gio.jpeg",
  "trung": "trung.jpeg",
  "banh trung": "trung.jpeg",
  "canh banh cuon": "banh-cuon-minh-hoa.jpg",
};
const anhCombo: Record<string, string> = {
  "suat gio": "suat-gio.png",
  "suat trung": "suat-trung.jpeg",
  "suat day du": "suat-day-du.jpeg",
  "suat day du trung": "suat-day-du-trung-chin.png",
  "day du": "suat-day-du.jpeg",
  "day du trung": "suat-day-du-trung-chin.png",
};

export function AnhSanPham({ ten, combo = false, className = "", anhMenu, imageUrl, anhVersion, chuAnh = "text-[9px]" }: {
  ten: string; combo?: boolean; className?: string; anhMenu?: string; imageUrl?: string | null; anhVersion?: number;
  /** Lớp chữ của nhãn trên ảnh; ảnh nhỏ mà nhãn không vừa thì truyền "sr-only" (SMN-05). */
  chuAnh?: string;
}) {
  const tenChuan = ten.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d")
    .trim().replace(/\s+/g, " ").replace(/\s*\(ban roi\)$/, "").replace(/\s+(chin|tai|vang)$/, "");
  const tep = combo ? anhCombo[tenChuan.replace(/^combo\s+/, "")] ?? "banh-cuon-minh-hoa.jpg"
    : anhTheoTen[tenChuan];
  const anhTaiLen = (imageUrl?.startsWith("/menu-items/") || imageUrl?.startsWith("/menu-combos/")) ? `/api${imageUrl}${anhVersion ? `?v=${anhVersion}` : ""}` : null;
  const anhMacDinh = tep ? thuMucAnh + tep : null;
  const [anhLoi, setAnhLoi] = useState<Set<string>>(() => new Set());
  // Ảnh chủ quán tải lên thắng (T-315 A6); chưa có hoặc hỏng thì về ảnh trình bày chung của menu khách (T-294), rồi ảnh mặc định.
  const src = [anhTaiLen, anhMenu, anhMacDinh].find((anh): anh is string => !!anh && !anhLoi.has(anh));
  const coAnh = src !== undefined;

  return <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground ${className}`}>
    {coAnh ? <>
      <Image src={src} alt={src === anhMenu ? `Ảnh combo ${ten}` : ten} fill sizes="(max-width: 640px) 100vw, 340px"
        unoptimized={src === anhTaiLen}
        className="object-cover" onError={() => setAnhLoi((cu) => new Set(cu).add(src))} />
      {src === anhMacDinh && tep === "banh-cuon-minh-hoa.jpg" && <span className={`absolute bottom-1 right-1 rounded bg-overlay px-1.5 py-0.5 text-overlay-foreground ${chuAnh}`}>Ảnh minh hoạ</span>}
    </> : <span role="img" aria-label={`Chưa có ảnh ${ten}`} className="flex flex-col items-center gap-1 p-1 text-center">
      <ImageIcon aria-hidden="true" className="size-5 opacity-60" />
      <span className={`leading-tight text-foreground ${chuAnh}`}>Chưa có ảnh</span>
    </span>}
  </span>;
}
