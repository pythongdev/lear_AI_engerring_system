"use client";
// DTN-06 (ADR-189 điểm 4, 6): thẻ *Đào tạo* của hồ sơ. Bài dạy tiếp, bốn số lọc, bài theo phần, lịch sử ghi của một bài;
// chọn thêm vị trí, đánh dấu nhanh và lời nhắc tick *tự làm được*. Trạng thái do backend suy, máy không tự tick.

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AnhPhan, BiaBai, CAC_PHAN, NoiDungBai, VideoBai, tenPhan, type PhanHoc } from "@/components/shared/bai-dao-tao";
import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";
import { NganDay } from "@/components/shared/ngan-day";
import { NhanTrangThai, type TrangThaiBai } from "@/components/shared/tien-do-hoc";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { NganGhiNhanBai } from "./ghi-nhan-bai";
import { useGhiNhan } from "./du-lieu-dao-tao";
import { useKhoBai, type Bai } from "./du-lieu-kho-bai";
import { useTienDo, viSao, type BaiHoc, type NguoiHoc } from "./du-lieu-tien-do";
import { loiChamCong, useGhiNhanVien } from "./nhan-vien-cham-cong-du-lieu";
import { ngayHien, ngayVietNam, type HoSo } from "./nhan-vien-hien-thi";
import { TEN_TRAM, useTramNhanVien } from "./nhan-vien-tram";

type Tram = components["schemas"]["StaffStationCode"];
const NAM_TRAM: Tram[] = ["quay", "trang_banh", "gap_banh", "canh", "don_ban"];
const ngay = (iso: string) => ngayHien(ngayVietNam(new Date(iso)));
const chuaGhi = (b: BaiHoc) => b.status === "not_started" || b.status === "viewed";
const LOC: [TrangThaiBai, string][] = [["passed", "Làm được"], ["needs_coaching", "Kèm thêm"], ["viewed", "Chờ kèm"], ["not_started", "Chưa học"]];

function useGhiLoTrinh<B>(gui: (b: B) => ReturnType<typeof call<NguoiHoc>>) {
  const qc = useQueryClient();
  return useMutation({ retry: false, mutationFn: gui, onSettled: () => Promise.all(["training-progress", "training-records"].map((k) => qc.invalidateQueries({ queryKey: [k] }))) });
}
const loiLoTrinh = (f: ApiFailure) => f.kind !== "rejected" ? "Chưa rõ đã lưu hay chưa. Đã đọc lại; xem lại rồi bấm lại nếu cần, máy không ghi hai lần."
  : f.code === "unauthenticated" ? "Phiên đăng nhập đã hết. Hãy đăng nhập lại." : f.code === "owner_only" ? "Chỉ chủ quán được thực hiện thao tác này." : `Không lưu được. Mã: ${f.code}`;

/** Phần học của một người kèm các bài của phần ấy, theo thứ tự kho bài. */
function phanCua(p: NguoiHoc, kho: Bai[]) {
  const bai = p.lessons.flatMap((b) => { const noi = kho.find((x) => x.training_lesson_id === b.training_lesson_id); return noi ? [{ b, bai: noi }] : []; });
  return CAC_PHAN.flatMap(({ ma }) => { const o = p.sections.find((x) => x.section === ma); return o ? [{ ma, them: o.added, ds: bai.filter((x) => x.bai.section === ma) }] : []; });
}

