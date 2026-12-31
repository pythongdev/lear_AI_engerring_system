"use client";

import { KhungXuongDoc } from "@/components/shared/khung-tai";
import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Plus, RotateCw, X } from "lucide-react";
import "./giao-viec.css";
import { useNguoi, type Nguoi } from "./du-lieu-nhan-vien";
import { FormMenu, OMenu, chuMenu, soMenu } from "./form-menu";
import { CAC_PHAN } from "@/components/shared/bai-dao-tao";
import { useKhoBai } from "./du-lieu-kho-bai";
import { baiMat, daDoi, useViec, useTaoViec, useSuaViec, useAnViec, useDanhDau, loiGiaoViec, oLoiGiaoViec,
  type Viec, type AnViec } from "./du-lieu-giao-viec";

// datetime-local không mang múi giờ: luôn gắn +07:00, không dùng múi giờ máy.
const hanGui = (value: string) => `${value}${value.length === 16 ? ":00" : ""}+07:00`;
const hanSchema = z.string().min(1, "Chọn ngày và giờ hoàn thành.").refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(value)) return false;
  const d = new Date(hanGui(value));
  return Number.isFinite(d.getTime()) && new Date(d.getTime() + 7 * 3600 * 1000).toISOString().slice(0, value.length) === value;
}, "Ngày giờ chưa hợp lệ.");
const taoSchema = z.object({ content: chuMenu, assignee_person_id: soMenu, due_at: hanSchema, training_lesson_id: z.number().nullable() });
const suaSchema = taoSchema.extend({ reason: chuMenu, due_at: z.union([hanSchema, z.literal("")]) });
function hanNhap(iso: string | null) {
  if (!iso) return "";
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value;
  const value = `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}:${part("second")}`;
  return value.endsWith(":00") ? value.slice(0, 16) : value;
}
const anSchema = z.object({ reason: chuMenu });
const loi = { loi: loiGiaoViec, oLoi: oLoiGiaoViec };
const luc = (iso: string | number) => new Date(iso).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
type Chung = { bao: (s: string) => void; nguoi: Nguoi[]; dong: () => void; daLuu: () => void };
const options = (nguoi: Nguoi[]) => nguoi.map((p) => ({ id: p.person_id, ten: p.display_name }));

