"use client";
// Thanh điều hướng khung chủ quán — tầng 3 (01-khung-fe.md §4, T-572, T-573). Năm ô: bốn lối trực tiếp và *Trang khác* mở bảng hai nhóm.
// Dưới sm: dính đáy màn hình, vì mép trên đã dành cho thanh dính của từng trang. Từ sm: một hàng ở đầu trang.
// Ô của trang đang mở là nền đặc --primary; màu cam để dành cho việc cần chú ý (ADR-152 điểm 4).

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartNoAxesColumn, ChefHat, ChevronDown, ClipboardList, LayoutGrid, Wallet, type LucideIcon } from "lucide-react";
import { cn } from "cn";

import { mucChuQuan } from "./muc-chu-quan";

type Muc = typeof mucChuQuan[number];
type MucTrucTiep = Extract<Muc, { nhom: "truc_tiep" }>;
const laTrucTiep = (muc: Muc): muc is MucTrucTiep => muc.nhom === "truc_tiep";

// Thêm lối trực tiếp mà quên biểu tượng thì typecheck đỏ. `gon`: chữ ngắn cho ô ở đáy; tên đầy đủ vẫn ở aria-label.
const bieuTuongMuc: Record<MucTrucTiep["route"], { hinh: LucideIcon; gon?: string }> = {
  "/chu-quan/hom-nay": { hinh: ClipboardList, gon: "Hôm nay" },
  "/chu-quan/van-hanh": { hinh: ChefHat },
  "/chu-quan/tong-ket": { hinh: ChartNoAxesColumn },
  "/chu-quan/khoan-chi": { hinh: Wallet },
};
const nhomQuanLy = [
  { ma: "ban_hang", nhan: "Bán hàng" },
  { ma: "nhan_su", nhan: "Nhân sự" },
] as const;

const lopFocus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";
const lopO = cn(
  "flex min-h-14 w-full min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-center text-sm transition-colors active:opacity-80",
  "sm:min-h-11 sm:w-auto sm:flex-row sm:gap-2 sm:rounded-lg sm:px-2 md:px-3 lg:px-4", lopFocus,
);
const lopSang = "bg-primary font-semibold text-primary-foreground";
const lopThuong = "text-muted-foreground hover:bg-muted hover:text-foreground";

export function ThanhDieuHuong() {
  const duongDan = usePathname();
  // Nhớ đường dẫn lúc mở: sang trang khác là bảng tự thu, không cần effect.
  const [moO, setMoO] = useState<string | null>(null);
  const dangMo = moO !== null && moO === duongDan;
  const navRef = useRef<HTMLElement>(null);
  const nutMo = useRef<HTMLButtonElement>(null);
  const id = useId();
  const hienTai = mucChuQuan.find((muc) => muc.route === duongDan);
  const oTrangKhac = hienTai && !laTrucTiep(hienTai) ? hienTai : null;

  useEffect(() => {
    if (!dangMo) return;
    const bamNgoai = (event: PointerEvent) => {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) setMoO(null);
    };
    const bamPhim = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMoO(null);
        nutMo.current?.focus();
      }
    };
    document.addEventListener("pointerdown", bamNgoai);
    document.addEventListener("keydown", bamPhim);
    return () => {
      document.removeEventListener("pointerdown", bamNgoai);
      document.removeEventListener("keydown", bamPhim);
    };
  }, [dangMo]);

  return (
    <nav ref={navRef} aria-label="Trang chủ quán" data-component="ThanhDieuHuong"
      className="z-50 max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 sm:relative sm:mb-3 sm:border-b sm:pb-2">
      {/* Lớp phủ nằm trong nav nên lần chạm để thu bảng không rơi xuống nút của trang bên dưới. */}
      {dangMo && <div aria-hidden="true" data-lop-phu onClick={() => setMoO(null)} className="fixed inset-0 bg-overlay sm:hidden" />}
      <div className="sm:relative sm:w-fit">
        <ul className="relative grid grid-cols-[repeat(4,minmax(0,1fr))_minmax(max-content,1fr)] border-t bg-background px-1 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))] sm:flex sm:gap-1 sm:border-0 sm:p-0">
          {mucChuQuan.filter(laTrucTiep).map((muc) => {
            const { hinh: Hinh, gon } = bieuTuongMuc[muc.route];
            const dangO = duongDan === muc.route;
            return <li key={muc.route} className="min-w-0">
              <Link href={muc.route} aria-label={gon ? muc.nhan : undefined} aria-current={dangO ? "page" : undefined}
                onClick={() => setMoO(null)} className={cn(lopO, dangO ? lopSang : lopThuong)}>
                <Hinh aria-hidden="true" className="size-5 shrink-0" />
                {gon ? <><span className="md:hidden">{gon}</span><span className="max-md:hidden">{muc.nhan}</span></> : <span>{muc.nhan}</span>}
              </Link>
            </li>;
          })}
          <li className="min-w-0">
            <button ref={nutMo} type="button" aria-label={oTrangKhac ? `Trang khác · ${oTrangKhac.nhan}` : undefined}
              aria-expanded={dangMo} aria-controls={id} onClick={() => setMoO(dangMo ? null : duongDan)}
              className={cn(lopO, "max-sm:px-1", oTrangKhac ? lopSang : lopThuong, dangMo && !oTrangKhac && "bg-muted text-foreground")}>
              <LayoutGrid aria-hidden="true" className="size-5 shrink-0" />
              <span className="max-w-full truncate">{oTrangKhac?.nhan ?? "Trang khác"}</span>
              <ChevronDown aria-hidden="true" className={cn("size-4 shrink-0 transition-transform max-sm:hidden", dangMo && "rotate-180")} />
            </button>
          </li>
        </ul>
        <div id={id} hidden={!dangMo}
          className={cn(
            "absolute inset-x-0 max-h-[70dvh] overflow-y-auto border bg-popover p-4 text-popover-foreground",
            "max-sm:bottom-full max-sm:rounded-t-2xl max-sm:border-x-0 max-sm:border-b-0",
            "sm:top-full sm:left-auto sm:mt-3 sm:w-md sm:rounded-xl sm:shadow-lg",
            "animate-in fade-in slide-in-from-bottom-2 duration-150 sm:slide-in-from-top-2 motion-reduce:animate-none",
          )}>
          {dangMo && <div className="grid gap-4 sm:grid-cols-2">
            {nhomQuanLy.map((nhom) => <div key={nhom.ma} className="min-w-0">
              <p id={`${id}-${nhom.ma}`} className="px-2 pb-1 text-sm text-muted-foreground">{nhom.nhan}</p>
              <ul aria-labelledby={`${id}-${nhom.ma}`} className="grid grid-cols-3 gap-1 sm:grid-cols-1">
                {mucChuQuan.filter((muc) => muc.nhom === nhom.ma).map((muc) => {
                  const dangO = duongDan === muc.route;
                  return <li key={muc.route} className="min-w-0">
                    <Link href={muc.route} aria-current={dangO ? "page" : undefined} onClick={() => setMoO(null)}
                      className={cn("flex min-h-11 items-center rounded-lg px-2 text-sm", lopFocus, dangO ? lopSang : "hover:bg-muted")}>
                      {muc.nhan}
                    </Link>
                  </li>;
                })}
              </ul>
            </div>)}
          </div>}
        </div>
      </div>
    </nav>
  );
}