function NganThemPhan({ p, kho, dong }: { p: NguoiHoc; kho: Bai[]; dong: () => void }) {
  const api = useApi();
  const [loi, setLoi] = useState("");
  const luu = useGhiLoTrinh(({ section, added }: { section: PhanHoc; added: boolean }) => call(api.PUT("/people/{person_id}/training-sections/{section}", { params: { path: { person_id: p.person_id, section } }, body: { added } })));
  const san = new Set(p.sections.filter((x) => !x.added).map((x) => x.section)), them = new Set(p.sections.filter((x) => x.added).map((x) => x.section));
  const dat = async (section: Tram, added: boolean) => { if (luu.isPending) return; setLoi(""); const r = await luu.mutateAsync({ section, added }); if (!r.ok) setLoi(loiLoTrinh(r.failure)); };
  return <NganDay open onOpenChange={(m) => { if (!m) dong(); }} tieuDe={p.role ? "Dạy thêm vị trí" : "Chọn vị trí"} moTa={p.display_name}>
    <p>Bài của vị trí được chọn sẽ vào phần phải học, ghi là <b>Học thêm</b>. Bỏ chọn thì ghi nhận cũ vẫn giữ.</p>
    <fieldset className="divide-y rounded-lg border" disabled={luu.isPending}><legend className="sr-only">Vị trí học thêm của {p.display_name}</legend>
      {NAM_TRAM.filter((x) => !san.has(x)).map((x) => <label key={x} className="flex min-h-14 cursor-pointer items-center gap-3 px-3 py-2">
        <Checkbox className="size-6 min-h-0!" checked={them.has(x)} onCheckedChange={(v) => void dat(x, v === true)} />
        <span className="min-w-0 flex-1"><span className="block text-base">{TEN_TRAM[x]}</span><span className="block text-sm text-muted-foreground">{kho.filter((b) => b.section === x).length} bài</span></span></label>)}</fieldset>
    {luu.isPending && <p role="status">Đang lưu…</p>}{loi && <p role="alert" className="text-destructive">{loi}</p>}
    <Button className="min-h-11 w-full" onClick={dong}>Xong</Button>
  </NganDay>;
}

function NganDanhNhanh({ p, kho, dong, bao }: { p: NguoiHoc; kho: Bai[]; dong: () => void; bao: (s: string) => void }) {
  const api = useApi();
  const [chon, setChon] = useState<PhanHoc[]>([]);
  const [loi, setLoi] = useState("");
  const [ban, setBan] = useState(false);
  const luu = useGhiLoTrinh((section: PhanHoc) => call(api.POST("/people/{person_id}/training-sections/{section}/quick-pass", { params: { path: { person_id: p.person_id, section } } })));
  const phan = phanCua(p, kho).map((x) => ({ ma: x.ma, con: x.ds.filter((y) => chuaGhi(y.b)).length }));
  const gui = async () => {
    if (ban) return;
    const ds = phan.filter((x) => chon.includes(x.ma) && x.con > 0);
    if (!ds.length) { setLoi("Chọn ít nhất một phần."); return; }
    setBan(true); setLoi("");
    // Mỗi phần một giao dịch; phần nào hỏng thì dừng ở đó, phần đã xong tự rời danh sách sau khi đọc lại.
    for (const x of ds) { const r = await luu.mutateAsync(x.ma); if (!r.ok) { setLoi(`${tenPhan(x.ma)}: ${loiLoTrinh(r.failure)}`); setBan(false); return; } }
    bao(`Đã đánh dấu làm được: ${ds.map((x) => tenPhan(x.ma)).join(", ")}.`); dong();
  };
  return <NganDay open onOpenChange={(m) => { if (!m) dong(); }} tieuDe="Đánh dấu nhanh" moTa={p.display_name}>
    <p>Mọi bài chưa ghi trong phần được chọn sẽ thành <b>Làm được</b>, ngày hôm nay. Bài đang cần kèm thêm thì giữ nguyên.</p>
    <fieldset className="divide-y rounded-lg border" disabled={ban}><legend className="sr-only">Phần đánh dấu làm được</legend>{phan.map((x) => <label key={x.ma} className="flex min-h-14 cursor-pointer items-center gap-3 px-3 py-2">
      <Checkbox className="size-6 min-h-0!" disabled={!x.con} checked={chon.includes(x.ma) && x.con > 0} onCheckedChange={(v) => { setLoi(""); setChon(v === true ? [...chon, x.ma] : chon.filter((y) => y !== x.ma)); }} />
      <span className="min-w-0 flex-1"><span className="block text-base">{tenPhan(x.ma)}</span><span className="block text-sm text-muted-foreground">{x.con ? `${x.con} bài chưa ghi` : "Không còn bài chưa ghi"}</span></span></label>)}</fieldset>
    {loi && <p role="alert" className="text-destructive">{loi}</p>}
    <Button className="min-h-11 w-full" disabled={ban} onClick={() => void gui()}>{ban ? "Đang lưu…" : "Đánh dấu làm được"}</Button>
  </NganDay>;
}

