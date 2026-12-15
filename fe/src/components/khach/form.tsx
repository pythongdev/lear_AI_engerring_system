"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useRef, useState, type ReactNode } from "react";
import { useForm, type DefaultValues, type FieldPath, type FieldValues } from "react-hook-form";
import { z } from "zod";
import { Bao, NutGui, Truong } from "@/components/tai-khoan/khung-form";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import type { ApiResult } from "@/lib/api/client";
import { loiTaiKhoan } from "@/lib/auth/messages";
import { hetPhien, useChuyenDangNhap } from "@/lib/khach/session";

// nhom: các ô liền nhau cùng nhom vào một FieldSet, nhom là chữ của legend (T-495).
export type O<T extends FieldValues> = { name: FieldPath<T>; label: string; type?: string; autoComplete?: string; nhom?: string };
export function FormKhach<T extends FieldValues>({ schema, defaults, fields, submit, success, label, protectedForm = false }: {
  schema: z.ZodType<T, T>; defaults: DefaultValues<T>; fields: O<T>[];
  submit: (v: T) => Promise<ApiResult<unknown>>; success: () => Promise<string | void> | string | void;
  label: string; protectedForm?: boolean;
}) {
  const form = useForm<T>({ resolver: zodResolver(schema), defaultValues: defaults });
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [redirect, setRedirect] = useState(false);
  const [notice, setNotice] = useState<{ loai: "tin" | "loi"; text: string } | null>(null);
  const [hienMatKhau, setHienMatKhau] = useState(false);
  const idHien = useId();
  useChuyenDangNhap(redirect);
  const gui = async (v: T) => {
    if (lock.current) return;
    lock.current = true; setBusy(true); setNotice(null);
    try {
      const r = await submit(v);
      if (!r.ok) {
        if (protectedForm && hetPhien(r.failure)) { setRedirect(true); return; }
        const text = loiTaiKhoan(r.failure);
        const field = r.failure.kind === "rejected" ? r.failure.field : undefined;
        if (field && fields.some((f) => f.name === field)) {
          form.setError(field as FieldPath<T>, { message: text });
        }
        setNotice({ loai: "loi", text }); return;
      }
      const text = await success();
      if (text) setNotice({ loai: "tin", text });
    } finally { lock.current = false; setBusy(false); }
  };
  const coMatKhau = fields.some((f) => f.type === "password");
  const o = (f: O<T>): ReactNode => <Truong key={f.name} id={f.name} nhan={f.label}
    type={f.type === "password" && hienMatKhau ? "text" : f.type} autoComplete={f.autoComplete}
    loi={form.getFieldState(f.name, form.formState).error?.message} {...form.register(f.name)} />;
  return <form onSubmit={(event) => { void form.handleSubmit(gui)(event); }} noValidate className="space-y-4">
    {nhomLai(fields).map((g) => g.nhom
      ? <FieldSet key={g.o[0].name} className="kh-nhom"><FieldLegend variant="label">{g.nhom}</FieldLegend>{g.o.map(o)}</FieldSet>
      : g.o.map(o))}
    {coMatKhau && <div className="flex min-h-11 items-center gap-3">
      <Checkbox id={idHien} checked={hienMatKhau} onCheckedChange={(v) => setHienMatKhau(v === true)} />
      <label htmlFor={idHien} className="flex min-h-11 flex-1 cursor-pointer items-center text-sm">Hiện mật khẩu</label>
    </div>}
    {notice && <Bao loai={notice.loai}>{notice.text}</Bao>}
    <NutGui dangGui={busy}>{label}</NutGui>
  </form>;
}
function nhomLai<T extends FieldValues>(fields: O<T>[]) {
  const ra: { nhom?: string; o: O<T>[] }[] = [];
  for (const f of fields) {
    const cuoi = ra.at(-1);
    if (f.nhom && cuoi?.nhom === f.nhom) cuoi.o.push(f); else ra.push({ nhom: f.nhom, o: [f] });
  }
  return ra;
}
export const matKhau = z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự.");
export const batBuoc = z.string().refine((v) => !!v.trim(), "Vui lòng nhập thông tin.");
