"use client";
// TQ-11: nguyên liệu trong kỳ và gợi ý cần mua. Mọi con số (lượng, số còn, ước tính, lượng gợi ý, đơn giá, ước tiền) là số
// backend trả (ADR-149 điểm 6–8, I-025): trình duyệt không tính, không cộng tiền các dòng. Gợi ý luôn kèm nhãn *gợi ý, chủ quán
// quyết*; null ⇒ chưa tính được / chưa có giá, không đoán. Ô số ngày muốn đủ ghi qua một hộp thoại có lý do (khuôn P4-05).

import { useId, useRef, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ThanhHanhDongDay } from "@/components/shared/thanh-hanh-dong-day";
import type { components } from "@/lib/api/schema";

import { loiDatSoNgay, useDatSoNgay } from "./du-lieu-tong-ket-ky";
import { dinhDangTien, khoiCanChuY, KhoiKy } from "./khoi-doanh-thu-ky";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

type TongKet = components["schemas"]["OwnerPeriodSummary"];
type Thu = TongKet["supply"][number];

// Chuỗi thập phân backend ("0.8") chỉ đổi dấu chấm sang dấu phẩy, không đổi thành số.
function soThapPhan(chuoi: string) { return chuoi.replace(".", ","); }
function luong(chuoi: string, donVi: string | null) { return donVi ? `${soThapPhan(chuoi)} ${donVi}` : soThapPhan(chuoi); }

function uocTinh(thu: Thu): string {
  switch (thu.usage_estimate.status) {
    case "ready": return `Khoảng ${soThapPhan(thu.usage_estimate.days_left ?? "")} ngày`;
    case "out_by_ledger": return "Hết theo sổ";
    case "no_usage": return "Chưa ghi ngày dùng";
    case "zero_usage": return "Chưa tính được (dùng 0)";
  }
}

export function KhoiNguyenLieuKy({ data }: { data: TongKet }) {
  return <div className="grid gap-4">
    <KhoiKy id="ky-nguyen-lieu" ten="Nguyên liệu trong kỳ">
      {data.supply.length === 0 ? <p>Chưa có nguyên liệu nào đang dùng.</p> : <Table className="min-w-[36rem] [&_td]:px-2 [&_td]:py-1 [&_th]:px-2 [&_th]:py-1">
          <TableHeader><TableRow className="text-left">
            <TableHead scope="col">Nguyên liệu</TableHead><TableHead scope="col">Đã nhập trong kỳ</TableHead><TableHead scope="col">Đã dùng trong kỳ</TableHead>
            <TableHead scope="col">Số còn</TableHead><TableHead scope="col">Ước tính còn dùng</TableHead><TableHead scope="col">Nhắc</TableHead>
          </TableRow></TableHeader>
          <TableBody>{data.supply.map((thu) => <TableRow key={thu.supply_item_id}>
            <TableHead scope="row" className="text-left font-normal">{thu.name}</TableHead>
            <TableCell>{luong(thu.purchased_in_period, thu.purchase_unit)}</TableCell>
            <TableCell>{luong(thu.used_in_period, thu.purchase_unit)}</TableCell>
            <TableCell>{luong(thu.balance, thu.purchase_unit)}</TableCell>
            <TableCell>{uocTinh(thu)}</TableCell>
            <TableCell className={thu.check_reminder ? "font-medium text-destructive" : undefined}>{thu.check_reminder ? "Nhắc POS kiểm tra" : ""}</TableCell>
          </TableRow>)}</TableBody>
        </Table>}
      <p className="text-sm text-muted-foreground">Số còn và ước tính tính tới hôm nay, không đổi theo kỳ đang xem.</p>
    </KhoiKy>
    <KhoiKy id="ky-can-mua" ten="Cần mua thêm" canChuY={khoiCanChuY(data).has("ky-can-mua")}>
      <p className="text-sm font-medium">Gợi ý, chủ quán quyết.</p>
      {data.supply.length === 0 ? <p>Chưa có nguyên liệu nào đang dùng.</p> : <CanMua data={data} />}
    </KhoiKy>
  </div>;
}

// TQ-13, lời chủ repo 2026-12-04 *"Chỉ hiện thứ cần mua"*: gợi ý "0" là đã đủ, gom vào mục *Xem các thứ đã đủ* đóng sẵn;
// null (chưa tính được) chưa biết là đủ nên hiện thẳng; thứ R3 nhắc luôn hiện thẳng. Chỉ so chuỗi backend, không tính.
function daDu(thu: Thu, r3: Set<number>) { return thu.suggested_quantity === "0" && !r3.has(thu.supply_item_id); }

function CanMua({ data }: { data: TongKet }) {
  const r3 = new Set(data.proposals.filter((p) => p.rule_code === "R3").flatMap((p) => p.params.supply_item_ids));
  const canMua = data.supply.filter((thu) => !daDu(thu, r3));
  const du = data.supply.filter((thu) => daDu(thu, r3));
  return <>
    {canMua.length === 0 ? <p>Chưa cần mua thêm thứ nào.</p>
      : <ul aria-label="Thứ cần mua" className="space-y-3">{canMua.map((thu) => <MucCanMua key={thu.supply_item_id} thu={thu} />)}</ul>}
    {du.length > 0 && <details className="space-y-3">
      <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">Xem các thứ đã đủ ({du.length})</summary>
      <ul aria-label="Thứ đã đủ" className="space-y-3">{du.map((thu) => <MucCanMua key={thu.supply_item_id} thu={thu} />)}</ul>
    </details>}
  </>;
}

function MucCanMua({ thu }: { thu: Thu }) {
  return <li className="space-y-1">
    <p className="font-medium">{thu.name}</p>
    <p>Muốn đủ {thu.target_days} ngày{thu.target_days_is_default ? " (mặc định)" : ""}</p>
    <p>Lượng gợi ý: {thu.suggested_quantity === null ? "Chưa tính được" : luong(thu.suggested_quantity, thu.purchase_unit)}
      {" · "}<span className="text-muted-foreground">gợi ý, chủ quán quyết</span></p>
    <p>Ước tiền: {thu.estimated_cost_vnd !== null ? dinhDangTien(thu.estimated_cost_vnd)
      : thu.unit_price_vnd === null ? "Chưa có giá" : "Chưa tính được"}
      {thu.unit_price_vnd !== null && ` (giá mua gần nhất ${dinhDangTien(thu.unit_price_vnd)}${thu.purchase_unit ? `/${thu.purchase_unit}` : ""})`}</p>
    <HopThoaiSoNgay thu={thu} />
  </li>;
}

const schema = z.object({
  so: z.string(),
  reason: z.string().trim().min(1, "Nhập lý do."),
});

// Hai nút gửi: *Lưu* gửi số đã nhập, *Về mặc định* gửi null. Một lần bấm một lời gọi; mất phản hồi báo chưa rõ, không gửi lại.
function HopThoaiSoNgay({ thu }: { thu: Thu }) {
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
          setDaLuu(macDinh ? `Đã đưa ${thu.name} về số ngày mặc định.` : `Đã đặt ${thu.name} muốn đủ ${so.trim()} ngày.`);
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
      <DialogTrigger asChild><Button variant="outline" className="min-h-11" aria-label={`Đặt số ngày muốn đủ ${thu.name}`}>Đặt số ngày muốn đủ</Button></DialogTrigger>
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
