"use client";

import { useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { FormMenu } from "./form-menu";
import type { HoSo } from "./nhan-vien-hien-thi";
import { baoDaGhi, canDocLaiCong, loiChamCong, oLoiChamCong } from "./nhan-vien-cham-cong-du-lieu";
import { DangGhiNhanVien, ONhapNhanVien } from "./nhan-vien-cham-cong-form";
import { useSuaNgayBatDau } from "./nhan-vien-ngay-bat-dau-du-lieu";

export function SuaNgayBatDau({ nguoi }: { nguoi: HoSo }) {
  const [mo, setMo] = useState(false);
  const [thongBao, bao] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  return <div className="space-y-3">
    <Button ref={trigger} variant="outline" aria-label={`Sửa ngày bắt đầu ${nguoi.display_name}`} aria-expanded={mo} aria-controls={id}
      disabled={mo} onClick={() => { bao(""); setMo(true); }}>Sửa ngày bắt đầu</Button>
    {thongBao && <p role="status">{thongBao}</p>}
    {mo && <div id={id} className="max-w-md"><FormNgayBatDau nguoi={nguoi} bao={bao} dong={() => { setMo(false); requestAnimationFrame(() => trigger.current?.focus()); }} /></div>}
  </div>;
}
const schema = z.object({ start_date: z.string().regex(/^$|^\d{4}-\d{2}-\d{2}$/, "Nhập ngày hợp lệ.") });
function FormNgayBatDau({ nguoi, bao, dong }: { nguoi: HoSo; bao: (message: string) => void; dong: () => void }) {
  const luu = useSuaNgayBatDau(nguoi.person_id);
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { start_date: nguoi.start_date ?? "" } });
  return <FormMenu form={form} ten={`Sửa ngày bắt đầu ${nguoi.display_name}`} nut="Lưu" cacO={["start_date"]}
    loi={loiChamCong} oLoi={oLoiChamCong} dong={dong} daLuu={dong} gui={async ({ start_date }) => {
      const { ketQua, daDocLai } = await luu.mutateAsync({ start_date: start_date || null });
      if (ketQua.ok) bao(baoDaGhi(daDocLai, "Đã lưu ngày bắt đầu."));
      else if (canDocLaiCong(ketQua.failure)) bao(loiChamCong(ketQua.failure));
      return ketQua;
    }}>
    <ONhapNhanVien form={form} o="start_date" nhan="Ngày bắt đầu" type="date" />
    <Button type="submit" variant="outline" onClick={() => form.setValue("start_date", "")}>Xoá ngày</Button>
    <DangGhiNhanVien ban={luu.isPending} />
  </FormMenu>;
}