/** Một bài của một người: lịch sử ghi, tiêu chí, cách dạy, lối sang đúng bài ở trang Đào tạo. */
function NganBaiCuaNguoi({ p, b, bai, dong, ghi, tin }: { p: NguoiHoc; b: BaiHoc; bai: Bai; dong: () => void; ghi: () => void; tin: string }) {
  const q = useGhiNhan(p.person_id, false);
  const so = q.data?.training_records.filter((r) => r.training_lesson_id === bai.training_lesson_id && r.trainee_person_id === p.person_id && r.hidden_at === null).reverse();
  return <NganDay open onOpenChange={(m) => { if (!m) dong(); }} tieuDe={bai.name} moTa={p.display_name} className="sm:max-w-xl">
    {tin && <p role="status">{tin}</p>}
    <NhanTrangThai t={b.status} />
    <section className="space-y-2"><h3 className="text-base font-semibold">Đã ghi những gì</h3>
      {q.isError && <p role="alert">Chưa đọc được lịch sử ghi.{so && " Đang hiện bản đọc trước."}</p>}{q.isPending && <p role="status">Đang đọc lịch sử ghi…</p>}
      {so && (so.length === 0 && !b.viewed_at ? <p className="text-muted-foreground">Chưa ghi lần nào.</p> : <ul aria-label="Lịch sử ghi" className="divide-y rounded-lg border">
        {so.map((r) => <li key={r.training_record_id} className="space-y-1 p-3"><NhanTrangThai t={r.rating === "pass" ? "passed" : "needs_coaching"} />
          {r.remark && <p className="whitespace-pre-wrap wrap-anywhere">{r.remark}</p>}<p className="text-sm text-muted-foreground">{r.person_name}, {ngay(r.created_at)}</p></li>)}
        {b.viewed_at && <li className="space-y-1 p-3"><p>Đã xem bài</p><p className="text-sm text-muted-foreground">{p.display_name} tự bấm, {ngay(b.viewed_at)}</p></li>}</ul>)}</section>
    <Button className="min-h-11 w-full" onClick={ghi}>Ghi nhận</Button>
    <VideoBai bai={bai} /><NoiDungBai bai={bai} />
    <Button asChild variant="outline" className="min-h-11 w-full"><Link href={`/chu-quan/dao-tao?bai=${bai.training_lesson_id}`}>Mở ở trang Đào tạo</Link></Button>
  </NganDay>;
}

function NhacTick({ nguoi, tram }: { nguoi: HoSo; tram: Tram }) {
  const api = useApi();
  const [loi, setLoi] = useState("");
  const luu = useGhiNhanVien("staff-stations", () => call(api.PUT("/people/{person_id}/stations/{station_code}", { params: { path: { person_id: nguoi.person_id, station_code: tram } }, body: { can_do: true } })));
  return <section aria-label={`Làm được hết bài ${TEN_TRAM[tram]}`} className="space-y-2 rounded-xl bg-brand-soft p-3 text-brand-soft-foreground">
    <h4 className="text-base font-semibold">Đã làm được hết bài {TEN_TRAM[tram]}</h4><p>Bạn thấy {nguoi.display_name} tự làm được vị trí này chưa?</p>
    <Button className="min-h-11" disabled={luu.isPending} onClick={() => { setLoi(""); void luu.mutateAsync(undefined).then(({ ketQua }) => { if (!ketQua.ok) setLoi(loiChamCong(ketQua.failure)); }); }}>{luu.isPending ? "Đang lưu…" : "Tick tự làm được"}</Button>
    {loi && <p role="alert">{loi}</p>}</section>;
}

