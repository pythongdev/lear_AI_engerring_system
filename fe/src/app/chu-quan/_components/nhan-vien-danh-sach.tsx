"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DongDanhSachDiDong, useDuoiSm } from "@/components/shared/dong-danh-sach-di-dong";
import type { ApiFailure } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import type { useGhiNhan } from "./du-lieu-dao-tao";
import { loiNhanVien, nhomTaiKhoan, tenVai, vaiTram, type useCongNhanVien, type useHoSoNhanVien, type useTaiKhoan } from "./du-lieu-nhan-vien";
import { daLamBaoLau, gioVietNam, lienKetCham, ngayHien, type HoSo } from "./nhan-vien-hien-thi";
import { leChu, theSatMep } from "./khung-trang";
import { ChamCongThang } from "./nhan-vien-cham-cong";
import { SuaNgayBatDau } from "./nhan-vien-ngay-bat-dau";
import { DanhGiaChuQuan, DanhGiaGanNhat } from "./nhan-vien-danh-gia";
import { useDanhGiaGanNhat } from "./nhan-vien-danh-gia-du-lieu";
import { GhiChuChuQuan } from "./nhan-vien-ghi-chu";
import { SoMayDem } from "./nhan-vien-so-dem";
import { useViec } from "./du-lieu-giao-viec";
import { TienCong } from "./nhan-vien-tien-cong";
import { OViecNhanVien, ViecDuocGiao } from "./nhan-vien-viec";
import { DaoTaoNguoi } from "./nhan-vien-dao-tao";

type DuLieu = {
  hoSo: ReturnType<typeof useHoSoNhanVien>;
  cong: ReturnType<typeof useCongNhanVien>;
  daoTao: ReturnType<typeof useGhiNhan>;
  taiKhoan: ReturnType<typeof useTaiKhoan>;
  oCong: components["schemas"]["AttendanceDays"]["attendance_days"] | undefined;
  canHoc: Set<number>;
  homNay: string;
};
type TrangThaiDoc = {
  isError: boolean; isPending: boolean; isFetching: boolean; fetchStatus: string;
  error: ApiFailure | null; dataUpdatedAt: number; refetch: () => unknown;
};
const chuaDoc = (query: TrangThaiDoc) => query.isError ? "Chưa đọc được" : "Đang đọc…";

