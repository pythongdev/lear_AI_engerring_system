"use client";
// TQ-11: nguyên liệu đã nhập, đã dùng trong kỳ và hộp thoại số ngày muốn đủ (gợi ý mua ở nguyen-lieu-ngay.tsx, TQ3-03). Mọi con số (lượng, số còn, ước tính, lượng gợi ý, đơn giá, ước tiền) là số
// backend trả (ADR-149 điểm 6–8, I-025): trình duyệt không tính, không cộng tiền các dòng. Gợi ý luôn kèm nhãn *gợi ý, chủ quán
// quyết*; null ⇒ chưa tính được / chưa có giá, không đoán. Ô số ngày muốn đủ ghi qua một hộp thoại có lý do (khuôn P4-05).

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ChevronDown, LoaderCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ThanhHanhDongDay } from "@/components/shared/thanh-hanh-dong-day";
import type { components } from "@/lib/api/schema";

import { loiDatSoNgay, useDatSoNgay } from "./du-lieu-tong-ket-ky";
import { theSatMep } from "./khung-trang";

type TongKet = components["schemas"]["OwnerPeriodSummary"];
type Thu = TongKet["supply"][number];

// Chuỗi thập phân backend ("0.8") chỉ đổi dấu chấm sang dấu phẩy, không đổi thành số.
export function soThapPhan(chuoi: string) { return chuoi.replace(".", ","); }
export function luong(chuoi: string, donVi: string | null) { return donVi ? `${soThapPhan(chuoi)} ${donVi}` : soThapPhan(chuoi); }

// TQG-08: ước tính còn dùng viết ngắn để vừa một dòng chữ phụ.
function uocTinh(thu: Thu): string {
  switch (thu.usage_estimate.status) {
    case "ready": return `còn ~${soThapPhan(thu.usage_estimate.days_left ?? "")} ngày`;
    case "out_by_ledger": return "hết theo sổ";
    case "no_usage": return "chưa ghi ngày dùng";
    case "zero_usage": return "chưa tính được (dùng 0)";
  }
}

// TQG-08: khối gập cùng kiểu Lúc này (bản thiết kế `details.list`); id giữ làm neo của đề xuất R3 và dải Cần chú ý.
export function KhoiGap({ id, ten, nhanPhai, moSan = false, canChuY = false, children }: {
  id: string; ten: string; nhanPhai: ReactNode; moSan?: boolean; canChuY?: boolean; children: ReactNode;
}) {
  const idTen = useId();
  return <section id={id} aria-labelledby={idTen} data-can-chu-y={canChuY || undefined} className="min-w-0 scroll-mt-4">
    <details open={moSan || canChuY} className={`group min-w-0 overflow-hidden rounded-xl border bg-card ${theSatMep}`}>
      <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 [&::-webkit-details-marker]:hidden">
        <h3 id={idTen} className="font-semibold">{ten}</h3>
        {canChuY && <Badge variant="destructive">Cần chú ý</Badge>}
        <span className="ml-auto text-sm text-muted-foreground">{nhanPhai}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t">{children}</div>
    </details>
  </section>;
}

export function KhoiNguyenLieuDaDungKy({ data }: { data: TongKet }) {
  return <KhoiGap id="ky-nguyen-lieu" ten="Nguyên liệu trong kỳ" nhanPhai="nhập / dùng">
      {data.supply.length === 0 ? <p className="px-4 py-3 text-sm">Chưa có nguyên liệu nào đang dùng.</p>
        : <ul aria-label="Nguyên liệu đã nhập và đã dùng" className="divide-y">{data.supply.map((thu) => <li key={thu.supply_item_id}
          className="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-0.5 px-4 py-2 text-sm">
          <span className="min-w-0 flex-1 font-medium">{thu.name}</span>
          <span className="whitespace-nowrap tabular-nums">{luong(thu.purchased_in_period, thu.purchase_unit)} / {luong(thu.used_in_period, thu.purchase_unit)}</span>
          <span className="flex w-full flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>Số còn {luong(thu.balance, thu.purchase_unit)} · {uocTinh(thu)}</span>
            {thu.check_reminder && <Badge variant="destructive">Nhắc POS kiểm tra</Badge>}
          </span>
        </li>)}</ul>}
      <p className="px-4 py-2 text-xs text-muted-foreground">Số còn và ước tính tính tới hôm nay, không đổi theo kỳ đang xem.</p>
    </KhoiGap>;
}

const schema = z.object({
  so: z.string(),
  reason: z.string().trim().min(1, "Nhập lý do."),
});

