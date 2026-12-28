"use client";
// TKY-19 (ADR-187 điểm 5, I-055): phần *Nợ mối* của trang Khoản chi. Lần mua nợ ghi ở *Ghi khoản chi*, đây là chỗ xem còn nợ ai và ghi lần trả.

import { useIsMutating } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useRef, useState, type ReactNode } from "react";
import { useForm, type FieldPath, type FieldValues, type UseFormReturn } from "react-hook-form";
import { z } from "zod";

import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import type { KieuKhoanChi } from "./du-lieu-khoan-chi";
import { loiNoMoi, oLoiNoMoi, useAnMoi, useDoiTenMoi, useMoi, useSoMoi, useSuaMuaHang, useThemMoi, useTraNo, useXoaLanTra, type DongNo, type Moi } from "./du-lieu-no-moi";
import { FormMenu, OMenu, chuMenu, soMenu } from "./form-menu";

const loi = { loi: loiNoMoi, oLoi: oLoiNoMoi };
const phu = "text-sm text-muted-foreground";
const tien = (n: number) => `${new Intl.NumberFormat("vi-VN").format(n)} đ`;
const ngayDu = (s: string) => s.split("-").reverse().join("/");
const conNo = (m: Moi) => m.debt_vnd > 0 ? `Còn nợ ${tien(m.debt_vnd)}` : "Hết nợ";
const ganNhat = (m: Moi) => [m.last_purchase_date && `Mua nợ gần nhất ${ngayDu(m.last_purchase_date)}`, m.last_payment_date && `trả gần nhất ${ngayDu(m.last_payment_date)}`].filter(Boolean).join(", ") || "Chưa mua nợ lần nào";

/** Ô chọn thường: nhãn, các lựa chọn, lỗi của ô. */
export function OChon<T extends FieldValues>({ form, o, nhan, trong, giai, children }: { form: UseFormReturn<T>; o: FieldPath<T>; nhan: string; trong?: string; giai?: string; children: ReactNode }) {
  const id = useId(), sai = form.getFieldState(o, form.formState).error?.message;
  return <Field data-invalid={!!sai}><FieldLabel htmlFor={id}>{nhan}</FieldLabel>
    <select id={id} {...form.register(o)} aria-invalid={!!sai} aria-describedby={[sai && `${id}-loi`, giai && `${id}-giai`].filter(Boolean).join(" ") || undefined}>{trong !== undefined && <option value="">{trong}</option>}{children}</select>
    {giai && <small id={`${id}-giai`} className="kc-muted">{giai}</small>}{sai && <FieldError id={`${id}-loi`}>{sai}</FieldError>}</Field>;
}
function ONgay<T extends FieldValues>({ form, o, nhan }: { form: UseFormReturn<T>; o: FieldPath<T>; nhan: string }) {
  const id = useId(), sai = form.getFieldState(o, form.formState).error?.message;
  return <Field data-invalid={!!sai}><FieldLabel htmlFor={id}>{nhan}</FieldLabel><Input id={id} type="date" {...form.register(o)} aria-invalid={!!sai} aria-describedby={sai ? `${id}-loi` : undefined} />{sai && <FieldError id={`${id}-loi`}>{sai}</FieldError>}</Field>;
}

/** Ba ô mua hàng dùng chung cho lúc ghi khoản chi và lúc sửa. */
export const oMuaHang = { supplier_id: z.string(), document_no: z.string().trim().max(100, "Tối đa 100 ký tự."), tra: z.enum(["ngay", "no"]) };
export const thieuMoi = (v: { supplier_id: string; tra: string }) => v.tra === "no" && !v.supplier_id;
export const CHON_MOI = "Mua nợ thì chọn mối. Chưa có mối thì thêm ở phần Nợ mối.";
export function CacOMuaHang<T extends FieldValues & { supplier_id: string; document_no: string; tra: "ngay" | "no" }>({ form, theoThang, dangGan }: { form: UseFormReturn<T>; theoThang: boolean; dangGan?: { id: number; ten: string } }) {
  const ds = useMoi().data?.suppliers.filter((m) => !m.hidden) ?? [], o = (s: string) => s as FieldPath<T>;
  return <>
    <OChon form={form} o={o("supplier_id")} nhan="Mua của mối" trong="Không ghi mối">
      {dangGan && !ds.some((m) => m.supplier_id === dangGan.id) && <option value={dangGan.id}>{dangGan.ten}</option>}
      {ds.map((m) => <option key={m.supplier_id} value={m.supplier_id}>{m.name}</option>)}</OChon>
    <OMenu form={form} o={o("document_no")} nhan="Số chứng từ (không bắt buộc)" />
    {!theoThang && <OChon form={form} o={o("tra")} nhan="Trả tiền" giai="Mua nợ vẫn tính vào chi và lượng nhập hôm nay; két chỉ vơi khi ghi trả nợ từ két.">
      <option value="ngay">Đã trả ngay</option><option value="no">Mua nợ, trả sau</option></OChon>}
  </>;
}