function OSoTong({ ten, query, so, children, baoLoi = true }: {
  ten: string; query: TrangThaiDoc; so: number | undefined; children?: ReactNode; baoLoi?: boolean;
}) {
  const id = useId();
  return <section aria-labelledby={id} className="min-w-0"><Card className={`h-full ${theSatMep}`}><CardContent className="space-y-3">
    <h2 id={id} className="text-sm font-medium">{ten}</h2>
    {query.isError ? <p className="font-semibold">Chưa đọc được</p>
      : so === undefined ? <p role="status">{query.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc…"}</p>
        : <p className="text-3xl font-semibold tabular-nums">{so}</p>}
    {query.isError && baoLoi && <Alert role="alert"><AlertDescription>
      {query.error && <p>{loiNhanVien(query.error, true)}</p>}
      {query.dataUpdatedAt > 0 && <p>Đang giữ bản đọc trước, lúc {new Date(query.dataUpdatedAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}.</p>}
    </AlertDescription></Alert>}
    {!query.isPending && query.isFetching && <p role="status" className="text-sm text-muted-foreground">Đang cập nhật…</p>}
    <div className="text-sm text-muted-foreground">{children}</div>
    {baoLoi && <Button variant="outline" disabled={query.isFetching} onClick={() => { void query.refetch(); }}>Đọc lại</Button>}
  </CardContent></Card></section>;
}

export function TongQuanNhanVien({ hoSo, cong, daoTao, taiKhoan, oCong, canHoc }: DuLieu) {
  const profiles = hoSo.data?.staff_profiles;
  const accounts = taiKhoan.data?.accounts;
  const dangLam = new Map(accounts?.filter((t) => t.status === "hoat_dong").map((t) => [t.person_id, t]));
  const demVai = new Map<string | null, number>();
  for (const p of profiles ?? []) {
    const taiKhoanNguoi = dangLam.get(p.person_id);
    const vai = taiKhoanNguoi ? taiKhoanNguoi.role_code : null;
    demVai.set(vai, (demVai.get(vai) ?? 0) + 1);
  }
  return <section aria-label="Tổng quan nhân viên" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <OSoTong ten="Tổng người làm" query={hoSo} so={profiles?.length}>
      {profiles && !hoSo.isError && (accounts && !taiKhoan.isError
        ? <p>{[...vaiTram.filter((v) => demVai.has(v.ma)).map((v) => `${v.ten}: ${demVai.get(v.ma)}`),
          `Chưa có tài khoản: ${demVai.get(null) ?? 0}`].join(" · ")}</p>
        : <p>Vai: {chuaDoc(taiKhoan)}</p>)}
    </OSoTong>
    <OSoTong ten="Hôm nay có đi làm" query={cong} so={oCong?.length}>
      <p>Ô công do chủ quán tick, không phải số người đang ở quán.</p>
    </OSoTong>
    <OSoTong ten="Tài khoản chờ duyệt" query={taiKhoan} so={accounts?.filter((t) => t.status === "cho_duyet").length} baoLoi={false}>
      <a href="#tai-khoan" className={`${lienKetCham} text-primary underline underline-offset-4`}>Xem tài khoản</a>
    </OSoTong>
    <OSoTong ten="Người cần đào tạo" query={daoTao} so={daoTao.data ? canHoc.size : undefined}>
      <p>Theo ghi nhận đào tạo sống mới nhất.</p>
    </OSoTong>
  </section>;
}

const cotGiua = ["Ngày bắt đầu / đã làm", "Hôm nay có đi làm", "Giờ đến", "Đánh giá gần nhất", "Việc đang giao / quá hạn", "Đào tạo"];

export function DanhSachNhanVien({ hoSo, cong, daoTao, taiKhoan, oCong, canHoc, homNay, chon, duongHoSo, mo }: DuLieu & {
  chon?: number; duongHoSo: (id: number) => string; mo: (url: string) => void;
}) {
  const id = useId();
  const duoiSm = useDuoiSm();
  const viec = useViec();
  const now = new Date();
  const profiles = hoSo.data?.staff_profiles;
  const danhGia = useDanhGiaGanNhat(profiles ?? []);
  const accounts = taiKhoan.data?.accounts;
  // Một nguồn ô cho cả bảng (từ sm) và dòng danh sách (dưới sm, ADR-152 điểm 10): không cột nào chỉ có ở một cách bày.
  const dong = profiles?.map((p, index) => {
    const account = accounts?.find((t) => t.person_id === p.person_id);
    const o = oCong?.find((c) => c.worker_person_id === p.person_id);
    const vai = taiKhoan.isError || !accounts ? chuaDoc(taiKhoan) : tenVai(account?.role_code ?? null) ?? "—";
    const giua: ReactNode[] = [
      <>{ngayHien(p.start_date)}{p.start_date && <span className="block text-sm text-muted-foreground">{daLamBaoLau(p.start_date, homNay)}</span>}</>,
      cong.isError || !oCong ? chuaDoc(cong) : o ? "Có" : "Chưa tick",
      cong.isError || !oCong ? chuaDoc(cong) : o ? o.arrived_at ? gioVietNam(o.arrived_at) : "Không ghi giờ" : "—",
      <DanhGiaGanNhat key="dg" query={danhGia[index]} />,
      <OViecNhanVien key="viec" query={viec} nguoi={p.person_id} now={now} />,
      daoTao.isError || !daoTao.data ? chuaDoc(daoTao) : canHoc.has(p.person_id) ? "Cần đào tạo" : "—",
    ];
    const xem = <a href={duongHoSo(p.person_id)} aria-label={`Xem hồ sơ ${p.display_name}`}
      aria-current={chon === p.person_id ? "true" : undefined} onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); mo(duongHoSo(p.person_id));
      }}>Xem hồ sơ</a>;
    return { p, vai, giua, xem };
  });
  return <section aria-labelledby={id} className="min-w-0 space-y-3">
    <h2 id={id} className={`text-xl font-semibold ${leChu}`}>Danh sách nhân viên</h2>
    {!profiles && <p role="status" className={leChu}>{hoSo.isError ? "Chưa đọc được danh sách nhân viên." : "Đang đọc danh sách nhân viên…"}</p>}
    {profiles?.length === 0 && <p className={leChu}>Chưa có người làm nào.</p>}
    {!!dong?.length && duoiSm && <ul aria-label="Danh sách nhân viên" className="border-y px-3">{dong.map(({ p, vai, giua, xem }) =>
      <DongDanhSachDiDong key={p.person_id} tieuDe={p.display_name} phu={<span className="text-muted-foreground">{vai}</span>}
        className={chon === p.person_id ? "bg-muted/50" : undefined}
        hanhDong={<Button variant="link" asChild className={`${lienKetCham} px-0`}>{xem}</Button>}>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">{cotGiua.map((ten, i) => <div key={ten} className="contents">
          <dt className="text-muted-foreground">{ten}</dt><dd className="min-w-0 break-words">{giua[i]}</dd>
        </div>)}</dl>
      </DongDanhSachDiDong>)}</ul>}
    {!!dong?.length && !duoiSm && <div role="region" aria-label="Danh sách nhân viên, cuộn ngang để xem đủ cột" tabIndex={0}
      className="max-w-full overflow-x-auto rounded-lg border focus-visible:outline-2 focus-visible:outline-ring">
      <Table aria-label="Danh sách nhân viên" className="min-w-[1100px]">
        <TableHeader><TableRow>{["Nhân viên / vai", ...cotGiua, "Thao tác"].map((ten) =>
          <TableHead scope="col" key={ten}>{ten}</TableHead>)}</TableRow></TableHeader>
        <TableBody>{dong.map(({ p, vai, giua, xem }) =>
          <TableRow key={p.person_id} data-state={chon === p.person_id ? "selected" : undefined}>
            <TableCell className="max-w-64 whitespace-normal break-words"><span className="font-medium">{p.display_name}</span>
              <span className="block text-sm text-muted-foreground">{vai}</span></TableCell>
            {giua.map((o, i) => <TableCell key={cotGiua[i]}>{o}</TableCell>)}
            <TableCell><Button variant="link" asChild className={lienKetCham}>{xem}</Button></TableCell>
          </TableRow>)}</TableBody>
      </Table>
    </div>}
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
