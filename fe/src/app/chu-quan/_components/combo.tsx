"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Search } from "lucide-react";
import { useState } from "react";
import { cn } from "cn";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import "./combo.css";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useSanPham, type Mon } from "./du-lieu-san-pham";
import { useCombo, useCapNhatCombo, useGoiYMuc, useAnCombo, useDatPhuThuCombo, tienMenu, type KieuMenu } from "./du-lieu-danh-muc-combo";
import { useTopping, type NhomTopping } from "./du-lieu-topping";
import { FormMenu, OMenu, chuMenu, soMenu } from "./form-menu";
import { FormLapCombo } from "./form-lap-combo";
import { FormAnhCombo } from "./form-anh-combo";
import { leChu, vienRo } from "./khung-trang";
import { BiaTrang } from "./bia-trang";
import { DanhSachCombo, NganXemCombo, oCua, type Combo, type OCombo } from "./danh-sach-combo";
import { useGiaCombo } from "./gia-theo-nhan";
import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { boDau } from "@/lib/bo-dau";

type Bao = (message: string) => void;
const lapSchema = z.object({ name: chuMenu, price_vnd: soMenu,
  items: z.array(z.object({ menu_item_id: soMenu, quantity: soMenu })).min(1, "Cần ít nhất một món."),
}).superRefine((body, ctx) => {
  const daChon = new Set<number>();
  body.items.forEach((item, i) => {
    if (daChon.has(item.menu_item_id)) ctx.addIssue({ code: "custom", path: ["items", i, "menu_item_id"], message: "Món bị trùng. Hãy chọn món khác." });
    daChon.add(item.menu_item_id);
  });
});
const capNhatSchema = lapSchema.safeExtend({ reason: chuMenu });
const anSchema = z.object({ reason: chuMenu });
const monMoi = () => ({ menu_item_id: NaN, quantity: 1 });