// Hai nút gửi: *Lưu* gửi số đã nhập, *Về mặc định* gửi null. Một lần bấm một lời gọi; mất phản hồi báo chưa rõ, không gửi lại.
// baoLuu: màn nhận lời báo đã lưu khi dòng này có thể đổi nhóm và rời danh sách sau lần đọc lại. chu: chữ ngắn trên nút.
export function HopThoaiSoNgay({ thu, baoLuu, chu = "Đặt số ngày muốn đủ" }: { thu: Thu; baoLuu?: (chu: string) => void; chu?: string }) {
  const [mo, setMo] = useState(false);
  const [thongBao, setThongBao] = useState<string | null>(null);
  const [daLuu, setDaLuu] = useState<string | null>(null);
  const chot = useRef(false);
  const veMacDinh = useRef(false);
  const id = useId();
  const ghi = useDatSoNgay(thu.supply_item_id);
  const form = useForm<{ so: string; reason: string }>({ resolver: zodResolver(schema),
    defaultValues: { so: String(thu.target_days), reason: "" } });
  const ban = form.formState.isSubmitting;

  async function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (chot.current) return;
    chot.current = true;
    try {
      await form.handleSubmit(async ({ so, reason }) => {
        setThongBao(null);
        const macDinh = veMacDinh.current;
        // Hợp đồng: target_days số nguyên dương int32 (SetSupplyItemTargetDays).
        if (!macDinh && !(/^[1-9][0-9]*$/.test(so.trim()) && Number(so.trim()) <= 2147483647)) {
          form.setError("so", { message: "Nhập số nguyên từ 1 trở lên." });
          return;
        }
        const r = await ghi.mutateAsync({ target_days: macDinh ? null : Number(so.trim()), reason });
        if (r.ok) {
          setMo(false);
          (baoLuu ?? setDaLuu)(macDinh ? `Đã đưa ${thu.name} về số ngày mặc định.` : `Đã đặt ${thu.name} muốn đủ ${so.trim()} ngày.`);
          return;
        }
        const message = loiDatSoNgay(r.failure);
        const field = r.failure.kind === "rejected" ? r.failure.field : undefined;
        if (field === "reason") form.setError("reason", { message });
        else if (field === "target_days") form.setError("so", { message });
        else setThongBao(message);
      })(e);
    } finally {
      chot.current = false;
      veMacDinh.current = false;
    }
  }

  return <>
    <Dialog open={mo} onOpenChange={(open) => {
      if (chot.current) return;
      if (open) { form.reset({ so: String(thu.target_days), reason: "" }); setThongBao(null); setDaLuu(null); }
      setMo(open);
    }}>
      <DialogTrigger asChild><Button variant="outline" className="min-h-11" aria-label={`Đặt số ngày muốn đủ ${thu.name}`}>{chu}</Button></DialogTrigger>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-h-none sm:overflow-visible">
        <DialogTitle>Đặt số ngày muốn đủ {thu.name}</DialogTitle>
        <DialogDescription>Lượng gợi ý mua tính để đủ dùng trong số ngày này. Đây là gợi ý, chủ quán quyết.</DialogDescription>
        <form onSubmit={gui} noValidate className="space-y-4">
          <fieldset disabled={ban} className="space-y-3">
            {(["so", "reason"] as const).map((o) => {
              const loi = form.formState.errors[o]?.message;
              return <Field key={o} data-invalid={!!loi}>
                <FieldLabel htmlFor={`${id}-${o}`}>{o === "so" ? "Số ngày muốn đủ" : "Lý do"}</FieldLabel>
                <Input id={`${id}-${o}`} inputMode={o === "so" ? "numeric" : undefined} className="min-h-11" aria-invalid={!!loi}
                  aria-describedby={loi ? `${id}-${o}-loi` : undefined} {...form.register(o)} />
                {loi && <FieldError id={`${id}-${o}-loi`}>{loi}</FieldError>}
              </Field>;
            })}
          </fieldset>
          {thongBao && <p role="alert">{thongBao}</p>}
          <ThanhHanhDongDay nhan="Lưu, về mặc định hoặc huỷ" className="sm:flex-wrap">
            <Button type="submit" disabled={ban} className="min-h-11">{ban && <LoaderCircle aria-hidden className="animate-spin" />}{ban ? "Đang lưu…" : "Lưu"}</Button>
            <Button type="submit" variant="outline" disabled={ban || thu.target_days_is_default} className="min-h-11"
              onClick={() => { veMacDinh.current = true; }}>Về mặc định</Button>
            <Button type="button" variant="outline" disabled={ban} className="min-h-11" onClick={() => setMo(false)}>Huỷ</Button>
          </ThanhHanhDongDay>
        </form>
      </DialogContent>
    </Dialog>
    {daLuu && <p role="status">{daLuu}</p>}
  </>;
}
