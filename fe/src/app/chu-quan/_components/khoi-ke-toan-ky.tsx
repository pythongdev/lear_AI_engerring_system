"use client";
// TKY-24 (ADR-187 điểm 3, 5, 9): khối *Kế toán* của tuần, tháng, năm, theo hàm `kKeToan` của bản mẫu docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html.
// Chỉ gom số đã ghi. Không tính thuế, không nói quán phải mở sổ nào. Tên bốn mẫu sổ theo Điều 6 Thông tư 152/2025/TT-BTC, Công báo số 51 ngày 23/01/2026.

import { Download } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";

import { PhanGap } from "./an-hien";
import { ngayGon, thuNgay, tienGon, type MaKyDai } from "./du-lieu-tong-ket-dai";
import { dinhDangSo as so, dinhDangTien as tien, duongSoNgay } from "./khoi-doanh-thu-ky";
import { KhoiKy, useCuaKy } from "./khoi-ky";
import { DongSo, ngayDu, NhanKhoi } from "./khoi-ngay";
import { THIEU } from "./khoi-nhin-chung-ky";
import { taiTep, tepKeToan } from "./tep-ke-toan";

type K = components["schemas"];
type KeToan = K["OwnerPeriodAccounting"];
const phu = "text-sm text-muted-foreground", link = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4", than = "space-y-2 px-3 pb-3 tabular-nums";
const chuTien = (n: number) => n < 0 ? `−${tien(-n)}` : tien(n), coDau = (n: number) => n > 0 ? `+${tien(n)}` : chuTien(n);
const KY: Record<MaKyDai, string> = { week: "tuần", month: "tháng", year: "năm" };
const Nhom = ({ children }: { children: ReactNode }) => <p className="font-semibold">{children}</p>;

export const useKeToanKy = (period: MaKyDai, ngay: string | undefined) =>
  useCuaKy<KeToan>("accounting", period, ngay, (api, query) => api.GET("/owner-periods/accounting", { params: { query } }));

/** Số này chưa trừ tiền hoàn, còn *Tiền bán* của khối Nhìn chung đã trừ; kỳ có hoàn tiền thì hai số khác nhau nên tên phải khác. */
const tenBan = (x: KeToan["received"]) => x.refunds_vnd > 0 ? "Tiền bán chưa trừ hoàn" : "Tiền bán";

