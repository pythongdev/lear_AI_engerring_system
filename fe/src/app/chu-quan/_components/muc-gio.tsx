"use client";
// TQ3-22 (ADR-182 điểm 3): mức tiền công mỗi giờ của một người, có ngày hiệu lực. Đặt mức mới không đổi gợi ý của ngày trước ngày
// hiệu lực; sửa số hay bỏ một mức thì có lý do và vết.

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { tien } from "@/components/shared/dong-mon-da-ghi";
import type { ApiFailure } from "@/lib/api/client";

import { loiMucGio, mucCuaNgay, useBoMucGio, useDatMucGio, useMucGio, useSuaMucGio, type MucGio } from "./du-lieu-cong-ngay";
import { FormMenu, chuMenu } from "./form-menu";
import { baoDaGhi, oLoiChamCong } from "./nhan-vien-cham-cong-du-lieu";
import { DangGhiNhanVien, ONhapNhanVien } from "./nhan-vien-cham-cong-form";
import { NganFormNhanVien } from "./nhan-vien-danh-gia-chung";
import { ngayHien } from "./nhan-vien-hien-thi";
import { TrangThaiDocNhanVien } from "./nhan-vien-tien-cong-trang-thai";

type Bao = (chu: string) => void;
const soDong = (chu: string) => { const gon = chu.replace(/[.\s]/g, ""); return /^\d{1,10}$/.test(gon) ? Number(gon) : 0; };
const oTien = z.string().refine((v) => soDong(v) >= 1 && soDong(v) <= 1_000_000_000, "Nhập số tiền là số nguyên lớn hơn 0, không quá 1 tỷ đồng.");
const lyDo = chuMenu.max(500, "Nhập tối đa 500 ký tự.");
// Trùng ngày hiệu lực là lỗi của ô ngày; hợp đồng trả mã, không kèm field.
const oLoiMuc = (f: ApiFailure) => f.kind === "rejected" && f.code === "hourly_rate_exists" ? "effective_date" : oLoiChamCong(f);

/** Nút đặt một mức mới; mặc định có hiệu lực từ `ngay`. */
export function NutDatMuc({ nguoi, ten, ngay, bao }: { nguoi: number; ten: string; ngay: string; bao: Bao }) {
  const luu = useDatMucGio();
  const nhan = `Đặt mức mỗi giờ của ${ten}`;
  return <NganFormNhanVien ten={nhan} nut="Đặt mức mỗi giờ" ban={luu.isPending}>{(dong) =>
    <FormDatMuc nguoi={nguoi} ten={nhan} cua={ten} ngay={ngay} luu={luu} bao={bao} dong={dong} />}</NganFormNhanVien>;
}
const schemaDat = z.object({ amount_vnd: oTien, effective_date: z.string().min(1, "Chọn ngày hiệu lực.") });
function FormDatMuc({ nguoi, ten, cua, ngay, luu, bao, dong }: {
  nguoi: number; ten: string; cua: string; ngay: string; luu: ReturnType<typeof useDatMucGio>; bao: Bao; dong: () => void;
}) {
  const form = useForm<z.infer<typeof schemaDat>>({ resolver: zodResolver(schemaDat), defaultValues: { amount_vnd: "", effective_date: ngay } });
  return <FormMenu form={form} ten={ten} nut="Lưu mức" trongNgan cacO={["amount_vnd", "effective_date"]} loi={loiMucGio} oLoi={oLoiMuc}
    dong={dong} daLuu={dong} gui={async (v) => {
      const { ketQua, daDocLai } = await luu.mutateAsync({ worker_person_id: nguoi, effective_date: v.effective_date, amount_vnd: soDong(v.amount_vnd) });
      if (ketQua.ok) bao(baoDaGhi(daDocLai, `Đã đặt mức ${tien(ketQua.data.amount_vnd)} mỗi giờ của ${cua} từ ${ngayHien(ketQua.data.effective_date)}.`));
      return ketQua;
    }}>
    <ONhapNhanVien form={form} o="amount_vnd" nhan="Mức mỗi giờ (đồng)" type="text" />
    <ONhapNhanVien form={form} o="effective_date" nhan="Hiệu lực từ ngày" type="date" />
    <p className="text-sm text-muted-foreground">Ngày trước ngày hiệu lực giữ mức cũ.</p>
    <DangGhiNhanVien ban={luu.isPending} />
  </FormMenu>;
}

