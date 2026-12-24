"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bao } from "@/components/tai-khoan/khung-form";

type Credential = { credential: string };
declare global {
  interface Window {
    google?: { accounts: { id: {
      initialize(options: { client_id: string; callback: (response: Credential) => void }): void;
      renderButton(element: HTMLElement, options: { text: "continue_with"; locale: "vi"; theme: "outline"; size: "large" }): void;
    } } };
  }
}

/** Nút chính thức của Google; nơi dùng quyết định cửa API và điều hướng. */
export function NutGoogle({ onCredential, disabled = false, onPendingChange, unavailableMessage }: {
  onCredential: (credential: string) => Promise<string | void>;
  disabled?: boolean;
  onPendingChange?: (pending: boolean) => void;
  unavailableMessage?: string;
}) {
  const clientID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const element = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const active = useRef(false);
  const latest = useRef({ onCredential, disabled, onPendingChange });
  const [pending, setPending] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { latest.current = { onCredential, disabled, onPendingChange }; }, [onCredential, disabled, onPendingChange]);
  const initialize = useCallback(() => {
    if (!clientID || !element.current || !window.google) return;
    window.google.accounts.id.initialize({ client_id: clientID, callback: async ({ credential }) => {
      if (!active.current || busy.current || latest.current.disabled) return;
      busy.current = true; setPending(true); setError(""); latest.current.onPendingChange?.(true);
      try {
        const message = await latest.current.onCredential(credential);
        if (active.current && message) setError(message);
      } catch {
        if (active.current) setError("Chưa xác nhận được kết quả. Hãy kiểm tra tài khoản trước khi thử lại.");
      } finally {
        busy.current = false;
        if (active.current) { setPending(false); latest.current.onPendingChange?.(false); }
      }
    } });
    element.current.replaceChildren();
    window.google.accounts.id.renderButton(element.current, { text: "continue_with", locale: "vi", theme: "outline", size: "large" });
    setReady(true);
  }, [clientID]);
  useEffect(() => { active.current = true; initialize(); return () => { active.current = false; }; }, [initialize]);
  if (!clientID) return unavailableMessage ? <p className="google-unavailable" role="status">{unavailableMessage}</p> : null;
  return <div className="google-control space-y-3">
    <Script id="google-identity-services" src="https://accounts.google.com/gsi/client" onReady={initialize}
      onError={() => { setError("Chưa tải được nút Google. Vui lòng thử lại sau."); setReady(false); }} />
    <div ref={element} aria-label="Tiếp tục với Google" aria-busy={pending} aria-disabled={disabled || pending} inert={disabled || pending}
      className={disabled || pending ? "pointer-events-none opacity-60" : ""} />
    {!ready && !error && <p role="status" className="text-sm text-muted-foreground">Đang tải nút Google…</p>}
    {pending && <p role="status">Đang đăng nhập…</p>}
    {error && <Bao loai="loi">{error}</Bao>}
  </div>;
}
