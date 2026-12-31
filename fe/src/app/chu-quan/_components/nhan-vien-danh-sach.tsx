"use client";

import { KhungXuongDoc } from "@/components/shared/khung-tai";
import { useId, useRef, useState, type RefObject } from "react";
import { Badge } from "@/components/ui/badge";
import { BiaBai } from "@/components/shared/bai-dao-tao";
import { VongTienDo } from "@/components/shared/tien-do-hoc";
import { BoChonLocCham } from "@/components/shared/bo-chon-loc-cham";
import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import type { components } from "@/lib/api/schema";
import type { useGhiNhan } from "./du-lieu-dao-tao";
import type { useKhoBai } from "./du-lieu-kho-bai";
import { chuCanKem, soKem, type useTienDo } from "./du-lieu-tien-do";
import { nhomTaiKhoan, tenVai, vaiTram, type useCongNhanVien, type useHoSoNhanVien, type useTaiKhoan } from "./du-lieu-nhan-vien";
import { daLamBaoLau, gioVietNam, lienKetCham, ngayHien, type HoSo } from "./nhan-vien-hien-thi";
import { leChu, theSatMep } from "./khung-trang";
import type { useViec } from "./du-lieu-giao-viec";
import { demQuaHan } from "./nhan-vien-viec";
import { NutOCong } from "./nhan-vien-o-cong";

type DuLieu = {
  hoSo: ReturnType<typeof useHoSoNhanVien>;
  cong: ReturnType<typeof useCongNhanVien>;
  daoTao: ReturnType<typeof useGhiNhan>;
  taiKhoan: ReturnType<typeof useTaiKhoan>;
  viec: ReturnType<typeof useViec>;
  oCong: components["schemas"]["AttendanceDays"]["attendance_days"] | undefined;
  canHoc: Set<number>;
  tienDo: ReturnType<typeof useTienDo>;
  kho: ReturnType<typeof useKhoBai>;
  homNay: string;
};
type TrangThaiDoc = { isError: boolean; data?: unknown };
const docDuoc = (query: TrangThaiDoc) => !query.isError && query.data !== undefined;
const chuaDoc = (query: { isError: boolean }) => query.isError ? "Chưa đọc được" : "Đang đọc…";
type Loc = "tat-ca" | "co-di-lam" | "chua-tick" | "can-chu-y";