function HopThoai({ mo, dong, ten, children, nut }: { mo: boolean; dong: () => void; ten: string; children: ReactNode; nut: ReactNode }) {
  return <Dialog open={mo} onOpenChange={(open) => { if (!open) dong(); }}>
    <DialogTrigger asChild>{nut}</DialogTrigger>
    <DialogContent className="gv-dialog" showCloseButton={false}>
      <div className="gv-dialog-heading"><div><p className="gv-eyebrow">GIAO VIỆC</p><DialogTitle>{ten}</DialogTitle>
        <DialogDescription>Ghi rõ việc cần làm và chọn người nhận.</DialogDescription></div>
        <DialogClose asChild><Button variant="ghost" size="icon" aria-label="Đóng hộp thoại"><X aria-hidden="true" /></Button></DialogClose>
      </div>
      {children}
    </DialogContent>
  </Dialog>;
}
function NoiDung({ o, error }: { o: UseFormRegisterReturn<"content">; error?: string }) {
  const id = useId();
  return <div className="gv-content-field"><label htmlFor={id}>Nội dung</label>
    <textarea id={id} {...o} placeholder="Ví dụ: Chuẩn bị bàn ghế trước giờ mở cửa"
      aria-invalid={!!error} aria-describedby={error ? `${id}-loi` : undefined} />
    {error && <p id={`${id}-loi`} className="text-destructive">{error}</p>}
  </div>;
}
function HanHoanThanh({ o, error, batBuoc }: { o: UseFormRegisterReturn<"due_at">; error?: string; batBuoc: boolean }) {
  const id = useId();
  return <div className="gv-content-field"><label htmlFor={id}>Hạn hoàn thành{batBuoc ? " *" : ""}</label>
    <input id={id} type="datetime-local" step="1" {...o} required={batBuoc} aria-invalid={!!error} aria-describedby={`${id}-goi-y${error ? ` ${id}-loi` : ""}`} />
    <small id={`${id}-goi-y`}>Ngày và giờ Việt Nam (GMT+7).{!batBuoc && " Việc cũ chưa có hạn có thể để trống."}</small>
    {error && <p id={`${id}-loi`} className="text-destructive">{error}</p>}
  </div>;
}
/** Bài trong kho để người nhận mở ra xem; bài đang trỏ mà đã ẩn thì vẫn giữ được, không chọn mới được (ADR-189 điểm 8). */
function ChonBai({ o, error, dangTro }: { o: UseFormRegisterReturn<"training_lesson_id">; error?: string; dangTro?: Viec["training_lesson"] }) {
  const id = useId();
  const kho = useKhoBai();
  const bai = (kho.data?.training_lessons ?? []).filter((b) => b.hidden_at === null && b.training_lesson_id !== dangTro?.training_lesson_id);
  return <div className="gv-content-field"><label htmlFor={id}>Bài học kèm theo</label>
    <select id={id} {...o} aria-invalid={!!error} aria-describedby={`${id}-goi-y${error ? ` ${id}-loi` : ""}`}>
      <option value="">Không gắn bài</option>
      {dangTro && <option value={dangTro.training_lesson_id}>{dangTro.name}{dangTro.hidden && " (bài đã ẩn)"}</option>}
      {CAC_PHAN.map((p) => ({ ...p, ds: bai.filter((b) => b.section === p.ma) })).filter((p) => p.ds.length > 0).map((p) => <optgroup key={p.ma} label={p.ten}>
        {p.ds.map((b) => <option key={b.training_lesson_id} value={b.training_lesson_id}>{b.name}</option>)}</optgroup>)}
    </select>
    <small id={`${id}-goi-y`} className="gv-lesson-hint">{kho.isError && !kho.data ? "Chưa đọc được kho bài. Vẫn giao được việc không gắn bài."
      : kho.isPending ? "Đang đọc kho bài…" : "Người nhận bấm vào việc để xem đúng bài này. Có thể để trống."}</small>
    {error && <p id={`${id}-loi`} className="text-destructive">{error}</p>}
  </div>;
}
const oBai = { setValueAs: (v: unknown) => v === "" || v === null ? null : Number(v) };
function FormTao({ nguoi, dong, daLuu }: Chung) {
  const luu = useTaoViec();
  const form = useForm<z.infer<typeof taoSchema>>({ resolver: zodResolver(taoSchema), defaultValues: { content: "", due_at: "", training_lesson_id: null } });
  return <FormMenu form={form} ten="Giao việc mới" nut="Giao việc" gui={async ({ training_lesson_id, ...body }) => {
      const r = await luu.mutateAsync({ ...body, due_at: hanGui(body.due_at), ...(training_lesson_id && { training_lesson_id }) });
      if (!r.ok && baiMat(r.failure)) form.setValue("training_lesson_id", null);
      return r;
    }} cacO={["content", "assignee_person_id", "due_at", "training_lesson_id"]}
    dong={dong} daLuu={daLuu} {...loi}>
    <NoiDung o={form.register("content")} error={form.formState.errors.content?.message} />
    <OMenu form={form} o="assignee_person_id" nhan="Người nhận" options={options(nguoi)} />
    <HanHoanThanh o={form.register("due_at")} error={form.formState.errors.due_at?.message} batBuoc />
    <ChonBai o={form.register("training_lesson_id", oBai)} error={form.formState.errors.training_lesson_id?.message} />
  </FormMenu>;
}
function FormSua({ t, nguoi, dong, daLuu, bao }: Chung & { t: Viec }) {
  const luu = useSuaViec(t.assigned_task_id);
  const baiCu = t.training_lesson?.training_lesson_id ?? null;
  const form = useForm<z.infer<typeof suaSchema>>({ resolver: zodResolver(t.due_at ? taoSchema.extend({ reason: chuMenu }) : suaSchema), defaultValues: {
    content: t.content, assignee_person_id: t.assignee_person_id, reason: "", due_at: hanNhap(t.due_at), training_lesson_id: baiCu,
  } });
  return <FormMenu form={form} ten={`Sửa ${t.content}`} nut="Lưu thay đổi" gui={async ({ training_lesson_id, ...body }) => {
      const r = await luu.mutateAsync({ ...body, due_at: body.due_at && body.due_at !== hanNhap(t.due_at) ? hanGui(body.due_at) : undefined,
        ...(training_lesson_id !== baiCu && { training_lesson_id }) });
      if (!r.ok && baiMat(r.failure)) form.setValue("training_lesson_id", baiCu);
      if (!r.ok && daDoi(r.failure)) bao(loiGiaoViec(r.failure));
      return r;
    }}
    cacO={["content", "assignee_person_id", "reason", "due_at", "training_lesson_id"]} dong={dong} daLuu={daLuu} {...loi}>
    <NoiDung o={form.register("content")} error={form.formState.errors.content?.message} />
    <OMenu form={form} o="assignee_person_id" nhan="Người nhận" options={options(nguoi)} />
    <HanHoanThanh o={form.register("due_at")} error={form.formState.errors.due_at?.message} batBuoc={!!t.due_at} />
    <ChonBai o={form.register("training_lesson_id", oBai)} error={form.formState.errors.training_lesson_id?.message} dangTro={t.training_lesson} />
    <OMenu form={form} o="reason" nhan="Lý do" />
  </FormMenu>;
}
function FormAn({ t, dong, daLuu, bao }: { bao: (s: string) => void; t: Viec; dong: () => void; daLuu: () => void }) {
  const luu = useAnViec(t.assigned_task_id);
  const form = useForm<AnViec>({ resolver: zodResolver(anSchema), defaultValues: { reason: "" } });
  return <FormMenu form={form} ten={`Xoá ${t.content}`} nut="Xác nhận xoá" gui={async (body) => {
      const r = await luu.mutateAsync(body);
      if (!r.ok && daDoi(r.failure)) bao(loiGiaoViec(r.failure));
      return r;
    }}
    cacO={["reason"]} dong={dong} daLuu={daLuu} {...loi}>
    <p>Việc sẽ biến khỏi danh sách, vết vẫn giữ.</p>
    <OMenu form={form} o="reason" nhan="Lý do" />
  </FormMenu>;
}
function TheViec({ t, nguoi, bao }: { t: Viec; nguoi: Nguoi[]; bao: (s: string) => void }) {
  const [sua, setSua] = useState<"sua" | "an" | null>(null);
  const danhDau = useDanhDau(t.assigned_task_id);
  const chot = useRef(false);
  const cuoi = t.marks.at(-1);
  const dong = () => setSua(null);
  async function danh() {
    if (chot.current) return;
    chot.current = true;
    try {
      const r = await danhDau.mutateAsync({ mark: t.done ? "undone" : "done" });
      bao(r.ok ? "Đã lưu đánh dấu." : loiGiaoViec(r.failure));
    } finally { chot.current = false; }
  }
  return <TableRow className="gv-task">
    <TableCell className="gv-task-title"><h2>{t.content}</h2><small>CV-{String(t.assigned_task_id).padStart(3, "0")}</small>
      {t.training_lesson && <p className="gv-lesson">Bài học: {t.training_lesson.name}{t.training_lesson.hidden && " (bài đã ẩn)"}</p>}</TableCell>
    <TableCell><span className="gv-person"><span className="gv-avatar" aria-hidden="true">{t.assignee_name.split(" ").filter(Boolean).map((n) => n[0]).slice(-2).join("")}</span>{t.assignee_name}</span></TableCell>
    <TableCell>{t.person_name}</TableCell>
    <TableCell className="gv-time"><p>{luc(t.created_at)}</p><p className="gv-due">Hạn hoàn thành: {t.due_at ? luc(t.due_at) : "Chưa có hạn"}</p></TableCell>
    <TableCell><span className={`gv-badge ${t.done ? "" : "gv-pending"}`}>{t.done ? "Đã xong" : "Chưa xong"}</span></TableCell>
    <TableCell className="gv-last-mark">{cuoi ? <>{cuoi.person_name} · {luc(cuoi.created_at)}</> : "—"}</TableCell>
    <TableCell><div className="gv-task-actions">
      <HopThoai mo={sua === "sua"} dong={dong} ten="Sửa công việc" nut={<Button variant="outline" disabled={danhDau.isPending} onClick={() => setSua("sua")} aria-label={`Sửa ${t.content}`}>Sửa</Button>}>
        <FormSua bao={bao} t={t} nguoi={nguoi} dong={dong} daLuu={() => { bao("Đã sửa việc."); dong(); }} />
      </HopThoai>
      <Button variant="outline" disabled={danhDau.isPending} onClick={() => void danh()}>{t.done ? "Bỏ đánh dấu xong" : "Đánh dấu xong"}</Button>
      <HopThoai mo={sua === "an"} dong={dong} ten="Xoá công việc" nut={<Button variant="outline" disabled={danhDau.isPending} onClick={() => setSua("an")} aria-label={`Xoá ${t.content}`}>Xoá việc</Button>}>
        <FormAn bao={bao} t={t} dong={dong} daLuu={() => { bao("Đã xoá việc khỏi danh sách."); dong(); }} />
      </HopThoai>
    </div></TableCell>
  </TableRow>;
}

