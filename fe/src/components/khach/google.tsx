"use client";

import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { loiTaiKhoan } from "@/lib/auth/messages";
import { NutGoogle } from "@/components/shared/google-login";

const EMAIL_TAKEN = "Gmail này đã có tài khoản đặt bằng mật khẩu. Hãy đăng nhập bằng mật khẩu.";
export function GoogleKhach({ success, action = "login", showDivider = true, disabled = false }: {
  success: () => Promise<void>;
  action?: "login" | "link";
  showDivider?: boolean;
  disabled?: boolean;
}) {
  const api = useApi();
  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return null;
  return <div className="space-y-3">
    <NutGoogle disabled={disabled} onCredential={async (credential) => {
      const result = action === "link"
        ? await call(api.POST("/customer-accounts/current/google-link", { body: { credential } }))
        : await call(api.POST("/customer-sessions/google", { body: { credential } }));
      if (!result.ok) return loiTaiKhoan(result.failure, { email_taken: EMAIL_TAKEN });
      await success();
    }} />
    {showDivider && <p className="text-center text-sm text-muted-foreground">hoặc</p>}
  </div>;
}
