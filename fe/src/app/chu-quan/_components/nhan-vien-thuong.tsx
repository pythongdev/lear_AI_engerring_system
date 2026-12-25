"use client";
// T-563 (ADR-182 điểm 6, 7): ghi và sửa tiền thưởng ở hồ sơ người làm. Két trừ cả khoản ở ngày trả; số ngày chia chỉ đổi cách
// tính lãi từng ngày. Không có nút xoá: sửa có lý do và vết.

import { useId } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Field, FieldLabel } from "@/components/ui/field";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { FormMenu, chuMenu } from "./form-menu";
import { baoDaGhi, loiChamCong, oLoiChamCong, useGhiNhanVien } from "./nhan-vien-cham-cong-du-lieu";
import { DangGhiNhanVien, ONhapNhanVien } from "./nhan-vien-cham-cong-form";
import { NganFormNhanVien } from "./nhan-vien-danh-gia-chung";
import { ngayHien } from "./nhan-vien-hien-thi";

type K = components["schemas"];
type Khoan = K["HolidayBonus"];
type Nguoi = K["WageBook"]["people"][number];
/** Báo kèm ngày trả của khoản, để hồ sơ mở đúng tháng có khoản ấy. */
type Bao = (chu: string, ngayTra: string) => void;

const gon = (chu: string) => chu.replace(/[.\s]/g, "");
const soNguyen = (chu: string) => /^\d+$/.test(gon(chu)) && Number.isSafeInteger(Number(gon(chu))) ? Number(gon(chu)) : 0;
// Số ngày không có dấu phân nhóm: gõ 1.5 là sai, không phải 15.
const soNgay = (chu: string) => /^\d{1,3}$/.test(chu.trim()) ? Number(chu) : 0;
const oKhoan = {
  worker_person_id: z.string(),
  amount_vnd: z.string().refine((v) => soNguyen(v) > 0, "Nhập số tiền là số nguyên lớn hơn 0."),
  paid_date: z.string().min(1, "Chọn ngày trả."),
  spread_days: z.string().refine((v) => v.trim() === "" || (soNgay(v) >= 1 && soNgay(v) <= 366), "Nhập từ 1 tới 366 ngày."),
};
const schemaThem = z.object({ ...oKhoan, reason: z.string() });
const schemaSua = z.object({ ...oKhoan, reason: chuMenu.max(500, "Nhập tối đa 500 ký tự.") });
type Nhap = z.infer<typeof schemaThem>;
const cacO: (keyof Nhap)[] = ["worker_person_id", "amount_vnd", "paid_date", "spread_days", "reason"];
const than = (v: Nhap) => ({ worker_person_id: Number(v.worker_person_id), amount_vnd: soNguyen(v.amount_vnd),
  paid_date: v.paid_date, spread_days: soNgay(v.spread_days) || 1 });

const loiGhiThuong = (f: ApiFailure) => f.kind !== "rejected"
  ? "Chưa rõ kết quả. Hãy mở tháng của ngày trả để xem khoản đã có chưa, trước khi ghi lại." : f.code === "sale_day_reconciled"
  ? "Ngày trả này đã đối soát két nên không ghi thêm được. Hãy chọn ngày trả khác." : loiThuong(f);
export function loiThuong(f: ApiFailure): string {
  if (f.kind !== "rejected") return loiChamCong(f);
  switch (f.code) {
    case "sale_day_reconciled": return "Ngày trả cũ hoặc mới đã đối soát két, nên không đổi được số tiền và ngày trả. Số ngày chia vẫn đổi được.";
    case "holiday_bonus_not_found": return "Không tìm thấy khoản thưởng này. Đã yêu cầu đọc lại.";
    case "invalid_request":
      if (f.field === "paid_date") return "Ngày trả chưa hợp lệ, hoặc ở sau hôm nay.";
      if (f.field === "amount_vnd") return "Số tiền chưa hợp lệ.";
      if (f.field === "spread_days") return "Nhập từ 1 tới 366 ngày.";
      if (f.field === "reason") return "Nhập lý do, tối đa 500 ký tự.";
      return loiChamCong(f);
    default: return loiChamCong(f);
  }
}

