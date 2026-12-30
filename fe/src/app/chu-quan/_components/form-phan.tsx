"use client";
// Khuôn của mọi biểu mẫu trong ngăn món (SMN-06): một ô Lý do, một nút lưu, bấm hai lần chỉ gửi một lệnh, lời từ chối về đúng ô.
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { ApiFailure } from "@/lib/api/client";
import { loiSanPham, oBiTuChoi } from "./du-lieu-san-pham";

export type LoiO = Record<string, string>;
/** Lưu hỏng hay chưa gửi; `loi` rỗng là biểu mẫu đã tự nói (hỏi lại giá). `o` là ô nhận lời, không có thì lời đứng cuối biểu mẫu. */
export type Hong = { o?: string; loi: string };
export const hongTu = (f: ApiFailure): Hong => ({ o: oBiTuChoi(f), loi: loiSanPham(f) });

export function OChu({ nhan, o, loi, so = false, ...props }: { nhan: string; o: string; loi: LoiO; so?: boolean } & Omit<React.ComponentProps<typeof Input>, "id">) {
  const id = useId();
  return <Field data-invalid={!!loi[o]}><FieldLabel htmlFor={id}>{nhan}</FieldLabel>
    <Input id={id} className="h-11 text-base md:text-base" inputMode={so ? "numeric" : undefined} aria-invalid={!!loi[o]} aria-describedby={loi[o] ? `${id}-loi` : undefined} {...props} />
    {loi[o] && <FieldError id={`${id}-loi`}>{loi[o]}</FieldError>}</Field>;
}

export function FormPhan({ ten, nut, cacO = [], xet, gui, thoi, lyDoTuyY, lyDo: coLyDo = true, chiBamNut = false, khoa = false, daLuu = false, nhanLyDo = "Lý do", children }: {
  ten: string; nut: string; cacO?: string[]; xet?: () => LoiO; gui: (lyDo: string) => Promise<Hong | void>; 
  /** Vắng: biểu mẫu nằm sẵn trong ngăn, không có gì để thôi. */
  thoi?: () => void;
  /** Khoá nút lưu mà vẫn cho ghi. */
  khoa?: boolean;
  /** Vừa lưu xong và chưa ghi gì thêm. */
  daLuu?: boolean;
  nhanLyDo?: string;
  /** false: việc thêm mới, không hỏi lý do. */
  lyDo?: boolean;
  /** Câu dưới ô khi lý do không bắt buộc. */
  lyDoTuyY?: string;
  /** Ngừng bán: Enter không được tính là bấm nút. */
  chiBamNut?: boolean; children?: (loi: LoiO) => ReactNode;
}) {
  const chot = useRef(false);
  const [ban, setBan] = useState(false);
  const [lyDo, setLyDo] = useState("");
  const [loi, setLoi] = useState<LoiO>({});
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (chot.current || khoa) return;
    const l = xet?.() ?? {};
    if (coLyDo && lyDoTuyY === undefined && !lyDo.trim()) l.reason = "Nhập lý do.";
    setLoi(l);
    if (Object.keys(l).length) return;
    chot.current = true; setBan(true);
    try {
      const h = await gui(lyDo.trim());
      if (!h) setLyDo("");
      else setLoi(!h.loi ? {} : { [h.o && (cacO.includes(h.o) || h.o === "reason") ? h.o : "chung"]: h.loi });
    } finally { chot.current = false; setBan(false); }
  }
  return <form aria-label={ten} onSubmit={submit} noValidate className="space-y-4" onKeyDown={(e) => {
    if (chiBamNut && e.key === "Enter" && e.target instanceof HTMLInputElement) e.preventDefault();
  }}>
    <fieldset disabled={ban} className="space-y-4">{children?.(loi)}
      {coLyDo && <OChu nhan={nhanLyDo} o="reason" loi={loi} value={lyDo} onChange={(e) => setLyDo(e.target.value)} />}
      {lyDoTuyY && <p className="text-sm text-muted-foreground">{lyDoTuyY}</p>}</fieldset>
    {loi.chung && <p role="alert" className="text-destructive">{loi.chung}</p>}
    {daLuu && <p role="status" className="font-medium text-success">Đã lưu</p>}
    <div className={cn("grid gap-2", thoi && "grid-cols-[1fr_2fr]")}>
      {thoi && <Button type="button" variant="outline" className="min-h-11 text-base" disabled={ban} onClick={thoi}>Thôi</Button>}
      <Button type="submit" variant={chiBamNut ? "destructive" : "default"} className="min-h-11 text-base" disabled={ban || khoa}>{ban ? "Đang lưu…" : nut}</Button></div>
  </form>;
}
