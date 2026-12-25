"use client";

// Mảnh form của trang tài khoản khách (TKK-03, bản thiết kế tai-khoan-khach-ui-ux-pro-max-v2.html): nhãn luôn hiện trên ô,
// gợi ý và lỗi ngay dưới ô, nút hiện/ẩn mật khẩu 44 px, ngăn sửa và hộp hỏi lại — ghép từ primitive shadcn (ADR-100).
import { useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Bao } from "@/components/tai-khoan/khung-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NganDay } from "@/components/shared/ngan-day";
import { NutGoogle } from "@/components/shared/nut-google";

type OProps = ComponentProps<typeof Input> & { id: string; nhan: string; goiY?: string; loi?: string; toiDa?: number; tuyChon?: boolean };
export function ONhap({ id, nhan, goiY, loi, toiDa, tuyChon, value, ...input }: OProps) {
  const dai = typeof value === "string" ? value.length : 0;
  const moTa = [goiY || toiDa ? `${id}-goi-y` : "", loi ? `${id}-loi` : ""].filter(Boolean).join(" ") || undefined;
  return <Field data-invalid={loi ? true : undefined}>
    <FieldLabel htmlFor={id}>{nhan}{tuyChon && <span className="tk-tuy-chon"> (không bắt buộc)</span>}</FieldLabel>
    <Input id={id} value={value} aria-invalid={loi ? true : undefined} aria-describedby={moTa} {...input} />
    {(goiY || toiDa) && <FieldDescription id={`${id}-goi-y`} className="tk-goi-y"><span>{goiY}</span>
      {toiDa && <span data-qua={dai > toiDa ? "" : undefined}>{dai}/{toiDa}</span>}</FieldDescription>}
    {loi && <FieldError id={`${id}-loi`}>{loi}</FieldError>}
  </Field>;
}

export function OMatKhau({ id, nhan, goiY, loi, ...input }: Omit<OProps, "type" | "toiDa" | "tuyChon">) {
  const [hien, setHien] = useState(false);
  const moTa = [goiY ? `${id}-goi-y` : "", loi ? `${id}-loi` : ""].filter(Boolean).join(" ") || undefined;
  return <Field data-invalid={loi ? true : undefined}>
    <FieldLabel htmlFor={id}>{nhan}</FieldLabel>
    <div className="tk-mat-khau">
      <Input id={id} type={hien ? "text" : "password"} aria-invalid={loi ? true : undefined} aria-describedby={moTa} {...input} />
      <Button type="button" variant="ghost" size="icon" aria-pressed={hien} aria-label={hien ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        onClick={() => setHien(!hien)}>{hien ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}</Button>
    </div>
    {goiY && <FieldDescription id={`${id}-goi-y`} className="tk-goi-y"><span>{goiY}</span></FieldDescription>}
    {loi && <FieldError id={`${id}-loi`}>{loi}</FieldError>}
  </Field>;
}

/** Giá trị xác nhận lại: tài khoản có mật khẩu gõ mật khẩu, tài khoản Google bấm nút Google (ADR-156 điểm 7). */
export type XacThuc = { current_password: string } | { google_credential: string };
export function XacThucLai({ coMatKhau, matKhau, setMatKhau, google, setGoogle, loi }: {
  coMatKhau: boolean; matKhau: string; setMatKhau: (v: string) => void; google: string; setGoogle: (v: string) => void;
  loi: Record<string, string>;
}) {
  const coNut = !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  return <div className="tk-xac-thuc" data-component="XacThucLai">
    <h3>Xác nhận đây là bạn</h3>
    {coMatKhau ? <>
      <p>Gõ mật khẩu đang dùng để tiếp tục.</p>
      <OMatKhau id="current_password" nhan="Mật khẩu hiện tại" autoComplete="current-password" value={matKhau}
        onChange={(e) => setMatKhau(e.target.value)} loi={loi.current_password} />
    </> : <>
      <p>Tài khoản này tạo bằng Google nên không có mật khẩu.</p>
      {google ? <p role="status" className="tk-da-xac-thuc">Đã xác nhận bằng Google.</p>
        : coNut ? <NutGoogle onCredential={setGoogle} text="signin_with" nhan="Xác nhận bằng Google" />
          : <Bao loai="loi">Nút Google chưa sẵn sàng. Vui lòng thử lại sau.</Bao>}
      {loi.google_credential && <p className="tk-loi" role="alert">{loi.google_credential}</p>}
    </>}
  </div>;
}
/** Kiểm trên máy trước khi gửi: thiếu mật khẩu hay chưa bấm Google thì báo dưới ô, không gọi cửa. */
export function layXacThuc(coMatKhau: boolean, matKhau: string, google: string):
  { ok: true; xt: XacThuc } | { ok: false; o: string; text: string } {
  if (coMatKhau) return matKhau ? { ok: true, xt: { current_password: matKhau } } : { ok: false, o: "current_password", text: "Gõ mật khẩu hiện tại." };
  return google ? { ok: true, xt: { google_credential: google } } : { ok: false, o: "google_credential", text: "Bấm Xác nhận bằng Google trước khi lưu." };
}

/** Ngăn sửa: form nằm trong thân ngăn, hai nút Huỷ · gửi ở chân ngăn trỏ vào form bằng thuộc tính form. */
export function NganSua({ id, open, dong, tieuDe, moTa, nhanGui, dangGui, nguyHiem, loiChung, onSubmit, children }: {
  id: string; open: boolean; dong: () => void; tieuDe: string; moTa?: ReactNode; nhanGui: string; dangGui: boolean;
  nguyHiem?: boolean; loiChung?: string | null; onSubmit: () => void; children: ReactNode;
}) {
  return <NganDay open={open} onOpenChange={(o) => { if (!o && !dangGui) dong(); }} tieuDe={tieuDe} moTa={moTa} className="tk-theme"
    chan={<>
      <Button type="button" variant="outline" disabled={dangGui} onClick={dong}>Huỷ</Button>
      <Button type="submit" form={id} variant={nguyHiem ? "destructive" : "default"} disabled={dangGui}>{dangGui ? "Đang lưu…" : nhanGui}</Button>
    </>}>
    <form id={id} noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
      {children}
      {loiChung && <Bao loai="loi">{loiChung}</Bao>}
    </form>
  </NganDay>;
}

/** Hộp hỏi lại trước việc không lùi được: hai nút nói rõ việc, nút giữ nhận focus trước. */
export function HopHoiLai({ open, tieuDe, moTa, giu, lam, dangGui, onGiu, onLam }: {
  open: boolean; tieuDe: string; moTa: string; giu: string; lam: string; dangGui?: boolean; onGiu: () => void; onLam: () => void;
}) {
  return <Dialog open={open} onOpenChange={(o) => { if (!o && !dangGui) onGiu(); }}>
    <DialogContent showCloseButton={false} role="alertdialog" className="tk-theme tk-hoi-lai">
      <DialogTitle>{tieuDe}</DialogTitle>
      <DialogDescription>{moTa}</DialogDescription>
      <div className="tk-hoi-lai-nut">
        <Button type="button" variant="outline" autoFocus disabled={dangGui} onClick={onGiu}>{giu}</Button>
        <Button type="button" variant="destructive" disabled={dangGui} onClick={onLam}>{dangGui ? "Đang làm…" : lam}</Button>
      </div>
    </DialogContent>
  </Dialog>;
}