export function TheDaoTao({ nguoi }: { nguoi: HoSo }) {
  const q = useTienDo(), khoQ = useKhoBai(), tram = useTramNhanVien();
  const kho = khoQ.data?.training_lessons;
  const [loc, setLoc] = useState<TrangThaiBai | null>(null);
  const [mo, setMo] = useState<number | null>(null);
  const [ghi, setGhi] = useState<number | null>(null);
  const [ngan, setNgan] = useState<"them" | "nhanh" | null>(null);
  const [tin, bao] = useState("");
  const p = q.data?.people.find((x) => x.person_id === nguoi.person_id);
  const hong = q.isError || khoQ.isError;
  const doc = <KhoiTrangThaiDoc dangTaiLanDau={!hong && (q.isPending || khoQ.isPending)} chuTai="Đang đọc bài phải học…" docLai={() => { void q.refetch(); void khoQ.refetch(); }} chuDocLai="Đọc lại bài phải học" dangDocLai={q.isFetching || khoQ.isFetching}
    loi={hong ? <p>Chưa đọc được bài phải học.{q.data && kho && " Đang hiện bản đọc trước."}</p> : null} />;
  if (!q.data || !kho) return doc;
  if (!p) return <>{doc}<p>Chưa có phần học cho người này.</p></>;
  const phan = phanCua(p, kho), moi = phan.flatMap((x) => x.ds);
  const tim = (id: number | null) => moi.find((x) => x.bai.training_lesson_id === id);
  const tiep = tim(p.next_training_lesson_id), dangMo = tim(mo), dangGhi = tim(ghi);
  const daTick = tram.data?.staff.find((x) => x.person_id === nguoi.person_id)?.station_codes;
  const du = tram.data ? NAM_TRAM.filter((x) => !daTick?.includes(x) && phan.some((y) => y.ma === x && y.ds.length > 0 && y.ds.every((z) => z.b.status === "passed"))) : [];
  const chuaViTri = !p.role && !p.sections.some((x) => x.section !== "chung");
  const loc_ = phan.map((x) => ({ ...x, loc: x.ds.filter((y) => !loc || y.b.status === loc) })).filter((x) => x.loc.length);
  return <div className="space-y-4">
    {doc}{tin && !dangMo && <p role="status">{tin}</p>}
    {chuaViTri && <section aria-label="Chưa chọn vị trí" className="space-y-2 rounded-xl bg-brand-soft p-3 text-brand-soft-foreground"><h4 className="text-base font-semibold">Chưa chọn vị trí</h4><p>Bây giờ mới có phần ai cũng học. Chọn vị trí thì danh sách bài phải học mới đủ.</p>
      <Button className="min-h-11" onClick={() => setNgan("them")}>Chọn vị trí</Button></section>}
    {du.map((x) => <NhacTick key={x} nguoi={nguoi} tram={x} />)}
    {tiep ? <section aria-label="Dạy tiếp" className="space-y-3 rounded-2xl border bg-card p-3 text-card-foreground sm:grid sm:grid-cols-[14rem_1fr] sm:gap-4 sm:space-y-0"><BiaBai bai={tiep.bai} className="w-full" />
      <div className="space-y-2"><p className="text-sm text-muted-foreground">Dạy tiếp</p><h4 className="text-xl font-semibold wrap-anywhere">{tiep.bai.name}</h4><p className="text-sm text-muted-foreground wrap-anywhere">{viSao(tiep.b)}</p>
        <div className="grid grid-cols-2 gap-2"><Button variant="outline" className="min-h-11" onClick={() => { bao(""); setMo(tiep.bai.training_lesson_id); }}>Xem bài</Button><Button className="min-h-11" onClick={() => { bao(""); setGhi(tiep.bai.training_lesson_id); }}>Ghi nhận</Button></div></div></section>
      : <p className="rounded-xl bg-muted p-3">{p.lesson_count ? "Đã làm được mọi bài. Muốn dạy thêm vị trí khác thì chọn ở cuối phần này." : "Chưa có bài nào trong phần phải học."}</p>}
    <p className="text-base font-medium">{p.passed_count} trên {p.lesson_count} bài làm được</p>
    <div role="group" aria-label="Lọc bài theo trạng thái" className="grid grid-cols-4 gap-1">{LOC.map(([t, ten]) => { const n = p.lessons.filter((b) => b.status === t).length; return <Button key={t} type="button" variant={loc === t ? "default" : "outline"} aria-pressed={loc === t}
      className="h-auto min-h-14 min-w-0 flex-col items-start gap-0 px-2 py-1" onClick={() => setLoc(loc === t ? null : t)}><span className={`text-xl tabular-nums ${t === "needs_coaching" && n && loc !== t ? "text-brand" : ""}`}>{n}</span><span className="text-sm">{ten}</span></Button>; })}</div>
    {loc_.length === 0 ? <p className="text-muted-foreground">Không có bài nào ở trạng thái này.</p> : loc_.map((x) => <section key={x.ma} aria-label={tenPhan(x.ma)} className="space-y-2">
      <h4 className="flex items-center gap-2 text-base font-semibold"><span className="relative size-8 shrink-0 overflow-hidden rounded-lg"><AnhPhan phan={x.ma} /></span>{tenPhan(x.ma)}
        <span className="ml-auto shrink-0 text-sm font-normal text-muted-foreground">{x.them && "Học thêm, "}{x.ds.filter((y) => y.b.status === "passed").length} trên {x.ds.length}</span></h4>
      <ul className="divide-y rounded-xl border">{x.loc.map(({ b, bai }) => { const khi = b.last_record?.created_at ?? b.viewed_at; return <li key={bai.training_lesson_id}><button type="button" className="flex min-h-16 w-full items-center gap-3 px-3 py-2 text-left" onClick={() => { bao(""); setMo(bai.training_lesson_id); }}>
        <BiaBai bai={bai} className="w-20 rounded-lg [&>span]:size-6 [&_svg]:size-3" /><span className="min-w-0 flex-1 space-y-1"><b className="block text-base font-semibold wrap-anywhere">{bai.name}</b><NhanTrangThai t={b.status} />
          {(b.status === "needs_coaching" && b.last_record?.remark || khi) && <span className="block text-sm text-muted-foreground wrap-anywhere">{b.status === "needs_coaching" && b.last_record?.remark ? `${b.last_record.remark} ` : ""}{khi && ngay(khi)}</span>}</span>
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" /></button></li>; })}</ul></section>)}
    <div className="grid grid-cols-2 gap-2"><Button variant="outline" className="min-h-11 whitespace-normal" onClick={() => setNgan("them")}><Plus aria-hidden="true" />{p.role ? "Dạy thêm vị trí" : "Chọn vị trí học"}</Button>
      <Button variant="outline" className="min-h-11 whitespace-normal" onClick={() => { bao(""); setNgan("nhanh"); }}>Đánh dấu nhanh</Button></div>
    <p className="text-sm text-muted-foreground">Đánh dấu nhanh dùng cho người đã làm lâu, khỏi ghi từng bài.</p>
    {dangMo && !dangGhi && <NganBaiCuaNguoi p={p} b={dangMo.b} bai={dangMo.bai} tin={tin} dong={() => { bao(""); setMo(null); }} ghi={() => { bao(""); setGhi(dangMo.bai.training_lesson_id); }} />}
    {dangGhi && <NganGhiNhanBai nguoi={p} bai={dangGhi.bai} dong={() => setGhi(null)} bao={bao} />}
    {ngan === "them" && <NganThemPhan p={p} kho={kho} dong={() => setNgan(null)} />}
    {ngan === "nhanh" && <NganDanhNhanh p={p} kho={kho} dong={() => setNgan(null)} bao={bao} />}
  </div>;
}