export function TrangGiaoViec() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const raw = params.get("assignee_person_id");
  const assignee = raw && /^\d+$/.test(raw) && Number(raw) > 0 ? Number(raw) : undefined;
  const query = useViec(assignee);
  const nguoi = useNguoi();
  const [tao, setTao] = useState(false);
  const [thongBao, bao] = useState<string | null>(null);
  const id = useId();
  const [trangThai, setTrangThai] = useState("all");
  const [tim, setTim] = useState("");
  const tasks = query.data?.assigned_tasks ?? [];
  const shown = tasks.filter((t) => (trangThai === "all" || t.done === (trangThai === "done"))
    && t.content.toLocaleLowerCase("vi").includes(tim.trim().toLocaleLowerCase("vi")));
  const doneCount = tasks.filter((t) => t.done).length;
  return <div className="gv-page">
    <header className="gv-header"><div><p className="gv-eyebrow">CON NGƯỜI / GIAO VIỆC</p>
      <h1>Giao việc</h1><p className="gv-muted">Việc rõ ràng, cùng nhau hoàn thành.</p></div>
      <div className="gv-header-actions"><Button variant="outline" aria-label="Đọc lại danh sách" disabled={query.isFetching || nguoi.isFetching}
        onClick={() => { void query.refetch(); void nguoi.refetch(); }}><RotateCw aria-hidden="true" />Đọc lại</Button>
        <HopThoai mo={tao} dong={() => setTao(false)} ten="Thêm công việc" nut={<Button onClick={() => setTao(true)} aria-label="Giao việc mới"><Plus aria-hidden="true" />Thêm</Button>}>
          <FormTao bao={bao} nguoi={nguoi.data?.people ?? []} dong={() => setTao(false)} daLuu={() => { bao("Đã giao việc."); setTao(false); }} />
        </HopThoai>
      </div>
    </header>
    <section className="gv-overview" aria-label="Tóm tắt công việc">
      {[["Tổng công việc", tasks.length, assignee ? "Của người nhận đang chọn" : "Trong danh sách công việc"],
        ["Chưa xong", tasks.length - doneCount, "Cần tiếp tục thực hiện"],
        ["Đã xong", doneCount, "Đã được đánh dấu hoàn thành"]].map(([label, count, note], i) =>
        <article className={`gv-metric ${i === 1 ? "gv-attention" : ""}`} key={label}><h2>{label}</h2><strong>{query.data ? count : "—"}</strong><p>{note}</p></article>)}
    </section>
    <section className="gv-list" aria-labelledby={`${id}-title`}>
    <div className="gv-section-intro"><h2 id={`${id}-title`}>Danh sách công việc</h2><small>{query.data ? `${shown.length} công việc` : "Đang đọc…"}</small></div>
    <div className="gv-toolbar"><div className="gv-tabs" role="group" aria-label="Lọc trạng thái">
      {[["all", "Tất cả"], ["pending", "Chưa xong"], ["done", "Đã xong"]].map(([value, label]) =>
        <Button key={value} variant="outline" aria-pressed={trangThai === value} onClick={() => setTrangThai(value)}>{label}</Button>)}
    </div><div className="gv-filters"><input type="search" aria-label="Tìm nội dung công việc" placeholder="Tìm công việc…" value={tim} onChange={(e) => setTim(e.target.value)} />
    <label htmlFor={id} className="sr-only">Lọc người nhận</label>
    <select id={id} value={assignee ?? ""} className="h-9 rounded-md border bg-background px-3" onChange={(e) => {
      const next = new URLSearchParams(params.toString());
      if (e.target.value) next.set("assignee_person_id", e.target.value); else next.delete("assignee_person_id");
      router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
    }}>
      <option value="">Mọi người</option>
      {(nguoi.data?.people ?? []).map((p) => <option key={p.person_id} value={p.person_id}>{p.display_name}</option>)}
    </select></div></div>
    {nguoi.isPending && <p role="status">Đang đọc danh sách người…</p>}
    {nguoi.isError && <Alert role="alert"><AlertDescription>Chưa đọc được danh sách người.
      {nguoi.data && ` Đang hiện bản đọc trước, lúc ${luc(nguoi.dataUpdatedAt)}.`}
    </AlertDescription></Alert>}
    {thongBao && <p role="status">{thongBao}</p>}
    {query.isPending && <KhungXuongDoc chu={query.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc danh sách việc…"} />}
    {query.isError && <Alert role="alert"><AlertDescription>Chưa đọc được danh sách việc.
      {query.data && ` Đang hiện bản đọc trước, lúc ${luc(query.dataUpdatedAt)}.`}
      {thongBao?.startsWith("Đã ") && " Đã ghi, chưa cập nhật được dữ liệu."}
    </AlertDescription></Alert>}
    {query.data && <>
      {query.isFetching && <p role="status">Đang đọc lại danh sách việc…</p>}
      {tasks.length === 0 ? <p className="gv-empty">Chưa có việc nào.</p> : shown.length === 0 ? <p className="gv-empty">Không có công việc phù hợp.</p> : <>
        <div className="gv-table-scroll" tabIndex={0} role="region" aria-label="Danh sách công việc">
          <Table className="gv-table"><TableHeader><TableRow>
            {["Nội dung công việc", "Người nhận", "Người giao", "Lúc giao", "Trạng thái", "Đánh dấu gần nhất", "Thao tác"].map((ten) => <TableHead key={ten} scope="col">{ten}</TableHead>)}
          </TableRow></TableHeader><TableBody>{shown.map((t) => <TheViec key={t.assigned_task_id} t={t} nguoi={nguoi.data?.people ?? []} bao={bao} />)}</TableBody></Table>
        </div>
      </>}
    </>}
    </section>
  </div>;
}