const schemaSua = z.object({ amount_vnd: oTien, reason: lyDo });
function SuaMuc({ m, bao }: { m: MucGio; bao: Bao }) {
  const luu = useSuaMucGio(m.hourly_rate_id);
  const ten = `Sửa mức từ ${ngayHien(m.effective_date)}`;
  return <NganFormNhanVien ten={ten} nut="Sửa" ban={luu.isPending}>{(dong) => <FormSua ten={ten} m={m} luu={luu} bao={bao} dong={dong} />}</NganFormNhanVien>;
}
function FormSua({ ten, m, luu, bao, dong }: { ten: string; m: MucGio; luu: ReturnType<typeof useSuaMucGio>; bao: Bao; dong: () => void }) {
  const form = useForm<z.infer<typeof schemaSua>>({ resolver: zodResolver(schemaSua), defaultValues: { amount_vnd: String(m.amount_vnd), reason: "" } });
  return <FormMenu form={form} ten={ten} nut="Lưu sửa" trongNgan cacO={["amount_vnd", "reason"]} loi={loiMucGio} oLoi={oLoiMuc}
    dong={dong} daLuu={dong} gui={async (v) => {
      const { ketQua, daDocLai } = await luu.mutateAsync({ amount_vnd: soDong(v.amount_vnd), reason: v.reason });
      if (ketQua.ok) bao(baoDaGhi(daDocLai, "Đã sửa mức mỗi giờ."));
      return ketQua;
    }}>
    <ONhapNhanVien form={form} o="amount_vnd" nhan="Mức mỗi giờ (đồng)" type="text" />
    <p className="text-sm text-muted-foreground">Sửa số đổi gợi ý của mọi ngày đang dùng mức này. Tăng mức thì đặt mức mới.</p>
    <ONhapNhanVien form={form} o="reason" nhan="Lý do sửa" type="text" />
    <DangGhiNhanVien ban={luu.isPending} />
  </FormMenu>;
}

const schemaBo = z.object({ reason: lyDo });
function BoMuc({ m, bao }: { m: MucGio; bao: Bao }) {
  const luu = useBoMucGio(m.hourly_rate_id);
  const ten = `Bỏ mức từ ${ngayHien(m.effective_date)}`;
  return <NganFormNhanVien ten={ten} nut="Bỏ" ban={luu.isPending}>{(dong) => <FormBo ten={ten} luu={luu} bao={bao} dong={dong} />}</NganFormNhanVien>;
}
function FormBo({ ten, luu, bao, dong }: { ten: string; luu: ReturnType<typeof useBoMucGio>; bao: Bao; dong: () => void }) {
  const form = useForm<z.infer<typeof schemaBo>>({ resolver: zodResolver(schemaBo), defaultValues: { reason: "" } });
  return <FormMenu form={form} ten={ten} nut="Bỏ mức này" nutDong="Giữ lại" trongNgan cacO={["reason"]} loi={loiMucGio} oLoi={oLoiMuc}
    dong={dong} daLuu={dong} gui={async (v) => {
      const { ketQua, daDocLai } = await luu.mutateAsync(v);
      if (ketQua.ok) bao(baoDaGhi(daDocLai, "Đã bỏ mức mỗi giờ."));
      return ketQua;
    }}>
    <ONhapNhanVien form={form} o="reason" nhan="Lý do bỏ" type="text" />
    <DangGhiNhanVien ban={luu.isPending} />
  </FormMenu>;
}

/** Các mức chưa bỏ của một người ở hồ sơ: mới nhất trước, nói mức nào đang dùng, mức nào chưa tới ngày. */
export function MucGioCuaNguoi({ nguoi, ten, homNay, bao }: { nguoi: number; ten: string; homNay: string; bao: Bao }) {
  const q = useMucGio();
  const ds = q.data?.hourly_rates.filter((m) => m.worker_person_id === nguoi) ?? [];
  const dang = mucCuaNgay(ds, nguoi, homNay);
  return <>
    <TrangThaiDocNhanVien query={q} docLai={false} />
    {q.data && (ds.length === 0 ? <p>Chưa đặt mức mỗi giờ, nên máy chưa gợi ý được tiền công.</p>
      : <ul className="divide-y">{ds.map((m) => <li key={m.hourly_rate_id} className="flex min-h-11 flex-wrap items-center justify-between gap-2 py-2">
        <span><span className="block tabular-nums">{tien(m.amount_vnd)} mỗi giờ</span>
          <span className="block text-sm text-muted-foreground">từ {ngayHien(m.effective_date)}{m === dang ? " · đang dùng" : m.effective_date > homNay ? " · chưa tới ngày" : ""}</span></span>
        <span className="flex gap-2"><SuaMuc m={m} bao={bao} /><BoMuc m={m} bao={bao} /></span>
      </li>)}</ul>)}
    <NutDatMuc nguoi={nguoi} ten={ten} ngay={homNay} bao={bao} />
  </>;
}