function FormCapNhatCombo({ c, mon, bao, dong }: { c: Combo; mon: Mon[]; bao: Bao; dong: () => void }) {
  const luu = useCapNhatCombo(c.menu_combo_id);
  const form = useForm<KieuMenu["UpdateMenuCombo"]>({ resolver: zodResolver(capNhatSchema), defaultValues: {
    name: c.name, price_vnd: c.price_vnd,
    items: c.items.map((item) => ({ menu_item_id: item.menu_item_id, quantity: item.quantity })), reason: "",
  } });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "items" });
  const options = [...mon, ...c.items.filter((item) => !mon.some((m) => m.menu_item_id === item.menu_item_id))
    .map((item) => ({ menu_item_id: item.menu_item_id, item_name: `${item.item_name} (ngừng bán)` }))];
  return <FormMenu form={form} ten={`Cập nhật ${c.name}`} nut="Lưu combo" gui={luu.mutateAsync}
    cacO={["name", "price_vnd", "reason", "items", ...fields.flatMap((_, i) => [`items.${i}.menu_item_id`, `items.${i}.quantity`] as const)]}
    dong={dong} daLuu={(data) => { bao(`Đã cập nhật combo ${data.name}. Giá combo ${tienMenu(data.price_vnd)}.`); dong(); }}>
    <p className="cb-muted">Tên, giá và thành phần được lưu cùng lúc. Chỉ cập nhật ngoài giờ bán.</p>
    <OMenu form={form} o="name" nhan="Tên combo" />
    <OMenu form={form} o="price_vnd" nhan="Giá combo (đồng)" so />
    <div><h3 className="cb-form-heading">Thành phần combo</h3><p className="cb-muted">Chọn món và số suất. Bỏ món khỏi danh sách sẽ giữ lịch sử đơn cũ.</p></div>
    {fields.map((f, i) => <fieldset key={f.id} className="cb-ingredient">
      <legend className="sr-only">Món {i + 1}</legend>
      <OMenu form={form} o={`items.${i}.menu_item_id`} nhan={`Món ${i + 1}`}
        options={options.map((m) => ({ id: m.menu_item_id, ten: m.item_name }))} />
      <OMenu form={form} o={`items.${i}.quantity`} nhan={`Số suất món ${i + 1}`} so />
      <Button type="button" variant="outline" aria-label={`Bỏ món ${i + 1}`} disabled={fields.length === 1 || form.formState.isSubmitting}
        onClick={() => remove(i)}>×</Button>
    </fieldset>)}
    {form.formState.errors.items?.message && <FieldError>{form.formState.errors.items.message}</FieldError>}
    <Button type="button" variant="outline" onClick={() => append(monMoi())}>Thêm món vào combo</Button>
    <OMenu form={form} o="reason" nhan="Lý do cập nhật" />
  </FormMenu>;
}
function FormAnCombo({ c, dong, bao }: { c: Combo; dong: () => void; bao: Bao }) {
  const luu = useAnCombo(c.menu_combo_id);
  const form = useForm<KieuMenu["HideMenuCombo"]>({ resolver: zodResolver(anSchema), defaultValues: { reason: "" } });
  return <FormMenu form={form} ten={`Ẩn ${c.name}`} nut="Xác nhận ẩn" gui={luu.mutateAsync}
    cacO={["reason"]} dong={dong} daLuu={(data) => { bao(`Đã ẩn combo ${data.name}.`); dong(); }}>
    <OMenu form={form} o="reason" nhan="Lý do" />
  </FormMenu>;
}
// T-211: mức phụ thu theo món của combo (§8.9 lượt bảy · tám). Lựa chọn của mỗi món đọc từ GET /option-groups (menu_item_ids),
// bỏ lựa chọn đã ẩn; ô trống là chưa đặt (hàm giá cộng 0đ); chỉ gửi cặp đã đổi, kèm lý do. Màn không tính giá combo.
type O = { key: string; menu_item_id: number; menu_option_id: number; ten: string; hienCo?: number };
function FormDatPhuThu({ c, nhom, dong, bao }: { c: Combo; nhom: NhomTopping[]; dong: () => void; bao: Bao }) {
  const luu = useDatPhuThuCombo(c.menu_combo_id);
  const cacO: O[] = c.items.flatMap((mon) => nhom.filter((g) => g.menu_item_ids.includes(mon.menu_item_id)).flatMap((g) =>
    g.options.filter((o) => o.hidden_at === null).map((o) => ({
      key: `${mon.menu_item_id}-${o.menu_option_id}`, menu_item_id: mon.menu_item_id, menu_option_id: o.menu_option_id,
      ten: `${mon.item_name} · ${g.name} · ${o.name}`,
      hienCo: mon.surcharges.find((s) => s.menu_option_id === o.menu_option_id)?.surcharge_vnd,
    }))));
  const schema = z.object({ reason: chuMenu, muc: z.record(z.string(), z.string().trim()
    .regex(/^\d*$/, "Nhập số đồng, từ 0 trở lên.")) }).superRefine((body, ctx) => {
    if (!cacO.some((o) => body.muc[o.key] !== "" && Number(body.muc[o.key]) !== o.hienCo))
      ctx.addIssue({ code: "custom", path: ["reason"], message: "Chưa đổi mức nào." });
  });
  const form = useForm<{ reason: string; muc: Record<string, string> }>({ resolver: zodResolver(schema),
    defaultValues: { reason: "", muc: Object.fromEntries(cacO.map((o) => [o.key, o.hienCo === undefined ? "" : String(o.hienCo)])) } });
  const gui = ({ reason, muc }: { reason: string; muc: Record<string, string> }) => luu.mutateAsync({ reason, surcharges: cacO
    .filter((o) => muc[o.key] !== "" && Number(muc[o.key]) !== o.hienCo)
    .map((o) => ({ menu_item_id: o.menu_item_id, menu_option_id: o.menu_option_id, surcharge_vnd: Number(muc[o.key]) })) });
  if (cacO.length === 0) return <p>Các món của combo này không có lựa chọn nào để đặt phụ thu.</p>;
  return <FormMenu form={form} ten={`Đặt phụ thu ${c.name}`} nut="Lưu phụ thu" gui={gui} cacO={["reason"]} dong={dong}
    daLuu={(data) => { bao(`Đã đặt phụ thu cho ${data.name}.`); dong(); }}>
    <p className="text-sm text-muted-foreground">Mức cộng vào giá combo cho mỗi suất chọn lựa chọn ấy; để trống là chưa đặt (cộng 0 đ). Chỉ đặt ngoài giờ bán.</p>
    {cacO.map((o) => <OMenu key={o.key} form={form} o={`muc.${o.key}`} nhan={o.ten} />)}
    <OMenu form={form} o="reason" nhan="Lý do" />
  </FormMenu>;
}
const TEN_O: Record<OCombo, string> = { ban: "Đang bán", "khong-thay": "Khách không thấy", an: "Đã ẩn" };
const CAC_O = ["ban", "khong-thay", "an"] as const;
export function TrangCombo() {
  const query = useCombo();
  const sanPham = useSanPham();
  const topping = useTopping();
  const goiY = useGoiYMuc();
  // Bán lẻ thì có cộng tiền mà combo chưa đặt mức nào cho món ấy.
  const chuaDat = (monId: number) => !!goiY.data?.items.find((x) => x.menu_item_id === monId)?.surcharges.some((o) => o.surcharge_vnd > 0);
  const [thongBao, bao] = useState<string | null>(null);
  const [loc, setLoc] = useState<OCombo>("ban");
  const [tim, setTim] = useState("");
  const [dang, setDang] = useState<DangXem>("the");
  const gia = useGiaCombo();
  const [chon, setChon] = useState<number | null>(null);
  const [sua, setSua] = useState<"lap" | "cap-nhat" | "an" | null>(null);
  const data = query.data;
  const combos = data?.combos ?? [];
  const dem = (o: OCombo) => combos.filter((x) => oCua(x) === o).length;
  const dangTim = boDau(tim) !== "";
  const khop = combos.filter((x) => boDau(x.name).includes(boDau(tim)));
  const hien = khop.filter((x) => oCua(x) === loc);
  const c = combos.find((item) => item.menu_combo_id === chon);
  const mon = sanPham.data && [...sanPham.data.categories.flatMap((c) => c.items), ...sanPham.data.uncategorized_items].filter((m) => !m.discontinued);
  const dong = () => setSua(null);
  const docLai = () => { void query.refetch(); void sanPham.refetch(); void topping.refetch(); void goiY.refetch(); gia.docLai(); };
  return <div className={cn("mx-auto w-full min-w-0 max-w-[1240px] space-y-4 pb-6", vienRo)}>
    <BiaTrang anh="/images/san-pham/bia-combo.webp" ten="Combo" phu={data && `${dem("ban")} combo khách đang thấy`}
      nut={<Button className="min-h-11 bg-brand px-4 text-base text-brand-foreground hover:bg-brand/90" disabled={!mon} onClick={() => { void goiY.refetch(); setChon(null); setSua("lap"); }}><Plus aria-hidden="true" />Lập combo</Button>} />
    <Button variant="outline" className="min-h-11 max-sm:mx-3" disabled={query.isFetching || sanPham.isFetching} onClick={docLai}>Đọc lại danh sách</Button>
    {query.isPending && <p role="status" className={leChu}>{query.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc danh sách combo…"}</p>}
    {query.isError && <Alert role="alert"><AlertDescription>Chưa đọc được danh sách combo.
      {data ? ` Đang hiện bản đọc trước, lúc ${new Date(query.dataUpdatedAt).toLocaleTimeString("vi-VN")}.` : " Hãy thử lại."}
      {thongBao && " Đã ghi, chưa cập nhật được dữ liệu."}
    </AlertDescription></Alert>}
    {thongBao && <p className={cn("font-medium text-success", leChu)} role="status">{thongBao}</p>}
    {data && <>
      {query.isFetching && <p role="status" className={leChu}>Đang đọc lại danh sách combo…</p>}
      <section className={cn("space-y-4", leChu)} aria-label="Combo của quán">
        <div className="grid gap-2 lg:flex lg:items-center">
          <div role="group" aria-label="Lọc combo" className="flex flex-wrap gap-2 lg:mr-auto">{CAC_O.map((o) => <Button key={o} variant={o === loc ? "default" : "outline"} aria-pressed={o === loc} className="min-h-11"
            onClick={() => setLoc(o)}>{TEN_O[o]} <span className="tabular-nums">{dem(o)}</span></Button>)}</div>
          <div className="relative lg:w-64"><Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Tìm tên combo" placeholder="Tìm tên combo" value={tim} onChange={(e) => setTim(e.target.value)} className="h-11 bg-background pl-10 text-base md:text-base" /></div>
          <ChuyenDangXem nhan="Dạng xem combo" dangChon={dang} chon={setDang} className="[&_button]:text-foreground lg:w-80" />
        </div>
        {gia.loi && <p role="alert">Chưa đọc được giá theo nhân, trang đang hiện giá đặt của từng combo.</p>}
        {hien.length > 0 ? <DanhSachCombo combos={hien} dang={dang} mo={(id) => { dong(); setChon(id); }} gia={gia} anhVersion={query.dataUpdatedAt} />
          : <p className="text-muted-foreground">{combos.length === 0 ? "Chưa có combo." : dangTim ? `Không có combo nào tên “${tim.trim()}” ở ô ${TEN_O[loc]}.` : `Không có combo nào ở ô ${TEN_O[loc]}.`}</p>}
        {dangTim && CAC_O.filter((o) => o !== loc).map((o) => { const khac = khop.filter((x) => oCua(x) === o); return khac.length > 0 && <div key={o} role="status" className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3">
          <p className="min-w-0 flex-1 basis-56">{khac.map((x) => x.name).join(", ")} ở ô {TEN_O[o]}.</p>
          <Button variant="outline" className="min-h-11" onClick={() => setLoc(o)}>Sang ô {TEN_O[o]}</Button></div>; })}
      </section>
    </>}
    {sanPham.isPending && <p role="status" className={leChu}>{sanPham.fetchStatus === "paused" ? "Đang chờ kết nối để đọc món." : "Đang đọc danh sách món…"}</p>}
    {sanPham.isError && <Alert role="alert"><AlertDescription>Chưa đọc được danh sách món.
      {sanPham.data && ` Đang hiện bản đọc trước, lúc ${new Date(sanPham.dataUpdatedAt).toLocaleTimeString("vi-VN")}.`}
    </AlertDescription></Alert>}
    {c && sua === null && <NganXemCombo key={c.menu_combo_id} c={c} gia={gia} anhVersion={query.dataUpdatedAt} chuaDat={chuaDat} suaDuoc={!!mon} sua={() => setSua("cap-nhat")} an={() => setSua("an")} dong={() => setChon(null)} />}
    {sua === "lap" && mon && <FormLapCombo mon={mon} bao={bao} dong={dong} goiY={{ data: goiY.data, luc: goiY.dataUpdatedAt, loi: goiY.isError, docLai: () => void goiY.refetch() }} />}
    <Dialog open={sua !== null && sua !== "lap"} onOpenChange={(open) => { if (!open) dong(); }}><DialogContent className="cb-dialog" showCloseButton={false}>
      <div className="cb-row"><DialogTitle>{sua === "cap-nhat" ? "Sửa combo" : "Ẩn combo"}</DialogTitle><button aria-label="Đóng hộp thoại" onClick={dong}>×</button></div>
      <DialogDescription>{c?.name}</DialogDescription>
      {sua === "cap-nhat" && c && <div key={c.menu_combo_id} className="cb-edit-sections">
        <section aria-label="Tên, giá và món"><h3>Tên, giá và món</h3>
          {mon && <FormCapNhatCombo c={c} mon={mon} bao={bao} dong={dong} />}
        </section>
        <section aria-label="Ảnh combo"><h3>Ảnh combo</h3><FormAnhCombo c={c} bao={bao} dong={dong} /></section>
        <section aria-label="Phụ thu theo món"><h3>Phụ thu theo món</h3>
          {topping.data ? <FormDatPhuThu c={c} nhom={topping.data.option_groups} dong={dong} bao={bao} />
            : <p role="status">{topping.isError ? "Chưa đọc được lựa chọn phụ thu. Hãy đóng hộp thoại và đọc lại." : "Đang đọc lựa chọn phụ thu…"}</p>}
        </section>
      </div>}
      {sua === "an" && c && <FormAnCombo key={c.menu_combo_id} c={c} dong={dong} bao={bao} />}
    </DialogContent></Dialog>
  </div>;
}
