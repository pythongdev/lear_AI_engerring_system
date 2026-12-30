"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useRef, useState, type FormEvent } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ChonTram, type MaTram } from "./chon-tram";
import { loiSanPham, oBiTuChoi, useThemThanhPhan, type Mon } from "./du-lieu-san-pham";

const schema = z.object({
  choice: z.string().min(1, "Chọn thành phần."),
  quantity: z.string().refine((v) => /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 2147483647, "Nhập số nguyên từ 1 đến 2147483647."),
  reason: z.string().trim().min(1, "Nhập lý do thêm thành phần."),
  name: z.string().trim(), base_price_vnd: z.string(), takes_filling: z.boolean(), station_codes: z.custom<MaTram[]>(),
}).superRefine((v, ctx) => {
  if (v.choice !== "new") return;
  if (!v.name) ctx.addIssue({ code: "custom", path: ["name"], message: "Nhập tên thành phần." });
  if (!/^\d+$/.test(v.base_price_vnd) || !Number.isSafeInteger(Number(v.base_price_vnd)))
    ctx.addIssue({ code: "custom", path: ["base_price_vnd"], message: "Nhập số nguyên không âm." });
  if (v.station_codes.length === 0) ctx.addIssue({ code: "custom", path: ["station_codes"], message: "Chọn ít nhất một trạm, không thì bếp không thấy việc." });
});
type Values = z.infer<typeof schema>;

export function FormThemThanhPhan({ mon, components }: { mon: Mon; components: Mon["components"] }) {
  const id = useId();
  const luu = useThemThanhPhan(mon.menu_item_id);
  const chot = useRef(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [daLuu, setDaLuu] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: {
    choice: "", quantity: "1", reason: "", name: "", base_price_vnd: "", takes_filling: false, station_codes: [],
  } });
  const moi = useWatch({ control: form.control, name: "choice" }) === "new";
  const ban = form.formState.isSubmitting || luu.isPending;
  async function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (chot.current) return;
    chot.current = true;
    try {
      await form.handleSubmit(async (v) => {
        setLoi(null); setDaLuu(false);
        const chung = { quantity: Number(v.quantity), reason: v.reason };
        const r = await luu.mutateAsync(v.choice === "new" ? { ...chung, component: {
          name: v.name, base_price_vnd: Number(v.base_price_vnd), takes_filling: v.takes_filling,
          station_codes: v.station_codes,
        } } : { ...chung, menu_component_id: Number(v.choice) });
        if (r.ok) { setDaLuu(true); form.reset(); return; }
        let o = oBiTuChoi(r.failure)?.replace(/^component\./, "");
        // Form đã xét sẵn dữ liệu, nên lời từ chối ở ô này là món chưa có chỗ cho khách chọn nhân (SMN-01).
        const message = o === "takes_filling" || o === "menu_component_id" ? "Món chưa có nhóm lựa chọn nào để khách chọn nhân. Gắn nhóm cho món trước." : loiSanPham(r.failure);
        if (r.failure.kind === "rejected" && r.failure.code === "menu_component_name_conflict") o = "name";
        if (o === "menu_component_id") o = "choice";
        if (o && ["choice", "quantity", "reason", "name", "base_price_vnd", "takes_filling", "station_codes"].includes(o))
          form.setError(o as keyof Values, { message });
        else setLoi(message);
      })(e);
    } finally { chot.current = false; }
  }
  function field(o: keyof Values, label: string, control?: React.ReactNode) {
    const message = form.formState.errors[o]?.message;
    return <Field data-invalid={!!message}>
      <FieldLabel htmlFor={`${id}-${o}`}>{label}</FieldLabel>
      {control ?? <Input id={`${id}-${o}`} aria-invalid={!!message} {...form.register(o)} />}
      {message && <FieldError>{message}</FieldError>}
    </Field>;
  }
  return <form aria-label="Thêm thành phần" onSubmit={gui} noValidate className="space-y-3">
    <h2>Thêm thành phần</h2>
    <fieldset disabled={ban} className="space-y-3">
      {field("choice", "Thành phần", <select id={`${id}-choice`} aria-invalid={!!form.formState.errors.choice} {...form.register("choice")}>
        <option value="">Chọn thành phần</option>
        {components.map((c) => <option key={c.menu_component_id} value={c.menu_component_id} disabled={c.station_codes.length === 0}>{c.component_name}{c.station_codes.length === 0 && ", chưa có trạm"}</option>)}
        <option value="new">Tạo thành phần mới</option>
      </select>)}
      {moi && <>
        {field("name", "Tên thành phần mới")}
        {field("base_price_vnd", "Giá gốc (đồng)")}
        {field("takes_filling", "Nhận nhân", <input type="checkbox" id={`${id}-takes_filling`} {...form.register("takes_filling")} />)}
        <Controller control={form.control} name="station_codes" render={({ field: f, fieldState }) =>
          <ChonTram chon={f.value} doi={f.onChange} disabled={ban} loi={fieldState.error?.message} />} />
      </>}
      {field("quantity", "Số lượng thành phần")}
      {field("reason", "Lý do thêm thành phần")}
    </fieldset>
    {loi && <p role="alert">{loi}</p>}
    {daLuu && <p role="status">Đã thêm thành phần.</p>}
    <Button type="submit" className="sp-primary" disabled={ban}>Thêm thành phần</Button>
  </form>;
}