const suaMua = z.object({ ...oMuaHang, reason: chuMenu }).superRefine((v, ctx) => { if (thieuMoi(v)) ctx.addIssue({ code: "custom", path: ["supplier_id"], message: CHON_MOI }); });
export function FormMuaHang({ khoan, dong, bao }: { khoan: KieuKhoanChi["Expense"]; dong: () => void; bao: (s: string) => void }) {
  const luu = useSuaMuaHang(khoan.expense_id);
  const form = useForm<z.infer<typeof suaMua>>({ resolver: zodResolver(suaMua), defaultValues: { supplier_id: String(khoan.supplier_id ?? ""), document_no: khoan.document_no ?? "", tra: khoan.on_credit ? "no" : "ngay", reason: "" } });
  return <FormMenu {...loi} form={form} ten="Sửa mối và chứng từ" nut="Lưu mối và chứng từ" cacO={["supplier_id", "document_no", "reason"]} dong={dong}
    gui={(v) => luu.mutateAsync({ supplier_id: v.supplier_id ? Number(v.supplier_id) : null, document_no: v.document_no || null, on_credit: v.tra === "no", reason: v.reason })}
    daLuu={() => { bao("Đã sửa mối và chứng từ."); dong(); }}>
    <p className="kc-muted">{khoan.item_name || khoan.category_name} · {tien(khoan.amount_vnd)} · {ngayDu(khoan.paid_date)}</p>
    <CacOMuaHang form={form} theoThang={khoan.bill_month !== null} dangGan={khoan.supplier_id !== null ? { id: khoan.supplier_id, ten: khoan.supplier_name ?? "Mối đã ẩn" } : undefined} />
    <OMenu form={form} o="reason" nhan="Lý do" />
  </FormMenu>;
}

type Mo = { kind: "them" } | { kind: "tra" | "so" | "ten" | "an" | "mo-lai"; moi: Moi };
const tieuDe = (m: Mo) => m.kind === "them" ? "Thêm mối" : `${{ tra: "Trả nợ", so: "Sổ nợ", ten: "Đổi tên mối", an: "Ẩn mối", "mo-lai": "Mở lại mối" }[m.kind]}: ${m.moi.name}`;

