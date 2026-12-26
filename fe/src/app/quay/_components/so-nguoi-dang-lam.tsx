"use client";

// TKY-10: quầy khai số người đang làm (ADR-121). Mỗi lần khai là một dòng mới, lần mới nhất của ngày thắng, nên khai lại
// được cả ngày. Mất phản hồi thì không gửi lại ngầm: đọc lại con số máy đang có rồi để người khai quyết.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { useRef, useState } from "react";

import { BoChonLocCham } from "@/components/shared/bo-chon-loc-cham";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { gio } from "./du-lieu-hang-cho";

const KHOA = ["workers-present"] as const;
const CHON = ["1", "2", "3", "4", "5", "6", "7", "8"].map((n) => ({ ma: n, ten: n }));

function loiKhai(f: ApiFailure) {
  if (f.kind === "no_response") return "Chưa rõ đã ghi hay chưa. Xem con số máy đang có ở trên rồi hãy khai lại.";
  if (f.kind === "unexpected") return "Phản hồi không đúng hợp đồng. Chưa rõ đã ghi hay chưa.";
  switch (f.code) {
    case "not_on_counter_duty": return "Bạn phải đứng quầy mới khai được số người.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "invalid_request": return "Số người phải là số nguyên từ 1 trở lên.";
    default: return "Chưa ghi được. Mã: " + f.code;
  }
}

export function SoNguoiDangLam() {
  const api = useApi();
  const qc = useQueryClient();
  const doc = useQuery({ queryKey: KHOA, queryFn: async () => {
    const r = await call(api.GET("/workers-present"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
  const [mo, setMo] = useState(false);
  const [so, setSo] = useState("");
  const [loi, setLoi] = useState<string | null>(null);
  const [bao, setBao] = useState<string | null>(null);
  const [ban, setBan] = useState(false);
  const chot = useRef(false);
  const loiDoc = doc.error as unknown as ApiFailure | null;
  const khai = doc.data?.declaration;
  const hopLe = /^[1-9]\d{0,2}$/.test(so);

  // Quản lý hôm nay đọc cùng con số này; chủ quán đứng quầy mở cả hai màn trong một lần tải.
  const docLai = () => Promise.all([qc.invalidateQueries({ queryKey: KHOA }), qc.invalidateQueries({ queryKey: ["owner-overview"] })]);
  async function gui() {
    if (chot.current || !hopLe) return;
    chot.current = true;
    setBan(true);
    setLoi(null);
    try {
      const r = await call(api.POST("/workers-present-declarations", { body: { worker_count: Number(so) } }));
      if (r.ok) {
        setMo(false);
        setBao("Đã ghi.");
      } else setLoi(loiKhai(r.failure));
      if (r.ok || r.failure.kind !== "rejected") await docLai();
    } finally { chot.current = false; setBan(false); }
  }

  const dangCo = khai ? `${khai.worker_count} người, khai lúc ${gio(khai.declared_at)}` : "Hôm nay chưa khai";
  return <section aria-label="Số người đang làm" className="mb-4 space-y-2 rounded-lg border p-4">
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-base font-semibold">Người đang làm</h2>
        {doc.isPending ? <p role="status" className="text-sm text-muted-foreground">Đang đọc…</p>
          : doc.data ? <p className="text-sm text-muted-foreground">{dangCo}</p> : null}
      </div>
      <Dialog open={mo} onOpenChange={(open) => { if (chot.current) return; setMo(open); setLoi(null); setBao(null); if (open) setSo(khai ? String(khai.worker_count) : ""); }}>
        <DialogTrigger asChild><Button variant="outline" className="min-h-11 shrink-0">{khai ? "Khai lại số người" : "Khai số người"}</Button></DialogTrigger>
        <DialogContent showCloseButton={false}>
          <DialogTitle>Có mấy người đang làm?</DialogTitle>
          <DialogDescription>Tính cả bạn và người đang đi giao. {doc.data && `Máy đang có: ${dangCo.toLowerCase()}.`}</DialogDescription>
          <BoChonLocCham nhan="Chọn số người" cacMuc={CHON} dangChon={so} chon={setSo} className="grid grid-cols-4 gap-2" />
          <div className="space-y-1">
            <Label htmlFor="so-nguoi-khac">Nhiều hơn thì gõ số</Label>
            <Input id="so-nguoi-khac" inputMode="numeric" className="min-h-11 text-base" value={so} onChange={(e) => setSo(e.target.value.trim())} />
          </div>
          {loi && <Alert variant="destructive"><AlertDescription>{loi}</AlertDescription></Alert>}
          <div className="flex gap-2">
            <Button className="min-h-11 flex-1" disabled={ban || !hopLe} onClick={() => void gui()}>{ban ? <><LoaderCircle aria-hidden className="animate-spin" />Đang lưu…</> : "Lưu"}</Button>
            <Button className="min-h-11 flex-1" variant="outline" disabled={ban} onClick={() => setMo(false)}>Huỷ</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    {bao && <p role="status" className="text-sm">{bao}</p>}
    {doc.isError && <p role="alert" className="text-sm">
      {doc.data === undefined && loiDoc?.kind === "rejected" ? loiKhai(loiDoc) : doc.data ? "Chưa đọc lại được, đang hiện bản trước." : "Chưa đọc được số người đã khai."}{" "}
      <Button variant="outline" className="min-h-11" onClick={() => void doc.refetch()}>Đọc lại số người</Button>
    </p>}
  </section>;
}
