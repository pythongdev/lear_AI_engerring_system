"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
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

// Nút của Google Identity Services, chỉ trao ID token cho người gọi (TKK-03): khách đăng nhập và xác nhận lại (ADR-156
// điểm 7), người làm đăng nhập và tự gắn (ADR-183, T-568) cùng dùng. Không có client id ⇒ không vẽ gì.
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