// NV2-02 (ADR-172): bốn ô lọc thay bốn thẻ số, ba dạng xem, mỗi người một dòng; nhãn chỉ khi có chuyện.
export function NguoiLamNhanVien({ hoSo, cong, daoTao, taiKhoan, viec, oCong, canHoc, homNay, tienDo, kho, chon, duongHoSo, mo, tieuDe }: DuLieu & {
  tieuDe: RefObject<HTMLHeadingElement | null>;
  chon?: number; duongHoSo: (id: number) => string; mo: (url: string) => void;
}) {
  const id = useId();
  const [loc, setLoc] = useState<Loc>("tat-ca");
  const [dang, setDang] = useState<DangXem>("danh-sach");
  const [thongBao, bao] = useState("");
  const danhSach = useRef<HTMLUListElement>(null);
  const profiles = hoSo.data?.staff_profiles;
  const accounts = taiKhoan.data?.accounts;
  const quaHan = docDuoc(viec) ? demQuaHan(viec.data!.assigned_tasks, new Date()) : undefined;
  const homNayHuy = cong.data?.attendance_days.filter((o) => o.cancelled_at !== null);
  const coCong = docDuoc(cong) && oCong ? new Set(oCong.map((o) => o.worker_person_id)) : undefined;
  const coChuY = quaHan && docDuoc(daoTao) ? (p: number) => (quaHan.get(p) ?? 0) > 0 || canHoc.has(p) : undefined;
  const dem = (f?: (p: number) => boolean) => profiles && f ? profiles.filter((p) => f(p.person_id)).length : undefined;
  const cacLoc: { ma: Loc; ten: string; so: number | undefined; f?: (p: number) => boolean }[] = [
    { ma: "tat-ca", ten: "Tất cả", so: profiles?.length, f: () => true },
    { ma: "co-di-lam", ten: "Có đi làm", so: dem(coCong && ((p) => coCong.has(p))), f: coCong && ((p) => coCong.has(p)) },
    { ma: "chua-tick", ten: "Chưa tick", so: dem(coCong && ((p) => !coCong.has(p))), f: coCong && ((p) => !coCong.has(p)) },
    { ma: "can-chu-y", ten: "Cần chú ý", so: dem(coChuY), f: coChuY },
  ];
  const dangLoc = cacLoc.find((l) => l.ma === loc)?.f ? loc : "tat-ca";
  const locF = cacLoc.find((l) => l.ma === dangLoc)!.f!;
  const dangLam = new Map(accounts?.filter((t) => t.status === "hoat_dong").map((t) => [t.person_id, t]));
  const demVai = new Map<string | null, number>();
  for (const p of profiles ?? []) {
    const vai = dangLam.get(p.person_id)?.role_code ?? null;
    demVai.set(vai, (demVai.get(vai) ?? 0) + 1);
  }
  const ds = profiles?.filter((p) => locF(p.person_id)).map((p) => {
    const account = accounts?.find((t) => t.person_id === p.person_id);
    const o = oCong?.find((c) => c.worker_person_id === p.person_id);
    const vai = !docDuoc(taiKhoan) ? chuaDoc(taiKhoan) : tenVai(account?.role_code ?? null) ?? "Chưa có tài khoản";
    // Màu qua token và luôn kèm chữ (ADR-152 điểm 4).
    const nhan: { chu: string; kieu: "destructive" | "outline"; lop?: string }[] = [];
    const n = quaHan?.get(p.person_id) ?? 0;
    if (n) nhan.push({ chu: `${n} việc quá hạn`, kieu: "destructive" });
    if (docDuoc(daoTao) && canHoc.has(p.person_id)) nhan.push({ chu: "Cần đào tạo", kieu: "outline", lop: "border-transparent bg-brand-soft text-brand-soft-foreground" });
    if (account?.status === "khoa") nhan.push({ chu: "Đã khoá", kieu: "outline" });
    if (!o && homNayHuy?.some((c) => c.worker_person_id === p.person_id)) nhan.push({ chu: "Ô công đã huỷ", kieu: "outline" });
    const congChu = !coCong ? chuaDoc(cong) : o ? o.arrived_at ? `✓ ${gioVietNam(o.arrived_at)}` : "Có" : "Chưa tick";
    const hoc = tienDo.data?.people.find((x) => x.person_id === p.person_id);
    return { p, vai, nhan, congChu, o, hoc, tiep: kho.data?.training_lessons.find((b) => b.training_lesson_id === hoc?.next_training_lesson_id) };
  });
  const xem = (p: HoSo) => <a href={duongHoSo(p.person_id)} aria-label={`Xem hồ sơ ${p.display_name}`}
    aria-current={chon === p.person_id ? "true" : undefined} className={`${lienKetCham} min-w-0 font-medium break-words underline-offset-4 hover:underline`}
    onClick={(event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); mo(duongHoSo(p.person_id));
    }}>{p.display_name}</a>;
  type Dong = NonNullable<typeof ds>[number];
  const dongNguoi = ({ p, vai, nhan, congChu, o, hoc, tiep }: Dong) => <li key={p.person_id} data-person={p.person_id}
    className={`${dang === "the" ? `${theSatMep} rounded-lg border p-3 max-sm:border-x-0` : "px-4 py-2"} ${chon === p.person_id ? "bg-muted/50" : ""}`}>
    <div className="flex items-center gap-3">
      {dang !== "gon" && <VongTienDo id={p.person_id} lam={hoc?.passed_count ?? 0} kem={hoc ? soKem(hoc) : 0} tong={hoc?.lesson_count ?? 0} className={dang === "the" ? "size-20" : undefined} />}
      <div className="min-w-0 flex-1">
        {xem(p)}
        {dang !== "gon" && <p className="text-sm text-muted-foreground">{vai}</p>}
        {hoc && <p className="text-sm text-muted-foreground">{[`${hoc.passed_count} trên ${hoc.lesson_count} bài làm được`, dang !== "gon" && chuCanKem(hoc)].filter(Boolean).join(", ")}</p>}
        {nhan.length > 0 && <ul aria-label={`Cần chú ý · ${p.display_name}`} className="mt-1 flex flex-wrap gap-1">
          {nhan.map((t) => <li key={t.chu}><Badge variant={t.kieu} className={`h-auto text-sm ${t.lop ?? ""}`}>{t.chu}</Badge></li>)}</ul>}
      </div>
      {coCong ? <NutOCong nguoi={p} o={o} huy={homNayHuy?.filter((c) => c.worker_person_id === p.person_id)} ngay={homNay} homNay={homNay} bao={bao} chu={o ? congChu : "Tick"}
        focusThay={() => danhSach.current?.querySelector<HTMLElement>(`[data-person="${p.person_id}"] button`) ?? tieuDe.current}
        nut={o ? { variant: "outline", className: "rounded-full border-success bg-success/10 px-3 hover:bg-success/20 dark:border-success dark:bg-success/20 dark:hover:bg-success/30" } : { className: "px-3" }}
        nhan={o ? `Ô công hôm nay ${p.display_name}: ${congChu}` : `Tick có đi làm ${p.display_name} hôm nay`} />
        : <span className="shrink-0 text-sm">{congChu}</span>}
    </div>
    {dang === "the" && tiep && <button type="button" aria-haspopup="dialog" aria-label={`Dạy tiếp ${p.display_name}: ${tiep.name}`} onClick={() => mo(duongHoSo(p.person_id))}
      className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-lg border p-2 text-left focus-visible:outline-2 focus-visible:outline-ring">
      <BiaBai bai={tiep} className="w-20 rounded-lg [&>span]:size-6 [&_svg]:size-3" /><span className="min-w-0"><span className="block text-sm text-muted-foreground">Dạy tiếp</span><b className="block font-semibold wrap-anywhere">{tiep.name}</b></span></button>}
  </li>;
  // Gọn chia nhóm theo ô công hôm nay như bản thử v2; ô công chưa đọc được thì không chia đoán.
  const nhomGon = dang === "gon" && coCong && ds ? ([["Có đi làm hôm nay", ds.filter((d) => d.o)], ["Chưa tick", ds.filter((d) => !d.o)]] as [string, Dong[]][])
    .filter(([, nhom]) => nhom.length > 0) : null;
  return <section aria-labelledby={id} data-component="DanhSachNhanVien" className="min-w-0 space-y-3">
    <h2 id={id} ref={tieuDe} tabIndex={-1} className={`text-xl font-semibold ${leChu}`}>Người làm</h2>
    <BoChonLocCham nhan="Lọc người làm" className={`grid grid-cols-4 gap-1 sm:max-w-xl [&_button]:h-auto [&_button]:min-w-0 [&_button]:justify-start [&_button]:px-2 [&_button]:py-1.5 ${leChu}`} dangChon={dangLoc} chon={(ma) => setLoc(ma as Loc)}
      cacMuc={cacLoc.map((l) => ({ ma: l.ma, disabled: !l.f, ten: <span className="flex flex-col-reverse items-start leading-5">{l.ten}{" "}
        <span className={`text-xl tabular-nums ${l.ma === "can-chu-y" && l.so && dangLoc !== l.ma ? "text-brand" : ""}`}>{l.so ?? "–"}</span></span> }))} />
    <p className={`text-sm text-muted-foreground ${leChu}`}>
      {profiles && (docDuoc(taiKhoan)
        ? `Vai: ${[...vaiTram.filter((v) => demVai.has(v.ma)).map((v) => `${v.ten}: ${demVai.get(v.ma)}`), `Chưa có tài khoản: ${demVai.get(null) ?? 0}`].join(" · ")}`
        : `Vai: ${chuaDoc(taiKhoan)}`)}
      {profiles && <br />}Ô công do chủ quán tick, không phải số người đang ở quán.
    </p>
    {thongBao && <p role="status" className={leChu}>{thongBao}</p>}
    <ChuyenDangXem nhan="Dạng xem người làm" dangChon={dang} chon={setDang} className="max-sm:mx-3 sm:max-w-md" />
    {!profiles && (hoSo.isError ? <p role="status" className={leChu}>Chưa đọc được danh sách nhân viên.</p> : <KhungXuongDoc className={leChu} chu="Đang đọc danh sách nhân viên…" />)}
    {profiles?.length === 0 && <p className={leChu}>Chưa có người làm nào.</p>}
    {profiles && profiles.length > 0 && ds?.length === 0 && <p className={leChu}>Không có ai trong nhóm này.</p>}
    {!!ds?.length && <ul ref={danhSach} aria-label="Danh sách nhân viên" data-dang={dang}
      className={dang === "the" ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3" : "divide-y border-y"}>
      {nhomGon ? nhomGon.map(([ten, nhom]) => <li key={ten}>
        <h3 className="bg-muted/50 px-4 py-2 text-sm font-medium text-muted-foreground">{ten} · {nhom.length}</h3>
        <ul aria-label={ten} className="divide-y border-t">{nhom.map(dongNguoi)}</ul></li>) : ds.map(dongNguoi)}
    </ul>}
  </section>;
}

