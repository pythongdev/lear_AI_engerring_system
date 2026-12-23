"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { FormMenu } from "./form-menu";
import { NganFormNhanVien } from "./nhan-vien-danh-gia-chung";
import type { HoSo } from "./nhan-vien-hien-thi";
import { baoDaGhi, canDocLaiCong, loiChamCong, oLoiChamCong } from "./nhan-vien-cham-cong-du-lieu";
import { ONhapNhanVien } from "./nhan-vien-cham-cong-form";
import { useSuaNgayBatDau } from "./nhan-vien-ngay-bat-dau-du-lieu";

// Ngăn form (NV2-06): ngày hoặc để trống, backend xét ngày tương lai.
export function SuaNgayBatDau({ nguoi }: { nguoi: HoSo }) {
  const [thongBao, bao] = useState("");
  const luu = useSuaNgayBatDau(nguoi.person_id);
  return <div className="mt-3 space-y-3">
    <NganFormNhanVien ten={`Sửa ngày bắt đầu ${nguoi.display_name}`} nut="Sửa ngày bắt đầu" ban={luu.isPending} moTa={null}>{(dong) =>
      <FormNgayBatDau nguoi={nguoi} luu={luu} bao={bao} dong={dong} />}</NganFormNhanVien>
    {thongBao && <p role="status">{thongBao}</p>}
  </div>;
}
const schema = z.object({ start_date: z.string().regex(/^$|^\d{4}-\d{2}-\d{2}$/, "Nhập ngày hợp lệ.") });
function FormNgayBatDau({ nguoi, luu, bao, dong }: { nguoi: HoSo; luu: ReturnType<typeof useSuaNgayBatDau>; bao: (message: string) => void; dong: () => void }) {
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { start_date: nguoi.start_date ?? "" } });
  return <FormMenu form={form} ten={`Sửa ngày bắt đầu ${nguoi.display_name}`} nut="Lưu" trongNgan cacO={["start_date"]}
    loi={loiChamCong} oLoi={oLoiChamCong} dong={dong} daLuu={dong} gui={async ({ start_date }) => {
      const { ketQua, daDocLai } = await luu.mutateAsync({ start_date: start_date || null });
      if (ketQua.ok) bao(baoDaGhi(daDocLai, "Đã lưu ngày bắt đầu."));
      else if (canDocLaiCong(ketQua.failure)) bao(loiChamCong(ketQua.failure));
      return ketQua;
    }}>
    <ONhapNhanVien form={form} o="start_date" nhan="Ngày bắt đầu" type="date" />
    <Button type="submit" variant="outline" onClick={() => form.setValue("start_date", "")}>Xoá ngày</Button>
  </FormMenu>;
}