function CacO({ form }: { form: UseFormReturn<Nhap> }) {
  return <>
    <ONhapNhanVien form={form} o="amount_vnd" nhan="Số tiền thưởng (đồng)" type="text" />
    <ONhapNhanVien form={form} o="paid_date" nhan="Ngày trả" type="date" />
    <ONhapNhanVien form={form} o="spread_days" nhan="Chia mấy ngày" type="text" />
    <p className="text-sm text-muted-foreground">Két trừ cả khoản ở ngày trả. Chia ngày chỉ để tính lãi từng ngày; để trống là 1.</p>
  </>;
}

export function ThemThuong({ nguoi, homNay, bao }: { nguoi: number; homNay: string; bao: Bao }) {
  const api = useApi();
  const luu = useGhiNhanVien("staff-payments", (body: K["WriteHolidayBonus"]) => call(api.POST("/holiday-bonuses", { body })));
  return <NganFormNhanVien ten="Ghi tiền thưởng" nut="Ghi tiền thưởng" ban={luu.isPending}>{(dong) =>
    <FormThuong schema={schemaThem} ten="Ghi tiền thưởng" nut="Lưu tiền thưởng" ban={luu.isPending} dong={dong}
      dau={{ worker_person_id: String(nguoi), amount_vnd: "", paid_date: homNay, spread_days: "1", reason: "" }}
      gui={async (v) => {
        const { ketQua, daDocLai } = await luu.mutateAsync(than(v));
        if (ketQua.ok) bao(baoDaGhi(daDocLai, `Đã ghi thưởng ${ketQua.data.amount_vnd.toLocaleString("vi-VN")} đ, trả ngày ${ngayHien(ketQua.data.paid_date)}.`), ketQua.data.paid_date);
        return ketQua;
      }} />
  }</NganFormNhanVien>;
}

export function SuaThuong({ khoan, nguoi, nhom, bao }: { khoan: Khoan; nguoi: number; nhom: Nguoi[]; bao: Bao }) {
  const api = useApi();
  const luu = useGhiNhanVien("staff-payments", (body: K["UpdateHolidayBonus"]) => call(api.PUT("/holiday-bonuses/{holiday_bonus_id}", {
    params: { path: { holiday_bonus_id: khoan.holiday_bonus_id } }, body,
  })));
  const ten = `Sửa thưởng ${khoan.amount_vnd.toLocaleString("vi-VN")} đ ngày ${ngayHien(khoan.paid_date)}`;
  return <NganFormNhanVien ten={ten} nut="Sửa" ban={luu.isPending}>{(dong) =>
    <FormThuong schema={schemaSua} ten={ten} nut="Lưu sửa" ban={luu.isPending} dong={dong} nhom={nhom}
      dau={{ worker_person_id: String(nguoi), amount_vnd: String(khoan.amount_vnd), paid_date: khoan.paid_date,
        spread_days: String(khoan.spread_days), reason: "" }}
      gui={async (v) => {
        const { ketQua, daDocLai } = await luu.mutateAsync({ ...than(v), reason: v.reason });
        if (ketQua.ok) bao(baoDaGhi(daDocLai, "Đã sửa khoản thưởng."), ketQua.data.paid_date);
        return ketQua;
      }} />
  }</NganFormNhanVien>;
}

function FormThuong({ schema, dau, nhom, ten, nut, ban, dong, gui }: {
  schema: typeof schemaThem | typeof schemaSua; dau: Nhap; nhom?: Nguoi[]; ten: string; nut: string; ban: boolean; dong: () => void;
  gui: Parameters<typeof FormMenu<Nhap, Khoan>>[0]["gui"];
}) {
  const id = useId();
  const form = useForm<Nhap>({ resolver: zodResolver(schema), defaultValues: dau });
  return <FormMenu form={form} ten={ten} nut={nut} trongNgan cacO={cacO} loi={nhom ? loiThuong : loiGhiThuong} oLoi={oLoiChamCong}
    dong={dong} daLuu={dong} gui={gui}>
    {nhom && nhom.length > 0 && <Field>
      <FieldLabel htmlFor={id}>Thưởng cho</FieldLabel>
      <select id={id} {...form.register("worker_person_id")} className="w-full rounded-md border bg-background px-3 text-base">
        {nhom.map((p) => <option key={p.person_id} value={p.person_id}>{p.display_name}</option>)}
      </select>
    </Field>}
    <CacO form={form} />
    {nhom && <ONhapNhanVien form={form} o="reason" nhan="Lý do sửa" type="text" />}
    <DangGhiNhanVien ban={ban} />
  </FormMenu>;
}
