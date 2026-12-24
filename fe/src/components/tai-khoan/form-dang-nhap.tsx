"use client";
// Google và mật khẩu cùng giữ thao tác chọn đứng quầy; backend quyết định quyền và không gian phiên.
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { NutGoogle } from "@/components/shared/google-login";
import { ChuyenGiaoDien } from "@/components/shared/chuyen-giao-dien";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { sauDangNhap } from "@/lib/auth/khung";
import { loiTaiKhoan } from "@/lib/auth/messages";
import { useDangNhap, useNhanPhienMoi } from "@/lib/auth/session";
import { useDonPhienKhach } from "@/lib/khach/session";
import { Bao, Truong } from "./khung-form";

const schema = z.object({
  identifier: z.string().refine((v) => v.trim().length > 0, "Nhập số điện thoại hoặc Gmail."),
  password: z.string().min(1, "Nhập mật khẩu."),
  tai_quay: z.boolean(),
});

const theoDoiHydration = () => () => {};
const daHydrate = () => true;
const chuaHydrate = () => false;

export function FormDangNhap() {
  const ready = useSyncExternalStore(theoDoiHydration, daHydrate, chuaHydrate);
  const router = useRouter();
  const api = useApi();
  const dangNhap = useDangNhap();
  const nhanPhien = useNhanPhienMoi();
  const donKhach = useDonPhienKhach();
  const [googlePending, setGooglePending] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: "", password: "", tai_quay: false },
  });
  const busy = !ready || dangNhap.isPending || form.formState.isSubmitting || googlePending;
  const gui = form.handleSubmit(async (vao) => {
    if (googlePending) return;
    setLoi(null);
    const r = await dangNhap.mutateAsync(vao);
    if (!r.ok) { setLoi(loiTaiKhoan(r.failure)); return; }
    router.replace(sauDangNhap(r.data));
  });

  return <main className="login-page">
    <aside className="login-welcome" aria-label="Bánh cuốn Bà Thanh">
      <div className="login-brand">Bánh cuốn Bà Thanh<small>Chào mừng bạn trở lại</small></div>
      <div className="login-welcome-copy">
        <p className="login-eyebrow">Một tài khoản, đúng không gian</p>
        <h2>Mừng bạn<br /> <em>ghé quán.</em></h2>
        <p>Đặt món và nhớ thông tin của bạn. Khi được chủ quán cấp quyền, bạn có thể vào không gian làm việc.</p>
      </div>
      <p className="login-welcome-foot">Bánh cuốn Bà Thanh · Không gian của bạn</p>
    </aside>
    <section className="login-panel" aria-labelledby="login-title">
      <div className="login-topbar"><span>Tài khoản Bà Thanh</span><div className="login-topbar-actions"><Link href="/dat-mon">Xem thực đơn <span aria-hidden="true">↗</span></Link><ChuyenGiaoDien /></div></div>
      <div className="login-content">
        <header className="login-heading"><p className="login-section-label">Chào ngày mới</p><h1 id="login-title">Đăng nhập</h1><p>Tiếp tục với Google hoặc tài khoản của bạn.</p></header>
        <section className="login-google" aria-label="Đăng nhập bằng Google">
          <NutGoogle disabled={busy} onPendingChange={setGooglePending}
            unavailableMessage="Đăng nhập Google chưa được bật. Bạn có thể dùng số điện thoại hoặc Gmail cùng mật khẩu."
            onCredential={async (credential) => {
              setLoi(null);
              const r = await call(api.POST("/sessions/google", { body: { credential, tai_quay: form.getValues("tai_quay") } }));
              if (!r.ok) return loiTaiKhoan(r.failure);
              if (r.data.space === "nguoi_lam") {
                nhanPhien();
                router.replace(sauDangNhap(r.data));
              } else {
                await donKhach();
                router.replace("/khach/tai-khoan");
              }
            }} />
          <p className="login-google-hint">Tài khoản mới dùng ngay như khách. Chủ quán cấp quyền làm việc khi cần.</p>
        </section>
        <div className="login-divider" aria-hidden="true">hoặc</div>
        <noscript><p className="login-counter-hint">Bật JavaScript để đăng nhập. Các ô nhập được giữ tắt để thông tin không được gửi nhầm.</p></noscript>
        <form onSubmit={gui} className="login-form" noValidate>
          <fieldset disabled={busy} className="login-fields">
            <Truong id="identifier" nhan="Số điện thoại hoặc Gmail" autoComplete="username" placeholder="Nhập số điện thoại hoặc Gmail" loi={form.formState.errors.identifier?.message} {...form.register("identifier")} />
            <Truong id="password" nhan="Mật khẩu" type="password" autoComplete="current-password" placeholder="Nhập mật khẩu của bạn" loi={form.formState.errors.password?.message} {...form.register("password")} />
            <Controller control={form.control} name="tai_quay" render={({ field }) => (
              <Field orientation="horizontal" className="login-counter">
                <Checkbox id="tai_quay" name={field.name} checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} onBlur={field.onBlur} ref={field.ref} />
                <FieldLabel htmlFor="tai_quay" className="font-normal">Đăng nhập tại quầy (bắt đầu đứng quầy)</FieldLabel>
              </Field>
            )} />
          </fieldset>
          {loi && <Bao loai="loi">{loi}</Bao>}
          <Button type="submit" className="login-submit" disabled={busy}>{dangNhap.isPending ? "Đang gửi…" : "Đăng nhập"}<span aria-hidden="true">→</span></Button>
        </form>
        <nav className="login-links" aria-label="Hỗ trợ tài khoản"><Link href="/dang-ky">Đăng ký tài khoản</Link><Link href="/quen-mat-khau">Quên mật khẩu</Link></nav>
        <p className="login-counter-hint">Chỉ chọn đứng quầy khi bạn có quyền làm việc và bắt đầu nhận quầy. Lựa chọn áp dụng cho cả hai cách đăng nhập.</p>
      </div>
    </section>
  </main>;
}
