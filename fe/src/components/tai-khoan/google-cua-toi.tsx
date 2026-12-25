"use client";
// Tự gắn và tự gỡ Google của người đang đăng nhập (T-568, ADR-183 điểm 5, 9): trang Cá nhân của quầy và trạm, và dòng của
// chính chủ quán ở ngăn Tài khoản đăng nhập. Trạng thái đọc từ `google_linked` của phiên; không ghi tay cache.
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type FormEvent } from "react";

import { NutGoogle } from "@/components/shared/nut-google";
import { Button } from "@/components/ui/button";
import type { ApiFailure } from "@/lib/api/client";
import { loiTaiKhoan } from "@/lib/auth/messages";
import { useGanGoogle, useGoGoogle, usePhien } from "@/lib/auth/session";

import { Bao, Truong } from "./khung-form";

const SAI = "Mật khẩu hiện tại không đúng.";
const THIEU = "Nhập mật khẩu hiện tại trước.";

/** Có gì để bày không: đã gắn thì luôn gỡ được; chưa gắn thì cần Client ID mới vẽ được nút Google. */
export const coGoogleCuaToi = (daGan: boolean) => daGan || !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

export function GoogleCuaToi() {
  const phien = usePhien();
  const router = useRouter();
  const id = useId();
  const gan = useGanGoogle();
  const go = useGoGoogle();
  const chot = useRef(false);
  const [matKhau, setMatKhau] = useState("");
  const [loiO, setLoiO] = useState<string>();
  const [loi, setLoi] = useState<string | null>(null);
  const [tin, setTin] = useState<string | null>(null);
  const [hoiGo, setHoiGo] = useState(false);
  const s = phien.data?.ok ? phien.data.data : null;
  if (!s || !coGoogleCuaToi(s.google_linked)) return null;
  const ban = gan.isPending || go.isPending;

  // Sai mật khẩu gắn vào đúng ô; lỗi khác nói chung bên dưới. Mất phản hồi thì không tự gửi lại.
  const bao = (failure: ApiFailure) => {
    if (failure.kind === "rejected" && failure.code === "invalid_credentials") setLoiO(SAI);
    else setLoi(loiTaiKhoan(failure, { google_token_invalid: "Chưa xác nhận được bằng Google. Bấm lại nút Google." }));
  };
  const gui = async (viec: () => Promise<void>) => {
    if (chot.current) return;
    setLoi(null);
    setTin(null);
    setLoiO(matKhau ? undefined : THIEU);
    if (!matKhau) return;
    chot.current = true;
    try {
      await viec();
    } finally {
      chot.current = false;
    }
  };
  const ganVao = (credential: string) => gui(async () => {
    const r = await gan.mutateAsync({ credential, current_password: matKhau });
    if (!r.ok) return bao(r.failure);
    setMatKhau("");
    setTin("Đã gắn Google. Lần sau bấm nút Google ở trang đăng nhập nhân viên là vào được.");
  });
  const goRa = (e: FormEvent) => {
    e.preventDefault();
    void gui(async () => {
      const r = await go.mutateAsync(matKhau);
      if (!r.ok) return bao(r.failure);
      router.replace("/nhan-vien/dang-nhap");
    });
  };
  const oMatKhau = <Truong id={id} nhan="Mật khẩu hiện tại" type="password" autoComplete="current-password" className="h-11"
    value={matKhau} loi={loiO} onChange={(e) => { setMatKhau(e.target.value); setLoiO(undefined); }} />;

  return <div data-component="GoogleCuaToi" className="max-w-sm space-y-3">
    <p>{s.google_linked ? "Đã gắn Google: đăng nhập được bằng nút Google." : "Chưa gắn Google. Gõ mật khẩu hiện tại rồi bấm nút Google để gắn."}</p>
    {tin && <Bao loai="tin">{tin}</Bao>}
    {!s.google_linked && <>
      {oMatKhau}
      <NutGoogle onCredential={ganVao} nhan="Gắn Google" dangGui={ban} />
      {gan.isPending && <p role="status">Đang gắn Google…</p>}
    </>}
    {s.google_linked && !hoiGo && <Button type="button" variant="outline" className="min-h-11" onClick={() => { setTin(null); setHoiGo(true); }}>Gỡ Google</Button>}
    {s.google_linked && hoiGo && <form onSubmit={goRa} aria-label="Gỡ Google" className="space-y-3" noValidate>
      <p>Gỡ xong thì mọi máy đang mở tài khoản này đều phải đăng nhập lại bằng mật khẩu, kể cả máy này.</p>
      {oMatKhau}
      <div className="flex gap-2">
        <Button type="button" variant="outline" className="min-h-11" disabled={ban}
          onClick={() => { setHoiGo(false); setMatKhau(""); setLoiO(undefined); setLoi(null); }}>Giữ lại</Button>
        <Button type="submit" variant="destructive" className="min-h-11" disabled={ban}>{go.isPending ? "Đang gỡ…" : "Xác nhận gỡ Google"}</Button>
      </div>
    </form>}
    {loi && <Bao loai="loi">{loi}</Bao>}
  </div>;
}
