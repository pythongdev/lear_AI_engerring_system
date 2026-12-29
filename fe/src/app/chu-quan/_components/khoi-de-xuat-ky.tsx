"use client";
// TQ-12, dời sang khối *Nhìn chung* của Tổng kết ở TKY-16: đề xuất R1–R6 của tuần hay tháng đang chạy. Backend trả rule_code + params (ADR-149 điểm 9 và
// Sửa đổi 2026-12-03) và chỉ tính tới hôm nay, nên kỳ cũ và năm không có phần này. Câu chữ ghép ở đây, không mang người; mỗi câu có lối tới căn cứ.

import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";

import { PhanGap } from "./an-hien";
import { ngayGon, type DauKy } from "./du-lieu-tong-ket-dai";
import { loiTongKetKy, useTongKetKy, type TongKetKyData } from "./du-lieu-tong-ket-ky";
import { dinhDangTien, duongSoNgay, KHOI_NGUYEN_LIEU, ngayBanKy, tenKenh } from "./khoi-doanh-thu-ky";
import { NhanKhoi } from "./khoi-ngay";
import { chuPhanTram } from "./phan-tram-doi";

type DeXuat = TongKetKyData["proposals"][number];
type MaLuat = DeXuat["rule_code"];

function dsNgay(ngay: string[]) { return ngay.map(ngayBanKy).join(", "); }

/** Nơi có con số căn cứ của từng luật. R3 nói số còn của lúc này nên ở Quản lý hôm nay; các luật khác ở ngay trang Tổng kết. */
export const CAN_CU: Record<MaLuat, { toi: string; chu: string }> = {
  R1: { toi: "#nhin-nhip", chu: "Xem từng ngày" }, R2: { toi: "#nhin-kenh", chu: "Xem bán qua đâu" },
  R3: { toi: `/chu-quan/hom-nay#${KHOI_NGUYEN_LIEU}`, chu: "Mở Nguyên liệu hôm nay" }, R4: { toi: "#nk-ngay", chu: "Xem số người từng ngày" }, R5: { toi: "#nk-ngay", chu: "Xem số người từng ngày" },
  R6: { toi: "#kt-ket", chu: "Xem két" },
};

/** Kỳ chưa có hoá đơn thì các phần này không dựng, nên không dẫn tới; câu của R6 đã có lối tới từng ngày. */
const CHI_KHI_CO_BAN: ReadonlySet<MaLuat> = new Set(["R1", "R2", "R6"]);

export function cauDeXuat(d: DeXuat, data: TongKetKyData): string {
  const p = d.params;
  switch (d.rule_code) {
    // Khối *Nhìn chung* so tiền mỗi ngày bán khi hai kỳ lệch số ngày; luật này so tổng, nên câu nói rõ là cộng cả kỳ.
    case "R1": return `Cộng cả kỳ, tiền bán ${chuPhanTram(data.current.revenue.total_vnd, data.previous.revenue.total_vnd)} so với kỳ trước (${dinhDangTien(data.previous.revenue.total_vnd)}).`;
    case "R2": return `Doanh thu giảm từ 20% trở lên ở: ${p.group_codes.map((m) => tenKenh[m as keyof typeof tenKenh] ?? m).join(", ")}.`;
    case "R3": {
      const ten = new Map(data.supply.map((t) => [t.supply_item_id, t.name]));
      return `Còn dùng ít hơn số ngày muốn đủ: ${p.supply_item_ids.map((id) => ten.get(id) ?? `nguyên liệu số ${id}`).join(", ")}.`;
    }
    case "R4": return `${p.dates.length} ngày số người quầy khai ít hơn số tối thiểu: ${dsNgay(p.dates)}.`;
    case "R5": return `${p.dates.length} ngày chưa nhập số tối thiểu: ${dsNgay(p.dates)}.`;
    case "R6": return `${p.dates.length} ngày trước hôm nay chưa đối soát: ${dsNgay(p.dates)}.`;
  }
}

/** Dòng tóm tắt khi gập: đếm thứ, kênh, ngày; tên và ngày cụ thể ở trong phần. */
export function tomDeXuat(ds: DeXuat[], data: TongKetKyData): string {
  if (ds.length === 0) return "Không có đề xuất nào trong kỳ này";
  const [d] = ds, p = d.params;
  const dau = d.rule_code === "R2" ? `Doanh thu giảm từ 20% trở lên ở ${p.group_codes.length} kênh`
    : d.rule_code === "R3" ? `${p.supply_item_ids.length} thứ còn dùng ít hơn số ngày muốn đủ`
      : cauDeXuat(d, data).split(": ")[0].replace(/\.$/, "");
  return ds.length === 1 ? dau : `${dau}, và ${ds.length - 1} đề xuất khác`;
}

const lopLoi = "inline-flex min-h-11 w-fit items-center gap-1 text-sm font-semibold underline underline-offset-4";
/** Câu có ngày thì mỗi ngày là một lối tới sổ của đúng ngày ấy. */
function Cau({ d, data }: { d: DeXuat; data: TongKetKyData }) {
  const cau = cauDeXuat(d, data), { dates } = d.params;
  if (dates.length === 0) return <p>{cau}</p>;
  return <p>{cau.split(": ")[0]}: {dates.map((x, i) => <span key={x}>{i > 0 && ", "}<Link href={duongSoNgay(x)} className="inline-flex min-h-11 min-w-11 items-center justify-center underline underline-offset-4">{ngayGon(x)}</Link></span>)}.</p>;
}

export const kyDangChay = (k: DauKy) => k.code !== "year" && k.to === k.today;

export function DeXuatKy({ ky }: { ky: DauKy }) {
  const chay = kyDangChay(ky), q = useTongKetKy(ky.code === "month" ? "month" : "week", chay), x = q.data, ds = x?.proposals;
  if (!chay) return null;
  return <PhanGap id="nhin-dx" ma="DeXuatKy" ten="Đề xuất" nhan={!!ds?.length && <NhanKhoi kieu="info">{ds.length} đề xuất</NhanKhoi>}
    tom={x ? tomDeXuat(x.proposals, x) : q.isError ? "Chưa đọc được đề xuất" : "Đang đọc đề xuất…"}><div className="space-y-2 px-3 pb-3 tabular-nums">
    <KhoiTrangThaiDoc dangTaiLanDau={q.isPending} chuTai="Đang đọc đề xuất…" loi={q.isError ? `${x ? "Không đọc được bản mới. Đang hiện bản đọc trước." : "Chưa đọc được đề xuất."} ${loiTongKetKy(q.error)}` : undefined}
      docLai={() => void q.refetch()} chuDocLai="Đọc lại" dangDocLai={q.isFetching} />
    {ds?.length === 0 && <p>Không có đề xuất nào trong kỳ này.</p>}
    {!!ds?.length && <ul aria-label="Đề xuất trong kỳ" className="divide-y">{ds.map((d) => { const { toi, chu } = CAN_CU[d.rule_code], coCho = ky.sale_days > 0 || !CHI_KHI_CO_BAN.has(d.rule_code), trong = <>{chu}<ChevronRight aria-hidden="true" className="size-4" /></>;
      return <li key={d.rule_code} className="pt-2 [overflow-wrap:anywhere]"><Cau d={d} data={x!} />
        {!coCho ? null : toi.startsWith("#") ? <a href={toi} className={lopLoi}>{trong}</a> : <Link href={toi} className={lopLoi}>{trong}</Link>}</li>; })}</ul>}
    <p className="text-sm text-muted-foreground">Gợi ý, chủ quán quyết.</p>
  </div></PhanGap>;
}