export function NoMoi() {
  const q = useMoi(), id = useId(), [dang, setDang] = useState<DangXem>("the"), [mo, setMo] = useState<Mo | null>(null), [bao, setBao] = useState("");
  const truoc = useRef<HTMLElement | null>(null), dau = useRef<HTMLHeadingElement>(null), ban = useIsMutating({ mutationKey: ["expense-write"] }) > 0;
  const d = q.data, dung = d?.suppliers.filter((m) => !m.hidden) ?? [], an = d?.suppliers.filter((m) => m.hidden) ?? [];
  const mode = (m: Mo) => { truoc.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; setBao(""); setMo(m); }, dong = () => setMo(null);
  return <section id="no-moi" aria-labelledby={`${id}-ten`} className="my-4 flex flex-col gap-3 rounded-xl border bg-card p-4 text-base tabular-nums [overflow-wrap:anywhere]">
    <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h2 id={`${id}-ten`} ref={dau} tabIndex={-1}>Nợ mối</h2>
      {d && <p className={phu}>{d.debt_supplier_count > 0 ? <>Còn nợ <strong className="text-foreground">{tien(d.debt_total_vnd)}</strong> của {d.debt_supplier_count} mối.</> : "Không còn nợ mối nào."}</p>}</div>
      {d && <Button type="button" variant="outline" className="min-h-11" onClick={() => mode({ kind: "them" })}>Thêm mối</Button>}</div>
    <KhoiTrangThaiDoc dangTaiLanDau={!d && !q.isError} chuTai="Đang đọc nợ mối…" loi={q.isError ? `${d ? "Không đọc được bản mới. Đang hiện bản đọc trước." : "Chưa đọc được nợ mối."} ${loiNoMoi(q.error)}` : undefined}
      docLai={() => void q.refetch()} chuDocLai="Đọc lại nợ mối" dangDocLai={q.isFetching} />
    {d && d.suppliers.length === 0 && <p>Thêm mối quán hay mua nợ. Khi ghi khoản chi, chọn mối và <em>Mua nợ</em>; trả tiền thì ghi ở đây, trả dần cũng được.</p>}
    {dung.length > 0 && <><ChuyenDangXem nhan="Dạng hiển thị nợ mối" dangChon={dang} chon={setDang} />
      <ul aria-label="Các mối" className={dang === "the" ? "grid gap-2 sm:grid-cols-2" : "divide-y"}>{dung.map((m) => <DongMoi key={m.supplier_id} m={m} dang={dang} mo={mode} />)}</ul></>}
    {an.length > 0 && <details><summary className="flex min-h-11 cursor-pointer items-center">Mối đã ẩn ({an.length})</summary><ul aria-label="Mối đã ẩn" className="divide-y">{an.map((m) => <li key={m.supplier_id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span className="min-w-0 flex-1">{m.name}</span>
      <NutSo m={m} mo={mode} /><Button type="button" variant="outline" className="min-h-11" aria-label={`Mở lại ${m.name}`} onClick={() => mode({ kind: "mo-lai", moi: m })}>Mở lại</Button></li>)}</ul></details>}
    <p role="status" className="text-sm">{bao}</p>
    <Dialog open={mo !== null} onOpenChange={(v) => { if (!v && !ban) dong(); }}><DialogContent showCloseButton={false} className="kc-dialog" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => { if (ban) e.preventDefault(); }}
      onCloseAutoFocus={(e) => { e.preventDefault(); (truoc.current?.isConnected ? truoc.current : dau.current)?.focus(); }}>
      {mo && <><div className="kc-row"><DialogTitle className="min-w-0 [overflow-wrap:anywhere]">{tieuDe(mo)}</DialogTitle><Button variant="ghost" aria-label="Đóng" disabled={ban} onClick={dong}>×</Button></div>
        <DialogDescription>{mo.kind === "them" ? "Tên quán gọi mối ấy, ví dụ Cô Ba thịt." : `${conNo(mo.moi)}.`}</DialogDescription><NoiDung mo={mo} bao={setBao} dong={dong} /></>}
    </DialogContent></Dialog>
  </section>;
}
const NutTra = ({ m, mo }: { m: Moi; mo: (x: Mo) => void }) => m.debt_vnd > 0 && <Button type="button" className="min-h-11 shrink-0" aria-label={`Trả nợ ${m.name}`} onClick={() => mo({ kind: "tra", moi: m })}>Trả nợ</Button>;
const NutSo = ({ m, mo }: { m: Moi; mo: (x: Mo) => void }) => <Button type="button" variant="outline" className="min-h-11 shrink-0" aria-label={`Xem sổ ${m.name}`} onClick={() => mo({ kind: "so", moi: m })}>Xem sổ</Button>;

