"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BoChonLocCham } from "@/components/shared/bo-chon-loc-cham";
import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import type { components } from "@/lib/api/schema";
import type { useGhiNhan } from "./du-lieu-dao-tao";
import { nhomTaiKhoan, tenVai, vaiTram, type useCongNhanVien, type useHoSoNhanVien, type useTaiKhoan } from "./du-lieu-nhan-vien";
import { daLamBaoLau, gioVietNam, lienKetCham, ngayHien, type HoSo } from "./nhan-vien-hien-thi";
import { leChu, theSatMep } from "./khung-trang";
import { ChamCongThang } from "./nhan-vien-cham-cong";
import { SuaNgayBatDau } from "./nhan-vien-ngay-bat-dau";
import { DanhGiaChuQuan } from "./nhan-vien-danh-gia";
import { GhiChuChuQuan } from "./nhan-vien-ghi-chu";
import { SoMayDem } from "./nhan-vien-so-dem";
import type { useViec } from "./du-lieu-giao-viec";
import { TienCong } from "./nhan-vien-tien-cong";
import { trangThaiViec, ViecDuocGiao } from "./nhan-vien-viec";
import { DaoTaoNguoi } from "./nhan-vien-dao-tao";
import { NutOCong } from "./nhan-vien-o-cong";

type DuLieu = {
  hoSo: ReturnType<typeof useHoSoNhanVien>;
  cong: ReturnType<typeof useCongNhanVien>;
  daoTao: ReturnType<typeof useGhiNhan>;
  taiKhoan: ReturnType<typeof useTaiKhoan>;
  viec: ReturnType<typeof useViec>;
  oCong: components["schemas"]["AttendanceDays"]["attendance_days"] | undefined;
  canHoc: Set<number>;
  homNay: string;
};
type TrangThaiDoc = { isError: boolean; data?: unknown };
const docDuoc = (query: TrangThaiDoc) => !query.isError && query.data !== undefined;
const chuaDoc = (query: { isError: boolean }) => query.isError ? "Chưa đọc được" : "Đang đọc…";
type Loc = "tat-ca" | "co-di-lam" | "chua-tick" | "can-chu-y";

/** Số việc chưa xong đã quá hạn của từng người (ADR-172 điểm 3, 5); undefined khi chưa đọc được việc. */
export function quaHanTheoNguoi(viec: DuLieu["viec"], now: Date) {
  if (!docDuoc(viec)) return undefined;
  const dem = new Map<number, number>();
  for (const t of viec.data!.assigned_tasks) {
    if (t.hidden_at === null && trangThaiViec(t, now) === "Quá hạn") dem.set(t.assignee_person_id, (dem.get(t.assignee_person_id) ?? 0) + 1);
  }
  return dem;
}

