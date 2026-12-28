"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useRef, useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { useForm, type FieldPath, type FieldValues, type UseFormReturn } from "react-hook-form";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { BoChonLocCham } from "@/components/shared/bo-chon-loc-cham";
import { NganDay } from "@/components/shared/ngan-day";
import { GoogleCuaToi, coGoogleCuaToi } from "@/components/tai-khoan/google-cua-toi";
import { usePhien } from "@/lib/auth/session";
import type { ApiResult } from "@/lib/api/client";
import {
  useTaiKhoan, useNguoi, useDuyet, useTuChoi, useKhoa, useMoLai, useGoGoogleCua, loiNhanVien, loiDuyetLai, oLoiNhanVien, tenVai, vaiTram, nhomTaiKhoan,
  type TaiKhoan, type Nguoi, type Duyet, type MoLai, type TuChoi,
} from "./du-lieu-nhan-vien";
import { FormMenu } from "./form-menu";
import { leChu, theSatMep } from "./khung-trang";
import { OChuNhanVien } from "./nhan-vien-danh-gia-chung";
import { vungCham } from "./nhan-vien-hien-thi";

type Bao = (message: string | null) => void;
type VeDau = () => HTMLElement | null | undefined;
type QTaiKhoan = ReturnType<typeof useTaiKhoan>;
type Sua = "duyet" | "tu-choi" | "khoa" | "mo-lai" | "go-google" | "google-toi" | null;
type KetQua = ApiResult<unknown>;
type Gui<B> = (body: B) => Promise<KetQua>;
const duyetSchema = z.object({
  role_code: z.string().refine((v) => vaiTram.some((vai) => vai.ma === v), "Chọn vai."),
  person_id: z.number().int().positive().optional(),
});
const tuChoiSchema = z.object({ reason: z.string().trim().min(1, "Ghi lý do từ chối.").refine((v) => [...v].length <= 500, "Lý do nhiều nhất 500 chữ.") });
const moLaiSchema = z.object({ temporary_password: z.string().min(8, "Mật khẩu tạm cần ít nhất 8 ký tự.") });
const gioVN = { timeZone: "Asia/Ho_Chi_Minh" };
const ngay = (iso: string) => new Date(iso).toLocaleDateString("vi-VN", gioVN);
const loi = { loi: loiNhanVien, oLoi: oLoiNhanVien, trongNgan: true };

function OChon<T extends FieldValues>({ form, o, nhan, dau, options, so = false }: {
  form: UseFormReturn<T>; o: FieldPath<T>; nhan: string; dau: string; options: { gt: string; ten: string }[]; so?: boolean;
}) {
  const id = useId();
  const sai = form.getFieldState(o, form.formState).error?.message;
  return <Field data-invalid={!!sai}>
    <FieldLabel htmlFor={id}>{nhan}</FieldLabel>
    <select id={id} aria-invalid={!!sai} aria-describedby={sai ? `${id}-loi` : undefined}
      {...form.register(o, so ? { setValueAs: (v: string) => (v === "" ? undefined : Number(v)) } : {})}
      className="h-11 w-full rounded-md border bg-background px-3 text-base">
      <option value="">{dau}</option>
      {options.map((v) => <option key={v.gt} value={v.gt}>{v.ten}</option>)}
    </select>
    {sai && <FieldError id={`${id}-loi`}>{sai}</FieldError>}
  </Field>;
}