function DongMoi({ m, dang, mo }: { m: Moi; dang: DangXem; mo: (x: Mo) => void }) {
  if (dang === "gon") return <li className="flex min-h-11 items-center gap-3 py-2"><span className="min-w-0 flex-1">{m.name}</span><span className="shrink-0">{m.debt_vnd > 0 ? tien(m.debt_vnd) : "Hết nợ"}</span></li>;
  if (dang === "danh-sach") return <li className="flex flex-wrap items-center justify-end gap-2 py-2"><div className="min-w-0 flex-1 basis-40"><p className="font-medium">{m.name}</p><p className={phu}>{conNo(m)}</p></div><NutTra m={m} mo={mo} /><NutSo m={m} mo={mo} /></li>;
  return <li className="flex flex-col gap-2 rounded-lg border p-3"><p className="flex flex-wrap justify-between gap-2 font-semibold"><span className="min-w-0">{m.name}</span><span>{conNo(m)}</span></p>
    <p className={phu}>{ganNhat(m)}.{m.credit_total_vnd > 0 && ` Đã mua nợ ${tien(m.credit_total_vnd)}, đã trả ${tien(m.paid_total_vnd)}.`}</p>
    <div className="flex flex-wrap gap-2"><NutTra m={m} mo={mo} /><NutSo m={m} mo={mo} />
      <Button type="button" variant="ghost" className="min-h-11" aria-label={`Đổi tên ${m.name}`} onClick={() => mo({ kind: "ten", moi: m })}>Đổi tên</Button>
      {m.debt_vnd === 0 && <Button type="button" variant="ghost" className="min-h-11" aria-label={`Ẩn ${m.name}`} onClick={() => mo({ kind: "an", moi: m })}>Ẩn</Button>}</div></li>;
}

