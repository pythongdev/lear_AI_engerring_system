"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { loiTaiKhoan } from "@/lib/auth/messages";
import { Bao } from "@/components/tai-khoan/khung-form";

type Credential = { credential: string };
declare global {
  interface Window {
    google?: { accounts: { id: {
      initialize(options: { client_id: string; callback: (response: Credential) => void }): void;
      renderButton(element: HTMLElement, options: { text: "continue_with" | "signin_with"; locale: "vi"; theme: "outline"; size: "large" }): void;
    } } };
  }
}

// Nút của Google Identity Services, chỉ trao ID token cho người gọi (TKK-03): đăng nhập (GoogleKhach) và xác nhận lại
// trước khi đổi số · Gmail hay xoá tài khoản (ADR-156 điểm 7) cùng dùng. Không có client id ⇒ không vẽ gì.
export function NutGoogle({ onCredential, text = "continue_with", nhan = "Tiếp tục với Google", dangGui = false }: {
  onCredential: (credential: string) => void | Promise<void>; text?: "continue_with" | "signin_with"; nhan?: string; dangGui?: boolean;
}) {
  const clientID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const element = useRef<HTMLDivElement>(null);
  const active = useRef(false);
  const latest = useRef(onCredential);
  const [error, setError] = useState("");
  useEffect(() => { latest.current = onCredential; }, [onCredential]);
  const initialize = useCallback(() => {
    if (!clientID || !element.current || !window.google) return;
    window.google.accounts.id.initialize({ client_id: clientID, callback: ({ credential }) => {
      if (active.current) void latest.current(credential);
    } });
    element.current.replaceChildren();
    window.google.accounts.id.renderButton(element.current, { text, locale: "vi", theme: "outline", size: "large" });
  }, [clientID, text]);
  useEffect(() => { active.current = true; initialize(); return () => { active.current = false; }; }, [initialize]);
  if (!clientID) return null;
  return <>
    <Script id="google-identity-services" src="https://accounts.google.com/gsi/client" onReady={initialize}
      onError={() => setError("Chưa tải được nút Google. Vui lòng thử lại sau.")} />
    <div ref={element} aria-label={nhan} aria-busy={dangGui} className={dangGui ? "pointer-events-none opacity-60" : ""} />
    {error && <Bao loai="loi">{error}</Bao>}
  </>;
}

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
