"use client";

import { useRef, useState } from "react";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { loiTaiKhoan } from "@/lib/auth/messages";
import { NutGoogle } from "@/components/shared/nut-google";
import { Bao } from "@/components/tai-khoan/khung-form";

const EMAIL_TAKEN = "Gmail này đã có tài khoản đặt bằng mật khẩu. Hãy đăng nhập bằng mật khẩu.";
export function GoogleKhach({ success }: { success: () => Promise<void> }) {
  const api = useApi();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return null;
  const dangNhap = async (credential: string) => {
    if (busy.current) return;
    busy.current = true; setPending(true); setError("");
    try {
      const result = await call(api.POST("/customer-sessions/google", { body: { credential } }));
      if (result.ok) await success();
      else setError(loiTaiKhoan(result.failure, { email_taken: EMAIL_TAKEN }));
    } finally { busy.current = false; setPending(false); }
  };
  return <div className="space-y-3">
    <NutGoogle onCredential={dangNhap} dangGui={pending} />
    {pending && <p role="status">Đang đăng nhập…</p>}
    {error && <Bao loai="loi">{error}</Bao>}
    <p className="dn-hoac text-center text-sm text-muted-foreground">hoặc</p>
  </div>;
}