function FormDuyet({ t, nguoiTrong, gui, dong, bao }: { t: TaiKhoan; nguoiTrong?: Nguoi[]; gui: Gui<Duyet>; dong: () => void; bao: Bao }) {
  const form = useForm<Duyet>({ resolver: zodResolver(duyetSchema), defaultValues: { role_code: "", person_id: undefined } });
  const lai = t.status === "tu_choi"; // Duyệt lại sau khi từ chối đi cùng form, cùng cửa (ADR-183 điểm 10).
  const viec = lai ? "duyệt lại" : "duyệt";
  return <FormMenu form={form} ten={`${lai ? "Duyệt lại" : "Duyệt"} ${t.display_name}`} nut={`Xác nhận ${viec}`} gui={gui} {...loi} loi={lai ? loiDuyetLai : loiNhanVien}
    cacO={["role_code", "person_id"]} dong={dong} daLuu={() => { bao(`Đã ${viec} ${t.display_name}.`); dong(); }}>
    <OChon form={form} o="role_code" nhan="Vai" dau="Chọn vai" options={vaiTram.map((v) => ({ gt: v.ma, ten: v.ten }))} />
    <OChon form={form} o="person_id" nhan="Người trong quán" so dau={`Tạo người mới: ${t.display_name}`}
      options={(nguoiTrong ?? []).map((p) => ({ gt: String(p.person_id), ten: p.display_name }))} />
    {!nguoiTrong && <p className="text-sm text-muted-foreground">Chưa đọc được danh sách người — chỉ tạo được người mới.</p>}
  </FormMenu>;
}
function FormXacNhan({ ten, nut, gui, dong, daLuu }: {
  ten: string; nut: string; gui: () => Promise<KetQua>; dong: () => void; daLuu: () => void;
}) {
  const form = useForm<Record<string, never>>({ defaultValues: {} });
  return <FormMenu form={form} ten={ten} nut={nut} nutDong="Giữ lại" gui={() => gui()} cacO={[]} dong={dong} daLuu={daLuu} {...loi}>{null}</FormMenu>;
}
function FormTuChoi({ t, gui, dong, bao }: { t: TaiKhoan; gui: Gui<TuChoi>; dong: () => void; bao: Bao }) {
  const form = useForm<TuChoi>({ resolver: zodResolver(tuChoiSchema), defaultValues: { reason: "" } });
  return <FormMenu form={form} ten={`Từ chối ${t.display_name}`} nut="Xác nhận từ chối" nutDong="Giữ lại" gui={gui} {...loi}
    cacO={["reason"]} dong={dong} daLuu={() => { bao(`Đã từ chối ${t.display_name}.`); dong(); }}>
    <OChuNhanVien form={form} o="reason" nhan="Lý do từ chối" />
  </FormMenu>;
}
function FormMoLai({ t, gui, dong, bao }: { t: TaiKhoan; gui: Gui<MoLai>; dong: () => void; bao: Bao }) {
  const id = useId();
  const form = useForm<MoLai>({ resolver: zodResolver(moLaiSchema), defaultValues: { temporary_password: "" } });
  const sai = form.formState.errors.temporary_password?.message;
  return <FormMenu form={form} ten={`Mở lại ${t.display_name}`} nut="Xác nhận mở lại" gui={gui} {...loi}
    cacO={["temporary_password"]} dong={dong} daLuu={() => {
      bao(`Đã mở lại tài khoản ${t.display_name}. Người ấy đăng nhập bằng mật khẩu tạm và phải đổi ngay ở lần đăng nhập ấy.`);
      dong();
    }}>
    <p>Đặt một mật khẩu tạm rồi báo cho {t.display_name}.</p>
    <Field data-invalid={!!sai}>
      <FieldLabel htmlFor={id}>Mật khẩu tạm</FieldLabel>
      <Input id={id} type="password" autoComplete="new-password" aria-invalid={!!sai}
        aria-describedby={sai ? `${id}-loi` : undefined} {...form.register("temporary_password")} />
      {sai && <FieldError id={`${id}-loi`}>{sai}</FieldError>}
    </Field>
  </FormMenu>;
}

// Một ngăn cho một việc trên một tài khoản (NV2-07): form là dialog, hỏi lại là alertdialog; đang gửi thì không đóng được.
function NganViec({ ten, hoi, mo, dong, ban, veDau, children }: {
  ten: string; hoi?: string; mo: boolean; dong: () => void; ban: boolean; veDau: VeDau; children: ReactNode;
}) {
  return <NganDay open={mo} onOpenChange={(open) => { if (!open && !ban) dong(); }} role={hoi ? "alertdialog" : "dialog"}
    tieuDe={ten} moTa={hoi} className={vungCham} focusThay={veDau}>{children}</NganDay>;
}

