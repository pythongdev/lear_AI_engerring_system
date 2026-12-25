"use client";
// Form hai số tối thiểu của ngày bán backend trả (PUT /daily-minimums/{sale_date}). Chốt đồng bộ chặn bấm gửi hai
// lần trước lần render (fe-02 §3); lời từ chối có field gắn đúng ô.

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useRef, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { loiGhi, useLuuToiThieu, type SoToiThieu } from "./du-lieu-tong-quan";

const soNguyen = z.number({ error: "Nhập số nguyên từ 1 trở lên." }).int("Nhập số nguyên.").min(1, "Nhập số từ 1 trở lên.");
const schema = z.object({ minimum_banh: soNguyen, minimum_workers: soNguyen });

/** `coSan`: số đã đặt của đúng ngày ấy; ngày chưa đặt thì ô trống, không lấy số ngày khác. `ten`: tên đọc của form, vì form của hôm nay và của
 * ngày mai có thể cùng mở (HNG-07 A3); `id` của ô cũng riêng từng form vì thế. */
export function FormToiThieu({ ngay, coSan, ten = "Số tối thiểu của ngày" }: { ngay: string; coSan: Partial<SoToiThieu>; ten?: string }) {
  const goc = useId();
  const luu = useLuuToiThieu(ngay);
  const chot = useRef(false);
  const [thongBao, setThongBao] = useState<string | null>(null);
  const form = useForm<SoToiThieu>({
    resolver: zodResolver(schema),
    defaultValues: { minimum_banh: coSan.minimum_banh, minimum_workers: coSan.minimum_workers },
  });

  async function gui(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (chot.current) return;
    chot.current = true;
    try {
      await form.handleSubmit(async (vao) => {
        setThongBao(null);
        const r = await luu.mutateAsync(vao);
        if (r.ok) {
          setThongBao("Đã lưu số tối thiểu.");
          return;
        }
        const message = loiGhi(r.failure);
        if (r.failure.kind === "rejected" && (r.failure.field === "minimum_banh" || r.failure.field === "minimum_workers")) {
          form.setError(r.failure.field, { type: "server", message });
        } else {
          setThongBao(message);
        }
      })(event);
    } finally {
      chot.current = false;
    }
  }

  return (
    <form onSubmit={gui} noValidate className="flex max-w-xl flex-col gap-3" aria-label={ten}>
      {/* T-510 (bản thử 2, chỗ đổi 4): hai ô đứng cạnh nhau; từ 640 px nút không kéo hết bề rộng. */}
      <div className="grid grid-cols-2 items-start gap-3">
      {([ ["minimum_banh", "Số bánh tối thiểu", null], ["minimum_workers", "Số người tối thiểu", "Ít người hơn số này thì khối Người và việc báo thiếu."] ] as const).map(([o, nhan, goiY]) => {
        const loi = form.formState.errors[o]?.message, id = `${goc}-${o}`;
        const moTa = [goiY ? `${id}-goi-y` : null, loi ? `${id}-loi` : null].filter(Boolean).join(" ") || undefined;
        return (
          <Field key={o} data-invalid={loi ? true : undefined}>
            <FieldLabel htmlFor={id}>{nhan}</FieldLabel>
            <Input id={id} type="number" min={1} step={1} className="min-h-11" aria-invalid={loi ? true : undefined}
              aria-describedby={moTa}
              {...form.register(o, { valueAsNumber: true })} />
            {goiY && <FieldDescription id={`${id}-goi-y`}>{goiY}</FieldDescription>}
            {loi && <FieldError id={`${id}-loi`}>{loi}</FieldError>}
          </Field>
        );
      })}
      </div>
      {thongBao && <Alert role="status"><AlertDescription>{thongBao}</AlertDescription></Alert>}
      <Button type="submit" className="min-h-11 w-full sm:w-auto sm:self-start" disabled={form.formState.isSubmitting || luu.isPending}>
        {form.formState.isSubmitting || luu.isPending ? "Đang lưu…" : "Lưu số tối thiểu"}
      </Button>
    </form>
  );
}
