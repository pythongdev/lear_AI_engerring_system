"use client";
// Màn đăng nhập (P4-04, ADR-109 điểm 7): "Đăng nhập tại quầy" là mốc đổi người C36 — backend mở trực quầy cùng
// giao dịch với phiên. Thành công thì đi khung theo vai, hoặc màn đổi mật khẩu khi đang dùng mật khẩu tạm.
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { NutGoogle } from "@/components/shared/nut-google";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { sauDangNhap, type Khung } from "@/lib/auth/khung";
import { loiTaiKhoan } from "@/lib/auth/messages";
import { useDangNhap, useDangNhapGoogle, type DangNhapVao } from "@/lib/auth/session";
import { taiKhoanVaoThang } from "@/lib/auth/vao-thang";

import { Bao, NutGui, TheTaiKhoan, Truong } from "./khung-form";

const schema = z.object({
  identifier: z.string().refine((v) => v.trim().length > 0, "Nhập số điện thoại hoặc Gmail."),
  password: z.string().min(1, "Nhập mật khẩu."),
  tai_quay: z.boolean(),
});

const GMAIL_DA_CO = "Gmail này đã có tài khoản đặt bằng mật khẩu. Hãy đăng nhập bằng mật khẩu, rồi gắn Google ở trang Cá nhân.";

const NUT_VAO_NHANH: { khung: Khung; nhan: string }[] = [
  { khung: "/chu-quan", nhan: "Chủ quán" },
  { khung: "/quay", nhan: "Quầy" },
  { khung: "/tram", nhan: "Trạm" },
];

export function FormDangNhap() {
  const router = useRouter();
  const dangNhap = useDangNhap();
  const taiKhoanDev = taiKhoanVaoThang();
  const google = useDangNhapGoogle();
  const dangGuiGoogle = useRef(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [tin, setTin] = useState<string | null>(null);
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: "", password: "", tai_quay: false },
  });

  const dangNhapBang = async (vao: DangNhapVao) => {
    setLoi(null);
    setTin(null);
    const r = await dangNhap.mutateAsync(vao);
    if (!r.ok) {
      setLoi(loiTaiKhoan(r.failure));
      return;
    }
    router.replace(sauDangNhap(r.data));
  };
  const gui = form.handleSubmit(dangNhapBang);
  // Ô "tại quầy" đọc lúc bấm, chung cho cả hai cách vào (ADR-183 điểm 6).
  const vaoBangGoogle = async (credential: string) => {
    if (dangGuiGoogle.current || dangNhap.isPending) return;
    dangGuiGoogle.current = true;
    setLoi(null);
    setTin(null);
    try {
      const r = await google.mutateAsync({ credential, tai_quay: form.getValues("tai_quay") });
      if (!r.ok) setLoi(loiTaiKhoan(r.failure, { email_taken: GMAIL_DA_CO }));
      else if ("status" in r.data) setTin("Đã gửi yêu cầu, chờ chủ quán duyệt. Duyệt xong thì bấm lại nút Google để vào.");
      else router.replace(sauDangNhap(r.data));
    } finally {
      dangGuiGoogle.current = false;
    }
  };

  return (
    <TheTaiKhoan tieuDe="Đăng nhập">
      <form onSubmit={gui} className="flex flex-col gap-3" noValidate>
        <Truong id="identifier" nhan="Số điện thoại hoặc Gmail" autoComplete="username" loi={form.formState.errors.identifier?.message} {...form.register("identifier")} />
        <Truong id="password" nhan="Mật khẩu" type="password" autoComplete="current-password" loi={form.formState.errors.password?.message} {...form.register("password")} />
        <Controller
          control={form.control}
          name="tai_quay"
          render={({ field }) => (
            <Field orientation="horizontal">
              <Checkbox id="tai_quay" name={field.name} checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} onBlur={field.onBlur} ref={field.ref} />
              <FieldLabel htmlFor="tai_quay" className="font-normal">
                Đăng nhập tại quầy (bắt đầu đứng quầy)
              </FieldLabel>
            </Field>
          )}
        />
        {loi ? <Bao loai="loi">{loi}</Bao> : null}
        {tin ? <Bao loai="tin">{tin}</Bao> : null}
        <NutGui dangGui={dangNhap.isPending || google.isPending}>Đăng nhập</NutGui>
      </form>
      {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && <div className="flex flex-col gap-3">
        <p className="text-center text-sm text-muted-foreground">hoặc</p>
        <NutGoogle onCredential={vaoBangGoogle} dangGui={google.isPending || dangNhap.isPending} />
        {google.isPending && <p role="status">Đang đăng nhập bằng Google…</p>}
        <p className="text-sm text-muted-foreground">Lần đầu bấm Google là gửi yêu cầu cho chủ quán duyệt.</p>
      </div>}
      {taiKhoanDev && (
        <section aria-label="Vào nhanh khi dev" className="flex flex-col gap-3 rounded-md border p-3">
          <p className="font-medium">Vào nhanh khi dev</p>
          <p className="text-sm">Tài khoản thử, chỉ có khi chạy dev.</p>
          <div className="flex flex-wrap gap-2">
            {NUT_VAO_NHANH.map(({ khung, nhan }) => (
              <Button key={khung} type="button" variant="outline" disabled={dangNhap.isPending}
                onClick={() => void dangNhapBang(taiKhoanDev[khung])}>
                {nhan}
              </Button>
            ))}
          </div>
        </section>
      )}
      <nav className="flex justify-between">
        <Button variant="link" className="px-0" asChild>
          <Link href="/nhan-vien/dang-ky">Đăng ký tài khoản</Link>
        </Button>
        <Button variant="link" className="px-0" asChild>
          <Link href="/quen-mat-khau">Quên mật khẩu</Link>
        </Button>
      </nav>
    </TheTaiKhoan>
  );
}