function DongTaiKhoan({ t, chinhMinh, nguoiTrong, bao, veDau }: {
  t: TaiKhoan; chinhMinh: boolean; nguoiTrong?: Nguoi[]; bao: Bao; veDau: VeDau;
}) {
  const [sua, setSua] = useState<Sua>(null);
  const duyet = useDuyet(t.account_id), tuChoi = useTuChoi(t.account_id), khoa = useKhoa(t.account_id), moLai = useMoLai(t.account_id);
  const goGoogle = useGoGoogleCua(t.account_id);
  const ban = duyet.isPending || tuChoi.isPending || khoa.isPending || moLai.isPending || goGoogle.isPending;
  const dong = () => setSua(null);
  const ten = t.display_name;
  // Trạng thái đã đổi ở máy khác thì đọc lại đưa dòng sang nhóm khác và form mất theo; lời báo phải ở lại ngăn.
  const kiemTra = <B,>(gui: Gui<B>): Gui<B> => async (body) => {
    const r = await gui(body);
    if (!r.ok && r.failure.kind === "rejected" && (r.failure.code.startsWith("account_not_") || r.failure.code === "google_not_linked")) bao(loiNhanVien(r.failure));
    return r;
  };
  const nut = (ma: Exclude<Sua, null>, chu: string, chinh = false) =>
    <Button variant={chinh ? "default" : "outline"} aria-label={`${chu} ${ten}`} onClick={() => { bao(null); setSua(ma); }}>{chu}</Button>;
  const ngan = { dong, ban, veDau };
  return <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
    <div className="min-w-0 flex-1 basis-52">
      <h3 className="font-medium break-words">{ten}</h3>
      <p className="text-sm break-words text-muted-foreground">
        Số điện thoại: {t.phone ?? "Chưa có"} · Gmail: {t.email ?? "Chưa có"}{t.role_code && ` · Vai: ${tenVai(t.role_code)}`}{t.google_linked && " · Đã gắn Google"} · Đăng ký ngày {ngay(t.created_at)}
      </p>
      {t.status === "tu_choi" && <p className="text-sm break-words">{t.rejection_reason ? `Lý do từ chối: ${t.rejection_reason}` : "Không có lý do"}</p>}
    </div>
    <div className="ml-auto flex flex-wrap justify-end gap-2 empty:hidden">
      {t.status === "cho_duyet" && <>{nut("tu-choi", "Từ chối")}{nut("duyet", "Duyệt", true)}</>}
      {t.status === "tu_choi" && nut("duyet", "Duyệt lại")}
      {(t.status === "hoat_dong" || t.status === "khoa") && t.google_linked && !chinhMinh && nut("go-google", "Gỡ Google")}
      {chinhMinh && coGoogleCuaToi(t.google_linked) && nut("google-toi", "Google của tôi")}
      {t.status === "hoat_dong" && !chinhMinh && nut("khoa", "Khoá")}
      {t.status === "khoa" && nut("mo-lai", "Mở lại")}
    </div>
    <NganViec ten={`${t.status === "tu_choi" ? "Duyệt lại" : "Duyệt"} ${ten}`} mo={sua === "duyet"} {...ngan}>
      <FormDuyet t={t} nguoiTrong={nguoiTrong} gui={kiemTra(duyet.mutateAsync)} dong={dong} bao={bao} /></NganViec>
    <NganViec ten={`Từ chối ${ten}`} mo={sua === "tu-choi"} {...ngan}
      hoi={`${ten} sẽ không đăng nhập được; lần đăng ký vẫn được giữ trong danh sách và duyệt lại được. Chỉ chủ quán đọc được lý do.`}>
      <FormTuChoi t={t} gui={kiemTra(tuChoi.mutateAsync)} dong={dong} bao={bao} /></NganViec>
    <NganViec ten={`Khoá ${ten}`} mo={sua === "khoa"} {...ngan}
      hoi={`Mọi phiên đăng nhập của ${ten} kết thúc ngay; tài khoản vẫn ở danh sách và mở lại được.`}>
      <FormXacNhan ten={`Khoá ${ten}`} nut="Xác nhận khoá" gui={() => kiemTra<void>(khoa.mutateAsync)()} dong={dong}
        daLuu={() => { bao(`Đã khoá tài khoản ${ten}.`); dong(); }} /></NganViec>
    <NganViec ten={`Gỡ Google của ${ten}`} mo={sua === "go-google"} {...ngan}
      hoi={`Mọi máy đang mở tài khoản của ${ten} phải đăng nhập lại bằng mật khẩu. Người ấy tự gắn lại Google được.`}>
      <FormXacNhan ten={`Gỡ Google của ${ten}`} nut="Xác nhận gỡ Google" gui={() => kiemTra<void>(goGoogle.mutateAsync)()} dong={dong}
        daLuu={() => { bao(`Đã gỡ Google của ${ten}.`); dong(); }} /></NganViec>
    <NganViec ten="Google của tôi" mo={sua === "google-toi"} {...ngan}><GoogleCuaToi /></NganViec>
    <NganViec ten={`Mở lại ${ten}`} mo={sua === "mo-lai"} {...ngan}>
      <FormMoLai t={t} gui={kiemTra(moLai.mutateAsync)} dong={dong} bao={bao} /></NganViec>
  </li>;
}

