"use client";
// TQ3-22 (ADR-182 điểm 2): ghi giờ thực về trên ô công đã tick. Ghi lần đầu không cần lý do; sửa hay bỏ giờ đã ghi thì phải có.

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button";

import { loiGioVe, useGhiGioVe } from "./du-lieu-cong-ngay";
import { FormMenu, chuMenu } from "./form-menu";
import { baoDaGhi, oLoiChamCong, type OCong } from "./nhan-vien-cham-cong-du-lieu";
import { DangGhiNhanVien, ONhapNhanVien } from "./nhan-vien-cham-cong-form";
import { NganFormNhanVien } from "./nhan-vien-danh-gia-chung";
import { gioVietNam, ngayHien, ngayVietNam } from "./nhan-vien-hien-thi";

const GIO = /^([01]\d|2[0-3]):[0-5]\d$/;
const schemaGhi = z.object({ left_at: z.string().regex(GIO, "Nhập giờ về dạng HH:mm."), reason: z.string() });
const schemaSua = z.object({ left_at: z.string().refine((v) => v === "" || GIO.test(v), "Nhập giờ về dạng HH:mm."),
  reason: chuMenu.max(500, "Nhập tối đa 500 ký tự.") });

/** Nút mở ngăn ghi hay sửa giờ về của một ô công sống. */
export function NutGioVe({ o, ten, bao }: { o: OCong; ten: string; bao: (chu: string) => void }) {
  const luu = useGhiGioVe(o.attendance_day_id);
  const nhan = `${o.left_at ? "Sửa" : "Ghi"} giờ về của ${ten}`;
  return <NganFormNhanVien ten={nhan} nut={o.left_at ? "Sửa giờ về" : "Ghi giờ về"} ban={luu.isPending}
    moTa={`Ngày ${ngayHien(o.work_date)}${o.arrived_at ? ` · đến ${gioVietNam(o.arrived_at)}` : " · chưa ghi giờ đến"}`}>
    {(dong) => <FormGioVe o={o} ten={nhan} luu={luu} bao={bao} dong={dong} />}
  </NganFormNhanVien>;
}

function FormGioVe({ o, ten, luu, bao, dong }: {
  o: OCong; ten: string; luu: ReturnType<typeof useGhiGioVe>; bao: (chu: string) => void; dong: () => void;
}) {
  const cu = o.left_at ? gioVietNam(o.left_at) : "";
  const form = useForm<z.infer<typeof schemaGhi>>({ resolver: zodResolver(cu ? schemaSua : schemaGhi), defaultValues: { left_at: cu, reason: "" } });
  return <FormMenu form={form} ten={ten} nut={cu ? "Lưu sửa" : "Lưu giờ về"} trongNgan cacO={["left_at", "reason"]} loi={loiGioVe} oLoi={oLoiChamCong}
    dong={dong} daLuu={dong} gui={async ({ left_at, reason }) => {
      const { ketQua, daDocLai } = await luu.mutateAsync({ left_at: left_at ? `${o.work_date}T${left_at}:00+07:00` : null, ...(cu ? { reason } : {}) });
      if (ketQua.ok) bao(baoDaGhi(daDocLai, left_at ? `Đã ghi ${o.worker_name} về lúc ${left_at}.` : `Đã bỏ giờ về của ${o.worker_name}.`));
      return ketQua;
    }}>
    <ONhapNhanVien form={form} o="left_at" nhan="Giờ về" type="time" />
    {o.work_date === ngayVietNam(new Date()) && <Button type="button" variant="outline" className="min-h-11"
      onClick={() => form.setValue("left_at", gioVietNam(new Date().toISOString()), { shouldValidate: true })}>Bây giờ</Button>}
    <p className="text-sm text-muted-foreground">Giờ Việt Nam, trong ngày làm.{cu && " Để trống là bỏ giờ đã ghi."}</p>
    {cu && <ONhapNhanVien form={form} o="reason" nhan="Lý do sửa" type="text" />}
    <DangGhiNhanVien ban={luu.isPending} />
  </FormMenu>;
}
