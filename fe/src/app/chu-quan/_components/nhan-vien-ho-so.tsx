"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Banknote, CalendarDays, ChartColumn, ChevronLeft, ChevronRight, FileText, GraduationCap, Info, Repeat, SquareCheck, Star, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoChonLocCham } from "@/components/shared/bo-chon-loc-cham";
import { NganDay } from "@/components/shared/ngan-day";
import type { components } from "@/lib/api/schema";
import { useGhiNhan } from "./du-lieu-dao-tao";
import { useViec } from "./du-lieu-giao-viec";
import { useTongKetKy } from "./du-lieu-tong-ket-ky";
import { tenVai, type useTaiKhoan } from "./du-lieu-nhan-vien";
import { chuSoCong, useChamCongThang } from "./nhan-vien-cham-cong-du-lieu";
import { TheDaoTao } from "./nhan-vien-bai-hoc";
import { ChamCongThang } from "./nhan-vien-cham-cong";
import { DanhGiaChuQuan, DanhGiaGanNhat } from "./nhan-vien-danh-gia";
import { useDanhGia } from "./nhan-vien-danh-gia-du-lieu";
import { DaoTaoNguoi } from "./nhan-vien-dao-tao";
import { GhiChuChuQuan } from "./nhan-vien-ghi-chu";
import { useGhiChuNhanVien } from "./nhan-vien-ghi-chu-du-lieu";
import { canDaoTao, daLamBaoLau, gioVietNam, ngayHien, vungCham, type HoSo } from "./nhan-vien-hien-thi";
import { SuaNgayBatDau } from "./nhan-vien-ngay-bat-dau";
import { NhatKyNhanVien } from "./nhan-vien-nhat-ky";
import { NutOCong } from "./nhan-vien-o-cong";
import { SoMayDem } from "./nhan-vien-so-dem";
import { TienCong } from "./nhan-vien-tien-cong";
import { TomTatTram, TramNhanVien } from "./nhan-vien-tram";
import { tomTatViec, ViecDuocGiao } from "./nhan-vien-viec";
import { ThongTinNhanVien } from "./nhan-vien-danh-sach";

type OCong = components["schemas"]["AttendanceDays"]["attendance_days"][number];
export type Muc = "cong" | "danhgia" | "viec" | "daotao" | "tien" | "dem" | "tram" | "ghichu" | "thongtin";
const bieuTuong: Record<Muc, LucideIcon> = {
  cong: CalendarDays, danhgia: Star, viec: SquareCheck, daotao: GraduationCap, tien: Banknote, dem: ChartColumn, tram: Repeat, ghichu: FileText, thongtin: Info,
};
// DTN-06 (ADR-189 điểm 6): bốn thẻ chia chín mục; mục nào cũng ở đúng một thẻ.
type The = "hoc" | "lam" | "tien" | "tt";
const CAC_THE: { ma: The; ten: string; muc: Muc[] }[] = [
  { ma: "hoc", ten: "Đào tạo", muc: ["tram", "daotao"] }, { ma: "lam", ten: "Làm việc", muc: ["viec", "danhgia", "ghichu", "dem"] },
  { ma: "tien", ten: "Công, tiền", muc: ["cong", "tien"] }, { ma: "tt", ten: "Thông tin", muc: ["thongtin"] },
];
type Q = { isError: boolean; data?: unknown };
const tom = (q: Q, f: () => ReactNode) => q.isError ? "Chưa đọc được" : q.data === undefined ? "Đang đọc…" : f();

function TomTatCong({ nguoi, thang }: { nguoi: number; thang: string }) {
  const [y, m] = thang.split("-").map(Number);
  const cuoi = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const q = useChamCongThang(`${thang}-01`, `${thang}-${cuoi}`, nguoi);
  return <>{tom(q, () => chuSoCong(q.data!.attendance_days, ` tháng ${m}/${y}`))}</>;
}
function TomTatDanhGia({ nguoi }: { nguoi: number }) {
  const q = useDanhGia(nguoi);
  return q.data && q.data.staff_reviews.length === 0 ? <>Chưa có đánh giá</> : <>Gần nhất: <DanhGiaGanNhat query={q} /></>;
}
function TomTatViec({ nguoi }: { nguoi: number }) {
  const q = useViec(nguoi);
  return <>{tom(q, () => tomTatViec(q.data!.assigned_tasks, nguoi, new Date()))}</>;
}
function TomTatDaoTao({ nguoi }: { nguoi: number }) {
  const q = useGhiNhan(nguoi, false);
  return <>{tom(q, () => canDaoTao(q.data!.training_records).has(nguoi) ? "Cần đào tạo" : "Không có ghi nhận cần đào tạo")}</>;
}
function TomTatDem({ nguoi }: { nguoi: number }) {
  const q = useTongKetKy("day");
  return <>{tom(q, () => {
    const t = q.data!.current.staff.find((p) => p.person_id === nguoi);
    if (!t) return "Hôm nay máy chưa đếm gì";
    const phan = ([["đơn đứng quầy", t.counter_orders], ["đi giao", t.deliveries], ["huỷ", t.cancellations], ["hoàn", t.refunds]] as const)
      .filter(([, n]) => n).map(([ten, n]) => `${n} ${ten}`);
    return phan.length ? `Hôm nay ${phan.join(" · ")}` : "Chưa có số nào hôm nay";
  })}</>;
}
function TomTatGhiChu({ nguoi }: { nguoi: number }) {
  const q = useGhiChuNhanVien(nguoi);
  return <>{tom(q, () => q.data!.staff_notes.length ? `${q.data!.staff_notes.length} ghi chú` : "Chưa có ghi chú")}</>;
}