type ChiTiet = { nguoi: HoSo; taiKhoan: DuLieu["taiKhoan"]; homNay: string };
export function ThongTinNhanVien({ nguoi, taiKhoan, homNay }: ChiTiet) {
  const id = useId();
  const account = taiKhoan.data?.accounts.find((t) => t.person_id === nguoi.person_id);
  const docDuoc = !!taiKhoan.data && !taiKhoan.isError;
  const thongTin = [
    ["Vai", docDuoc ? tenVai(account?.role_code ?? null) ?? "—" : chuaDoc(taiKhoan)],
    ["Ngày bắt đầu", ngayHien(nguoi.start_date)],
    ["Đã làm bao lâu", daLamBaoLau(nguoi.start_date, homNay)],
    ["Trạng thái tài khoản", docDuoc ? account ? nhomTaiKhoan.find((n) => n.status === account.status)?.ten ?? account.status : "Chưa có tài khoản" : chuaDoc(taiKhoan)],
  ];
  return <section aria-labelledby={id} className="space-y-3">
    <h3 id={id} className="text-base font-semibold">Thông tin nhân viên</h3>
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{thongTin.map(([ten, value]) => <div key={ten}>
      <dt className="text-sm text-muted-foreground">{ten}</dt><dd className="mt-1 break-words">{value}</dd>
    </div>)}</dl>
  </section>;
}