type P = { bao: (s: string) => void; dong: () => void };
function NoiDung({ mo, ...p }: { mo: Mo } & P) {
  switch (mo.kind) {
    case "them": return <FormTen {...p} />;
    case "ten": return <FormTen moi={mo.moi} {...p} />;
    case "tra": return <FormTra moi={mo.moi} {...p} />;
    case "so": return <SoNo moi={mo.moi} />;
    default: return <FormAn moi={mo.moi} moLai={mo.kind === "mo-lai"} {...p} />;
  }
}
const coTen = z.object({ name: chuMenu.max(100, "Tối đa 100 ký tự."), reason: z.string() });
function FormTen({ moi, bao, dong }: { moi?: Moi } & P) {
  const them = useThemMoi(), doi = useDoiTenMoi(moi?.supplier_id ?? 0);
  const form = useForm<z.infer<typeof coTen>>({ resolver: zodResolver(moi ? coTen.extend({ reason: chuMenu }) : coTen), defaultValues: { name: moi?.name ?? "", reason: "" } });
  return <FormMenu {...loi} form={form} ten={moi ? "Đổi tên mối" : "Thêm mối"} nut={moi ? "Lưu tên mối" : "Thêm mối"} cacO={["name", "reason"]} dong={dong}
    gui={({ name, reason }) => moi ? doi.mutateAsync({ name, reason }) : them.mutateAsync({ name })} daLuu={(m) => { bao(moi ? `Đã đổi tên thành ${m.name}.` : `Đã thêm ${m.name}.`); dong(); }}>
    <OMenu form={form} o="name" nhan="Tên mối" />{moi && <OMenu form={form} o="reason" nhan="Lý do" />}
  </FormMenu>;
}
const coLyDo = z.object({ reason: chuMenu });
function FormAn({ moi, moLai, bao, dong }: { moi: Moi; moLai: boolean } & P) {
  const luu = useAnMoi(moi.supplier_id, moLai), form = useForm<z.infer<typeof coLyDo>>({ resolver: zodResolver(coLyDo), defaultValues: { reason: "" } });
  return <FormMenu {...loi} form={form} ten={moLai ? "Mở lại mối" : "Ẩn mối"} nut={moLai ? "Mở lại mối" : "Ẩn mối"} cacO={["reason"]} dong={dong} gui={luu.mutateAsync}
    daLuu={() => { bao(moLai ? `Đã mở lại ${moi.name}.` : `Đã ẩn ${moi.name}.`); dong(); }}>
    <p>{moLai ? "Mối trở lại các ô chọn cùng sổ cũ." : "Mối không còn ở các ô chọn; sổ cũ vẫn giữ và mở lại được."}</p><OMenu form={form} o="reason" nhan="Lý do" />
  </FormMenu>;
}
const coTra = z.object({ amount_vnd: soMenu, paid_date: chuMenu, nguon: z.enum(["ket", "rieng"], { error: "Chọn tiền lấy từ đâu." }) });
function FormTra({ moi, bao, dong }: { moi: Moi } & P) {
  const luu = useTraNo(), form = useForm<z.infer<typeof coTra>>({ resolver: zodResolver(coTra), defaultValues: { paid_date: "" } });
  // Một hộp một dấu: bấm lại sau khi mất mạng không thành hai lần trả.
  const [dau] = useState(() => crypto.randomUUID());
  return <FormMenu {...loi} form={form} ten="Trả nợ mối" nut="Ghi lần trả" cacO={["amount_vnd", "paid_date"]} dong={dong}
    gui={({ amount_vnd, paid_date, nguon }) => luu.mutateAsync({ supplier_id: moi.supplier_id, amount_vnd, paid_date, paid_from_till: nguon === "ket", submission_code: dau })}
    daLuu={(r) => { bao(`Đã ghi trả ${moi.name}. ${conNo(r.supplier)}.`); dong(); }}>
    <OMenu form={form} o="amount_vnd" nhan="Số tiền trả (đồng)" so /><ONgay form={form} o="paid_date" nhan="Ngày trả" />
    <OChon form={form} o="nguon" nhan="Tiền lấy từ" trong="Chọn nguồn tiền" giai="Từ két thì két của ngày trả vơi đi đúng số này."><option value="ket">Két bán hàng</option><option value="rieng">Tiền riêng</option></OChon>
  </FormMenu>;
}
function SoNo({ moi }: { moi: Moi }) {
  const q = useSoMoi(moi.supplier_id), d = q.data, [xoa, setXoa] = useState<number | null>(null), [bao, setBao] = useState("");
  return <div className="space-y-3 text-base tabular-nums [overflow-wrap:anywhere]">
    <KhoiTrangThaiDoc dangTaiLanDau={!d && !q.isError} chuTai="Đang đọc sổ nợ…" loi={q.isError ? `Chưa đọc được sổ. ${loiNoMoi(q.error)}` : undefined} docLai={() => void q.refetch()} chuDocLai="Đọc lại sổ" dangDocLai={q.isFetching} />
    {d && <p>Đã mua nợ {tien(d.supplier.credit_total_vnd)}, đã trả {tien(d.supplier.paid_total_vnd)}. <strong>{conNo(d.supplier)}.</strong></p>}
    <p role="status" className="text-sm">{bao}</p>
    {d && (d.entries.length === 0 ? <p>Chưa mua nợ lần nào.</p> : <ul aria-label="Các lần mua nợ và trả nợ" className="divide-y">{d.entries.map((x) => <li key={`${x.kind}-${x.entry_id}`} className="flex flex-col gap-2 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2"><div className="min-w-0 flex-1 basis-40"><p>{x.kind === "purchase" ? `Mua nợ: ${x.name}` : `Trả bằng ${x.paid_from_till ? "tiền két" : "tiền riêng"}`}</p>
        <p className={phu}>{ngayDu(x.date)}{x.document_no && ` · chứng từ ${x.document_no}`}</p></div><span className="shrink-0">{tien(x.amount_vnd)}</span>
        {x.kind === "payment" && xoa !== x.entry_id && <Button type="button" variant="outline" className="min-h-11" aria-label={`Xoá lần trả ${tien(x.amount_vnd)} ngày ${ngayDu(x.date)}`} onClick={() => { setBao(""); setXoa(x.entry_id); }}>Xoá</Button>}</div>
      {xoa === x.entry_id && x.kind === "payment" && <FormXoaTra x={x} dong={() => setXoa(null)} bao={setBao} />}</li>)}</ul>)}
    {d && d.entries.some((x) => x.kind === "purchase") && <p className={phu}>Sửa hay xoá một lần mua ở phần Các khoản chi.</p>}
  </div>;
}
function FormXoaTra({ x, bao, dong }: { x: DongNo } & P) {
  const luu = useXoaLanTra(x.entry_id), form = useForm<z.infer<typeof coLyDo>>({ resolver: zodResolver(coLyDo), defaultValues: { reason: "" } });
  return <FormMenu {...loi} form={form} ten="Xoá lần trả" nut="Xoá lần trả này" cacO={["reason"]} dong={dong} gui={luu.mutateAsync} daLuu={() => { bao("Đã xoá lần trả."); dong(); }}><OMenu form={form} o="reason" nhan="Lý do" /></FormMenu>;
}