export function KhoiKeToanKy({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  const q = useKeToanKy(period, ngay);
  return <KhoiKy ma="kt" cn="KeToanKy" ten="Kế toán" chuKhoi="phần kế toán" q={q} ngay={ngay}
    nhan={(d) => d.till.attention_days > 0 && <NhanKhoi kieu="info">{so(d.till.attention_days)} ngày két cần xem</NhanKhoi>}
    tom={(d) => `${tenBan(d.received)} ${tienGon(d.received.sales_vnd)}, đã chi ra ${tienGon(d.spent.total_vnd)}`}>
    {(d) => <><DaChac d={d} /><Ket k={d.till} /><TraBang x={d.received} /><DaChi x={d.spent} /><ConLai x={d.open} /><DuaKeToan d={d} /></>}
  </KhoiKy>;
}

const KHOAN: Record<K["OwnerPeriodExpense"]["code"], string> = { supplies: "Nguyên liệu đã dùng", wages: "Tiền công", monthly_expenses: "Khoản trả theo tháng", other_expenses: "Khoản chi khác", holiday_bonuses: "Thưởng" };
const hoa = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Kể mọi thứ còn thiếu hay tạm tính của lãi, ngày két chưa đối soát và ngày đóng mà không đếm, vì tiền bán những ngày ấy chưa ai kiểm (ADR-187 điểm 3). */
function DaChac({ d }: { d: KeToan }) {
  const p = d.profit, tam = p?.items.filter((x) => x.status === "provisional") ?? [], thieu = p?.missing ?? [], mo = d.till.open_days, khongDem = d.till.uncounted_days, con = tam.length + thieu.length + (mo > 0 ? 1 : 0) + (khongDem > 0 ? 1 : 0);
  return <PhanGap id="kt-du" ma="LaiDaChacChua" ten="Lãi này đã chắc chưa" tom={!p ? "Chưa có số" : con > 0 ? `Còn ${so(con)} chỗ chưa chắc` : "Mọi khoản đều là số thật"}><div className={than}>
    {!p ? <p>Kỳ này chưa có số nào.</p> : con === 0 ? <p>Két đã đối soát, lượng dùng, tiền công và khoản tháng đã ghi đủ.</p> : <><ul aria-label="Chỗ chưa chắc" className="divide-y">
      {mo > 0 && <DongSo ten="Két chưa đối soát" phu="Tiền bán của ngày ấy chưa được kiểm" so={<b>{so(mo)} ngày</b>} />}
      {khongDem > 0 && <DongSo ten="Két đóng mà không đếm" phu="Không biết tiền bán của ngày ấy có đủ trong két không" so={<b>{so(khongDem)} ngày</b>} />}
      {thieu.map((x) => <DongSo key={x.code + (x.name ?? "")} ten={`${hoa(`thiếu ${THIEU[x.code]}`)}${x.name ? ` ${x.name}` : ""}`} phu="Chưa trừ vào lãi" so={<b>{so(x.days)} ngày</b>} />)}
      {tam.map((x) => <DongSo key={`tam ${x.code} ${x.expense_category_id ?? ""}`} ten={x.name ?? KHOAN[x.code]} phu="Máy đang tạm tính" so="Tạm tính" />)}</ul>
      <p className={phu}>Ghi bù xong thì lãi của những ngày ấy tự tính lại.{khongDem > 0 && " Ngày đã đóng mà không đếm thì không đếm lại được nữa."}</p></>}
  </div></PhanGap>;
}

const NgayLink = ({ ngay, so: giaTri }: { ngay: string; so?: string }) => <li className="flex items-center justify-between gap-3"><Link href={duongSoNgay(ngay)} className={link}>{thuNgay(ngay)}</Link>{giaTri && <b>{giaTri}</b>}</li>;
function Ket({ k }: { k: KeToan["till"] }) {
  const nhom = (ten: string, dem: number, ds: ReactNode[]) => dem > 0 && <><Nhom>{ten}</Nhom><ul aria-label={ten} className="divide-y">{ds}</ul>{dem > ds.length && <p className={phu}>Đây là {so(ds.length)} ngày gần nhất trong {so(dem)} ngày.</p>}</>;
  return <PhanGap id="kt-ket" ma="KetKhopHayLech" ten="Két khớp hay lệch" tom={k.days === 0 ? "Chưa có ngày bán nào xong" : k.attention_days > 0 ? [k.off_days > 0 && `${so(k.off_days)} ngày lệch`, k.open_days > 0 && `${so(k.open_days)} ngày chưa đối soát`].filter(Boolean).join(", ") : `${so(k.matched_days)} ngày khớp`}><div className={than}>
    {k.days === 0 ? <p>Hết giờ bán mới đếm két được.</p> : <><ul aria-label="Két của các ngày bán" className="divide-y"><DongSo ten="Đếm khớp" so={<b>{so(k.matched_days)} trên {so(k.days)} ngày</b>} />
      {k.off_days > 0 && <DongSo ten="Đếm lệch" phu={`Cộng lại ${coDau(k.gap_vnd)}`} so={<b>{so(k.off_days)} ngày</b>} />}
      {k.uncounted_days > 0 && <DongSo ten="Đóng mà không đếm" phu="Không biết khớp hay lệch" so={<b>{so(k.uncounted_days)} ngày</b>} />}
      {k.open_days > 0 && <DongSo ten="Chưa đối soát" so={<b>{so(k.open_days)} ngày</b>} />}</ul>
      {nhom("Ngày lệch", k.off_days, k.off.map((x) => <NgayLink key={x.sale_date} ngay={x.sale_date} so={coDau(x.gap_vnd)} />))}
      {nhom("Ngày đóng không đếm", k.uncounted_days, k.uncounted_on.map((x) => <NgayLink key={x} ngay={x} />))}
      {nhom("Ngày chưa đối soát", k.open_days, k.open_on.map((x) => <NgayLink key={x} ngay={x} />))}</>}
  </div></PhanGap>;
}

function TraBang({ x }: { x: KeToan["received"] }) {
  return <PhanGap id="kt-tra" ma="KhachTraBangGi" ten="Khách trả bằng gì" tom={x.cash_percent === null || x.transfer_percent === null ? "Chưa có số" : `Tiền mặt ${so(x.cash_percent)}%, chuyển khoản ${so(x.transfer_percent)}%`}><div className={than}>
    <ul aria-label="Khách trả bằng gì" className="divide-y"><DongSo ten="Tiền mặt" so={<b>{tien(x.cash_vnd)}</b>} /><DongSo ten="Chuyển khoản" so={<b>{tien(x.transfer_vnd)}</b>} />
      {x.debt_vnd > 0 && <DongSo ten="Khách nợ lại" so={<b>{tien(x.debt_vnd)}</b>} />}<DongSo ten={<b>{tenBan(x)}</b>} phu="Đã trừ giảm giá" so={<b>{tien(x.sales_vnd)}</b>} />
      {x.refunds_vnd > 0 && <DongSo ten="Đã hoàn lại khách" phu="Trừ khỏi tiền bán khi tính lãi" so={`−${tien(x.refunds_vnd)}`} />}</ul>
    <div className="rounded-lg border p-3"><p className="font-semibold">Sao kê ngân hàng phải có {tien(x.bank_in_vnd)} chuyển vào{x.bank_out_vnd > 0 && `, ${tien(x.bank_out_vnd)} trả lại khách`}.</p>
      <p>Gồm cả nợ cũ và tiền trả trước nhận trong kỳ. Máy không tự biết tiền đã về, nên mỗi tuần cộng sao kê một lần rồi so.</p></div>
  </div></PhanGap>;
}

const CHI: Record<Exclude<K["OwnerPeriodAccountingSpentItem"]["code"], "category">, string> = { supplier_payment: "Trả nợ mối", advance: "Tạm ứng cho người làm", bonus: "Thưởng", wages: "Tiền công" };
function DaChi({ x }: { x: KeToan["spent"] }) {
  return <PhanGap id="kt-chi" ma="TienDaChiRa" ten="Tiền đã chi ra" tom={x.items.length === 0 ? "Chưa chi khoản nào" : `Từ két ${tienGon(x.till_vnd)}, tiền riêng ${tienGon(x.own_vnd)}`}><div className={than}>
    {x.items.length === 0 ? <p>Kỳ này chưa ghi khoản chi nào.</p> : <ul aria-label="Tiền đã chi ra" className="divide-y">{x.items.map((k, i) => <DongSo key={i} ten={k.code === "category" ? k.name : CHI[k.code]}
      phu={`${k.from_till ? "Từ két" : "Tiền riêng của bạn"}${k.code === "wages" ? ", đã trừ tạm ứng" : k.code === "advance" ? ", trừ vào tiền công sau" : ""}`} so={tien(k.amount_vnd)} />)}
      <DongSo ten={<b>Cộng</b>} so={<b>{tien(x.total_vnd)}</b>} /></ul>}
    <p className={phu}>Đây là tiền đã trả trong kỳ, nên khác phần <i>Tiền đi đâu</i>: hàng mua dư và hoá đơn tháng trước cũng ở đây, còn hàng mua nợ và công của bạn thì không. Máy chưa ghi lúc trả công nên coi như công của kỳ đã trả đủ.</p>
  </div></PhanGap>;
}

function ConLai({ x }: { x: KeToan["open"] }) {
  const no = x.customer_debt_vnd > 0;
  return <PhanGap id="kt-no" ma="PhaiThuPhaiTra" ten="Còn phải thu, phải trả" tom={[no ? `Khách còn nợ ${tienGon(x.customer_debt_vnd)}` : "Không khách nào còn nợ", x.supplier_debt_vnd > 0 && `quán nợ mối ${tienGon(x.supplier_debt_vnd)}`].filter(Boolean).join(", ")}><div className={than}>
    <ul aria-label="Còn phải thu, phải trả" className="divide-y"><DongSo ten="Khách còn nợ" phu={no && x.oldest_debt_date ? `${so(x.customer_debts)} hoá đơn, cũ nhất ${ngayDu(x.oldest_debt_date)}` : undefined} so={<b>{tien(x.customer_debt_vnd)}</b>} />
      <DongSo ten="Khách đã trả trước" phu={x.prepaid_orders > 0 ? `${so(x.prepaid_orders)} đơn quán còn phải giao` : undefined} so={<b>{tien(x.prepaid_vnd)}</b>} />
      <DongSo ten="Quán còn nợ mối" so={<b>{chuTien(x.supplier_debt_vnd)}</b>} />
      <DongSo ten="Đã tạm ứng trong kỳ" phu="Trừ vào tiền công sau" so={<b>{tien(x.advances_vnd)}</b>} /></ul>
    <p className={phu}>Tính tới hết ngày {ngayDu(x.as_of)}. Tên từng mối ở <Link href="/chu-quan/khoan-chi" className={link}>Khoản chi</Link></p>
  </div></PhanGap>;
}

const SO: [string, string][] = [["Sổ doanh thu bán hàng hóa, dịch vụ, mẫu S2b-HKD", "Có tiền bán từng ngày. Chưa có số hoá đơn"], ["Sổ chi tiết doanh thu, chi phí, mẫu S2c-HKD", "Có từng khoản chi, số chứng từ nếu bạn đã ghi. Chưa có khấu hao"],
  ["Sổ chi tiết vật liệu, dụng cụ, sản phẩm, hàng hóa, mẫu S2d-HKD", "Có lượng nhập và lượng dùng. Chưa có bảng kê mua hàng"], ["Sổ chi tiết tiền, mẫu S2e-HKD", "Có tiền mặt đã đếm. Chưa có số dư ngân hàng"]];
function DuaKeToan({ d }: { d: KeToan }) {
  const [bao, datBao] = useState(""), y = d.year, cuoi = y.quarters.at(-1);
  const luc = (q: K["OwnerPeriodAccountingQuarter"]) => [q.late_start && `Máy chỉ có số từ ${ngayGon(q.from)}`, q.running && `${q.late_start ? "tính" : "Tính"} tới ${ngayGon(q.to)}, chưa hết quý`].filter(Boolean).join(", ");
  const tai = () => { try { taiTep(tepKeToan(d)); datBao("Đã tải tệp. Mở bằng Excel hoặc Google Trang tính."); } catch { datBao("Chưa tải được tệp. Thử lại, hoặc mở trang bằng trình duyệt khác."); } };
  return <PhanGap id="kt-thue" ma="SoDuaKeToan" ten="Số đưa cho kế toán" tom={cuoi ? `Tiền bán quý ${so(cuoi.quarter)}: ${tienGon(cuoi.revenue_vnd)}${cuoi.running || cuoi.late_start ? ", chưa đủ quý" : ""}` : "Chưa có số"}><div className={than}>
    {cuoi ? <ul aria-label="Tiền bán theo quý" className="divide-y">{y.quarters.map((q) => <li key={q.quarter} className="py-2"><div className="flex items-center justify-between gap-3"><span><b>Quý {so(q.quarter)}</b>{luc(q) && <span className={`block ${phu}`}>{luc(q)}</span>}</span><b className="shrink-0">{tien(q.revenue_vnd)}</b></div>
      <ul aria-label={`Từng tháng của quý ${so(q.quarter)}`} className={phu}>{q.months.map((m) => <li key={m.month} className="flex justify-between gap-3"><span>Tháng {Number(m.month.slice(5))}</span><span>{tien(m.revenue_vnd)}</span></li>)}</ul></li>)}
      {y.quarters.length > 1 && <DongSo ten={<b>Từ đầu năm {y.year}</b>} so={<b>{tien(y.revenue_vnd)}</b>} />}</ul> : <p>Máy chưa có số nào của năm này.</p>}
    <p className={phu}>Tiền bán đã trừ giảm giá và tiền hoàn khách.</p>
    <Button type="button" variant="outline" className="min-h-11 whitespace-normal" onClick={tai}><Download aria-hidden="true" />Tải số từng ngày của {KY[d.period.code]} này</Button>
    <p role="status" className={bao ? "" : "sr-only"}>{bao}</p>
    <Nhom>Máy có sẵn gì cho từng mẫu sổ</Nhom><ul aria-label="Mẫu sổ kế toán" className="divide-y">{SO.map(([ten, co]) => <DongSo key={ten} ten={ten} phu={co} />)}</ul>
    <p className={phu}>Tên sổ theo Thông tư 152/2025/TT-BTC. Quán cần sổ nào, nộp thuế bao nhiêu và khi nào thì hỏi kế toán; trang này không tính thuế.</p>
  </div></PhanGap>;
}