// Nhóm chọn một lần lúc ngăn có dữ liệu: duyệt xong người cuối thì vẫn đứng ở *Chờ duyệt* (0), không tự nhảy nhóm.
function CacNhom({ ds, chinhMinh, nguoiTrong, bao, veDau }: {
  ds: TaiKhoan[]; chinhMinh?: number; nguoiTrong?: Nguoi[]; bao: Bao; veDau: VeDau;
}) {
  const [nhom, chon] = useState<string>(() => ds.some((t) => t.status === "cho_duyet") ? "cho_duyet" : "hoat_dong");
  const trong = ds.filter((t) => t.status === nhom);
  return <>
    <BoChonLocCham nhan="Nhóm tài khoản" dangChon={nhom} chon={chon} className="grid grid-cols-4 gap-1 [&_button]:h-auto [&_button]:min-w-0 [&_button]:px-1 [&_button]:py-1"
      cacMuc={nhomTaiKhoan.map((n) => ({ ma: n.status, ten: <span className="flex flex-col leading-5">{n.ten}{" "}
        <span className="text-base tabular-nums">{ds.filter((t) => t.status === n.status).length}</span></span> }))} />
    <section aria-label={nhomTaiKhoan.find((n) => n.status === nhom)!.ten}>
      {trong.length === 0 ? <p>Không có tài khoản nào.</p> : <ul className="divide-y border-y">{trong.map((t) =>
        <DongTaiKhoan key={t.account_id} t={t} chinhMinh={t.person_id !== null && t.person_id === chinhMinh}
          nguoiTrong={nguoiTrong} bao={bao} veDau={veDau} />)}</ul>}
    </section>
  </>;
}

function NoiDungTaiKhoan({ query }: { query: QTaiKhoan }) {
  const nguoi = useNguoi();
  const phien = usePhien();
  const than = useRef<HTMLDivElement>(null);
  const [thongBao, bao] = useState<string | null>(null);
  const data = query.data;
  const chinhMinh = phien.data?.ok ? phien.data.data.person_id : undefined;
  // Gắn được: người chưa có tài khoản và không phải chủ quán — cờ chủ quán không có đường qua màn duyệt (ADR-109 điểm 3).
  const daCo = new Set(data?.accounts.map((t) => t.person_id));
  const nguoiTrong = nguoi.data?.people.filter((p) => !p.is_owner && !daCo.has(p.person_id));
  return <div ref={than} data-component="NganTaiKhoan" className="space-y-3">
    {(query.isPending || phien.isPending) && !query.isError &&
      <p role="status">{query.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc danh sách tài khoản…"}</p>}
    {query.isError && <Alert role="alert"><AlertDescription>Chưa đọc được danh sách tài khoản.
      {data ? ` Đang hiện bản đọc trước, lúc ${new Date(query.dataUpdatedAt).toLocaleTimeString("vi-VN", gioVN)}.` : " Hãy thử lại."}
      {thongBao?.startsWith("Đã ") && " Đã ghi, chưa cập nhật được dữ liệu."}
    </AlertDescription></Alert>}
    {thongBao && <p role="status">{thongBao}</p>}
    {data && !phien.isPending && <CacNhom ds={data.accounts} chinhMinh={chinhMinh} nguoiTrong={nguoiTrong} bao={bao}
      veDau={() => than.current?.querySelector("button")} />}
    {data && !phien.isPending && query.isFetching && <p role="status" className="text-sm text-muted-foreground">Đang đọc lại danh sách tài khoản…</p>}
    <Button variant="outline" disabled={query.isFetching || nguoi.isFetching}
      onClick={() => { void query.refetch(); void nguoi.refetch(); }}>Đọc lại danh sách</Button>
  </div>;
}

/** Dòng *Tài khoản đăng nhập* ở trang chính và ngăn bốn nhóm (NV2-07, ADR-172). Người và phiên chỉ đọc khi mở ngăn. */
export function TaiKhoanNhanVien({ query, mo, datMo, focusThay }: { query: QTaiKhoan; mo: boolean; datMo: (mo: boolean) => void; focusThay?: VeDau }) {
  const id = useId();
  const dem = (s: string) => query.data!.accounts.filter((t) => t.status === s).length;
  return <section aria-labelledby={id} data-component="TaiKhoanNhanVien" className="space-y-3">
    <h2 id={id} className={`text-xl font-semibold ${leChu}`}>Tài khoản đăng nhập</h2>
    <button type="button" aria-haspopup="dialog" onClick={() => datMo(true)}
      className={`flex min-h-16 w-full items-center gap-3 rounded-lg border bg-card px-3 py-2 text-left hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring ${theSatMep} max-sm:border-x-0`}>
      <span className="min-w-0 flex-1"><span className="block font-medium">Duyệt, khoá, mở lại</span>{" "}
        <span className="block text-sm text-muted-foreground">{query.isError ? "Chưa đọc được danh sách tài khoản"
          : query.data ? `${dem("cho_duyet")} chờ duyệt · ${dem("hoat_dong")} đang làm · ${dem("khoa")} đã khoá` : "Đang đọc…"}</span></span>
      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
    </button>
    <NganDay open={mo} onOpenChange={datMo} tieuDe="Tài khoản đăng nhập" focusThay={focusThay}
      className={`sm:max-w-2xl max-sm:h-[92dvh] max-sm:max-h-[92dvh] ${vungCham}`}><NoiDungTaiKhoan query={query} /></NganDay>
  </section>;
}