// NV2-02 (ADR-172): bốn ô lọc thay bốn thẻ số, ba dạng xem, mỗi người một dòng; nhãn chỉ khi có chuyện.
export function NguoiLamNhanVien({ hoSo, cong, daoTao, taiKhoan, viec, oCong, canHoc, homNay, chon, duongHoSo, mo }: DuLieu & {
  chon?: number; duongHoSo: (id: number) => string; mo: (url: string) => void;
}) {
  const id = useId();
  const [loc, setLoc] = useState<Loc>("tat-ca");
  const [dang, setDang] = useState<DangXem>("danh-sach");
  const [thongBao, bao] = useState("");
  const profiles = hoSo.data?.staff_profiles;
  const accounts = taiKhoan.data?.accounts;
  const quaHan = quaHanTheoNguoi(viec, new Date());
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
    const nhan: string[] = [];
    const n = quaHan?.get(p.person_id) ?? 0;
    if (n) nhan.push(`${n} việc quá hạn`);
    if (docDuoc(daoTao) && canHoc.has(p.person_id)) nhan.push("Cần đào tạo");
    if (account?.status === "khoa") nhan.push("Đã khoá");
    if (!o && homNayHuy?.some((c) => c.worker_person_id === p.person_id)) nhan.push("Ô công đã huỷ");
    const congChu = !coCong ? chuaDoc(cong) : o ? o.arrived_at ? `✓ ${gioVietNam(o.arrived_at)}` : "Có" : "Chưa tick";
    return { p, vai, nhan, congChu, o };
  });
  const xem = (p: HoSo) => <a href={duongHoSo(p.person_id)} aria-label={`Xem hồ sơ ${p.display_name}`}
    aria-current={chon === p.person_id ? "true" : undefined} className={`${lienKetCham} min-w-0 font-medium break-words underline-offset-4 hover:underline`}
    onClick={(event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); mo(duongHoSo(p.person_id));
    }}>{p.display_name}</a>;
  return <section aria-labelledby={id} data-component="DanhSachNhanVien" className="min-w-0 space-y-3">
    <h2 id={id} className={`text-xl font-semibold ${leChu}`}>Người làm</h2>
    <BoChonLocCham nhan="Lọc người làm" className={`flex flex-wrap gap-2 ${leChu}`} dangChon={dangLoc} chon={(ma) => setLoc(ma as Loc)}
      cacMuc={cacLoc.map((l) => ({ ma: l.ma, disabled: !l.f, ten: <>{l.ten} <span className="tabular-nums">{l.so ?? "–"}</span></> }))} />
    <p className={`text-sm text-muted-foreground ${leChu}`}>
      {profiles && (docDuoc(taiKhoan)
        ? `Vai: ${[...vaiTram.filter((v) => demVai.has(v.ma)).map((v) => `${v.ten}: ${demVai.get(v.ma)}`), `Chưa có tài khoản: ${demVai.get(null) ?? 0}`].join(" · ")}`
        : `Vai: ${chuaDoc(taiKhoan)}`)}
      {profiles && <br />}Ô công do chủ quán tick, không phải số người đang ở quán.
    </p>
    {thongBao && <p role="status" className={leChu}>{thongBao}</p>}
    <ChuyenDangXem nhan="Dạng xem người làm" dangChon={dang} chon={setDang} className={leChu} />
    {!profiles && <p role="status" className={leChu}>{hoSo.isError ? "Chưa đọc được danh sách nhân viên." : "Đang đọc danh sách nhân viên…"}</p>}
    {profiles?.length === 0 && <p className={leChu}>Chưa có người làm nào.</p>}
    {profiles && profiles.length > 0 && ds?.length === 0 && <p className={leChu}>Không có ai trong nhóm này.</p>}
    {!!ds?.length && <ul aria-label="Danh sách nhân viên" data-dang={dang}
      className={dang === "the" ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3" : "divide-y border-y"}>
      {ds.map(({ p, vai, nhan, congChu, o }) => <li key={p.person_id} data-person={p.person_id}
        className={`${dang === "the" ? `${theSatMep} rounded-lg border p-3` : "px-4 py-2"} ${chon === p.person_id ? "bg-muted/50" : ""}`}>
        <div className="flex items-center gap-3">
          {dang !== "gon" && <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-muted font-semibold">{p.display_name.slice(0, 1)}</span>}
          <div className="min-w-0 flex-1">
            {xem(p)}
            {dang !== "gon" && <p className="text-sm text-muted-foreground">{vai}</p>}
            {nhan.length > 0 && <ul aria-label={`Cần chú ý · ${p.display_name}`} className="mt-1 flex flex-wrap gap-1">
              {nhan.map((t) => <li key={t}><Badge variant="outline">{t}</Badge></li>)}</ul>}
          </div>
          {coCong ? <NutOCong nguoi={p} o={o} ngay={homNay} homNay={homNay} bao={bao} chu={o ? congChu : "Tick"}
            nhan={o ? `Ô công hôm nay ${p.display_name}: ${congChu}` : `Tick có đi làm ${p.display_name} hôm nay`} />
            : <span className="shrink-0 text-sm">{congChu}</span>}
        </div>
      </li>)}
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

export function HoSoNhanVien({ nguoi, taiKhoan, homNay, dong }: ChiTiet & { dong: () => void }) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [nguoi.person_id]);
  return <section aria-labelledby={id}><Card className={theSatMep}><CardContent className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id={id} ref={heading} tabIndex={-1} className="min-w-0 break-words text-xl font-semibold">{nguoi.display_name}</h2>
      <Button variant="outline" onClick={dong}>Đóng hồ sơ</Button>
    </div>
    <ThongTinNhanVien nguoi={nguoi} taiKhoan={taiKhoan} homNay={homNay} />
    <SuaNgayBatDau key={nguoi.person_id} nguoi={nguoi} />
    <ChamCongThang nguoi={nguoi} />
    <DanhGiaChuQuan worker_person_id={nguoi.person_id} />
    <SoMayDem worker_person_id={nguoi.person_id} />
    <TienCong nguoi={nguoi.person_id} />
    <ViecDuocGiao nguoi={nguoi.person_id} />
    <DaoTaoNguoi nguoi={nguoi.person_id} />
    <GhiChuChuQuan worker_person_id={nguoi.person_id} />
  </CardContent></Card></section>;
}