// NV2-04 (ADR-172 điểm 1–2): hồ sơ là ngăn cao mở theo `?nguoi=`; đầu ngăn là ô công hôm nay, dưới là bốn thẻ, mỗi mục một dòng
// tóm tắt; chạm mục thì nội dung mục (khối cũ, không đổi chữ hay đường đọc) trượt vào trong cùng ngăn. Esc hay nút quay lại
// về danh mục và trả focus về dòng mục; Esc lần nữa đóng ngăn. Mục đang mở không lên URL.
export function HoSoNhanVien({ nguoi, taiKhoan, homNay, congHomNay, dong, mucDau = null, focusThay, moTaiKhoan }: {
  nguoi: HoSo; taiKhoan: ReturnType<typeof useTaiKhoan>; homNay: string; congHomNay: OCong[] | undefined; dong: () => void;
  /** Mục mở sẵn khi vào từ *Cần xử lý* (NV2-08); không lên URL. */
  mucDau?: Muc | null; focusThay?: () => HTMLElement | null;
  /** Đóng hồ sơ rồi mở ngăn *Tài khoản đăng nhập*: duyệt, khoá, mở lại, gỡ Google. */
  moTaiKhoan: () => void;
}) {
  const [muc, setMuc] = useState<Muc | null>(mucDau);
  const [the, setThe] = useState<The>(CAC_THE.find((t) => mucDau && t.muc.includes(mucDau))?.ma ?? "hoc");
  const vuaDong = useRef<Muc | null>(null);
  const chiTiet = useRef<HTMLDivElement>(null);
  const [thongBao, bao] = useState("");
  const params = useSearchParams();
  const raw = params.get("thang");
  const thang = raw && /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(raw) ? raw : homNay.slice(0, 7);
  const id = nguoi.person_id;
  useEffect(() => {
    if (muc) { const h = chiTiet.current?.querySelector<HTMLElement>("h3"); if (h) { h.tabIndex = -1; h.focus(); } }
    else if (vuaDong.current) { document.querySelector<HTMLElement>(`[data-muc="${vuaDong.current}"]`)?.focus(); vuaDong.current = null; }
  }, [muc]);
  const lui = () => { vuaDong.current = muc; setMuc(null); };
  const account = taiKhoan.data?.accounts.find((t) => t.person_id === id);
  const vai = taiKhoan.data && !taiKhoan.isError ? tenVai(account?.role_code ?? null) ?? "Chưa có tài khoản" : "Vai chưa đọc được";
  const cuaNguoi = congHomNay?.filter((c) => c.worker_person_id === id);
  const o = cuaNguoi?.find((c) => c.cancelled_at === null);
  const cacMuc: { ma: Muc; ten: string; tom: ReactNode; noiDung: ReactNode }[] = [
    { ma: "cong", ten: "Chấm công", tom: <TomTatCong nguoi={id} thang={thang} />, noiDung: <ChamCongThang nguoi={nguoi} /> },
    { ma: "danhgia", ten: "Đánh giá của chủ quán", tom: <TomTatDanhGia nguoi={id} />, noiDung: <DanhGiaChuQuan worker_person_id={id} /> },
    { ma: "viec", ten: "Việc được giao", tom: <TomTatViec nguoi={id} />, noiDung: <ViecDuocGiao nguoi={id} /> },
    { ma: "daotao", ten: "Sổ ghi nhận đào tạo", tom: <TomTatDaoTao nguoi={id} />, noiDung: <DaoTaoNguoi nguoi={id} /> },
    { ma: "tien", ten: "Tiền công", tom: "Nhịp trả, mức mỗi giờ, sổ tiền công, thưởng", noiDung: <TienCong nguoi={id} ten={nguoi.display_name} /> },
    { ma: "dem", ten: "Số máy đếm", tom: <TomTatDem nguoi={id} />, noiDung: <SoMayDem worker_person_id={id} /> },
    { ma: "tram", ten: "Làm được việc gì", tom: <TomTatTram nguoi={id} />, noiDung: <TramNhanVien nguoi={nguoi} /> },
    { ma: "ghichu", ten: "Ghi chú của chủ quán", tom: <TomTatGhiChu nguoi={id} />, noiDung: <GhiChuChuQuan worker_person_id={id} /> },
    { ma: "thongtin", ten: "Thông tin", tom: nguoi.start_date ? `Bắt đầu ${ngayHien(nguoi.start_date)} · đã làm ${daLamBaoLau(nguoi.start_date, homNay)}` : "Ngày bắt đầu: chưa nhập",
      noiDung: <><ThongTinNhanVien nguoi={nguoi} taiKhoan={taiKhoan} homNay={homNay} /><SuaNgayBatDau key={id} nguoi={nguoi} /></> },
  ];
  const dangMo = cacMuc.find((m) => m.ma === muc);
  return <NganDay open onOpenChange={(open) => { if (!open) dong(); }} className={`sm:max-w-2xl max-sm:h-[92dvh] max-sm:max-h-[92dvh] ${vungCham}`}
    tieuDe={nguoi.display_name} moTa={`${vai} · ${nguoi.start_date ? `đã làm ${daLamBaoLau(nguoi.start_date, homNay)}` : "ngày bắt đầu chưa nhập"}`}
    focusThay={focusThay} onEscapeKeyDown={(e) => { if (muc) { e.preventDefault(); lui(); } }}>
    <div data-component="HoSoNhanVien">
      {thongBao && <p role="status" className="mb-3">{thongBao}</p>}
      {dangMo ? <div ref={chiTiet} key={dangMo.ma} className="space-y-3 motion-safe:animate-in motion-safe:slide-in-from-right-8 motion-safe:duration-200">
        <Button type="button" variant="ghost" className="min-h-11 -ml-2 gap-1" onClick={lui} aria-label={`Quay lại hồ sơ ${nguoi.display_name}`}>
          <ChevronLeft aria-hidden="true" />Hồ sơ</Button>
        {dangMo.noiDung}
      </div> : <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
          <p className="min-w-0"><span className="block text-sm text-muted-foreground">Hôm nay · {ngayHien(homNay)}</span>
            <span className="font-medium">{!cuaNguoi ? "Chưa đọc được ô công" : o ? `Có đi làm · ${o.arrived_at ? `đến ${gioVietNam(o.arrived_at)}` : "không ghi giờ"}` : "Chưa tick"}</span></p>
          {cuaNguoi && <NutOCong nguoi={nguoi} o={o} huy={cuaNguoi.filter((c) => c.cancelled_at !== null)} ngay={homNay} homNay={homNay} bao={bao} chu={o ? "Huỷ ô công" : "Tick"}
            nhan={o ? `Huỷ ô công hôm nay ${nguoi.display_name}` : `Tick có đi làm ${nguoi.display_name} hôm nay`} />}
        </div>
        <BoChonLocCham nhan="Phần của hồ sơ" cacMuc={CAC_THE} dangChon={the} chon={(t) => setThe(t as The)} className="grid grid-cols-2 gap-2 sm:grid-cols-4" />
        {the === "hoc" && <TheDaoTao nguoi={nguoi} />}
        <ul aria-label={`Mục hồ sơ ${nguoi.display_name}`} className="divide-y rounded-lg border">
          {CAC_THE.find((t) => t.ma === the)!.muc.map((ma) => cacMuc.find((m) => m.ma === ma)!).map((m) => { const Icon = bieuTuong[m.ma]; return <li key={m.ma}><button type="button" data-muc={m.ma} onClick={() => setMuc(m.ma)}
            className="flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted"><Icon className="size-5" /></span>
            <span className="min-w-0 flex-1"><span className="block font-medium">{m.ten}</span>
              <span className="block text-sm text-muted-foreground">{m.tom}</span></span>
            <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          </button></li>; })}
        </ul>
        {the === "tt" && <Button type="button" variant="outline" className="min-h-11 w-full whitespace-normal" onClick={moTaiKhoan}>Mở Tài khoản đăng nhập</Button>}
        {the === "lam" && <NhatKyNhanVien nguoi={id} />}
      </div>}
    </div>
  </NganDay>;
}
