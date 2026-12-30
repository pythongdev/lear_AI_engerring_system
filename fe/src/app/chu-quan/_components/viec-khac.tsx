"use client";

import { Button } from "@/components/ui/button";
import { NganDay } from "@/components/shared/ngan-day";
import type { Muc } from "./buoc-ban";
import { luotConThieu, type Luot } from "./dem-ra";

export type MucViec = { chu: string; phu: string; lam: () => void };
/** VDB-08 A2: việc ít gặp của một bàn, chỉ kê việc đã có cửa ghi. `bepLaChinh`: nút chính của thẻ đang là báo bếp xong hay bắt đầu phục vụ. */
export function viecKhac(m: Muc, bepLaChinh: boolean, lam: { chonSo: () => void; baoBep: () => void; gap: (r: Luot) => void; tinhTien: () => void; /** Bàn bỏ quên mà khách vẫn ngồi: mở lại ngăn Xử lý phiên cũ (VDB-10). */ phienCu?: () => void; /** Gọi hộ khách nói miệng (VDB-11); vắng khi nút chính đã là Gọi hộ. */ goiHo?: () => void; /** Bỏ hoặc bớt món, đổi dấu mang về (VDB-12); vắng khi bàn không còn món hợp lệ. */ botMon?: () => void; mangVe?: () => void }): MucViec[] {
  const p = m.phien;
  const cu = lam.phienCu ? [{ chu: "Xử lý phiên cũ", phu: "Khách đã về từ hôm trước", lam: lam.phienCu }] : [];
  const ho = lam.goiHo ? [{ chu: "Gọi hộ thêm món", phu: m.tt === "thu" ? "Bàn quay lại ra món, tính tiền sau" : "Khách gọi miệng; xuống bếp luôn, cùng hoá đơn", lam: lam.goiHo }] : [];
  const sua = [...(lam.botMon ? [{ chu: "Bỏ hoặc bớt món", phu: "Chọn đúng suất cần bỏ, có ghi lý do", lam: lam.botMon }] : []),
    ...(lam.mangVe ? [{ chu: "Gói mang về", phu: "Ghi rõ món nào gói, vẫn cùng hoá đơn", lam: lam.mangVe }] : [])];
  if (!p || (m.tt !== "sap" && m.tt !== "ra")) return [...cu, ...ho, ...sua];
  return [...cu,
    { chu: "Chọn số đem ra", phu: "Chỉ bưng một phần, cho cả bàn hay một lượt", lam: lam.chonSo },
    ...(bepLaChinh ? [] : [{ chu: "Báo bếp xong", phu: "Ghi phần bếp vừa làm xong của bàn này", lam: lam.baoBep }]),
    ...ho, ...sua,
    ...(m.cu ? [] : luotConThieu(p).map((r) => r.urgent_since ? { chu: `Bỏ gấp lượt ${r.round_no}`, phu: "Trả lượt này về đúng chỗ trong hàng chờ", lam: () => lam.gap(r) }
      : { chu: `Làm gấp lượt ${r.round_no}`, phu: "Đưa lượt này lên đầu hàng chờ", lam: () => lam.gap(r) })),
    ...(m.tt === "ra" ? [{ chu: "Tính tiền", phu: "Còn món chưa ra, máy sẽ hỏi lại", lam: lam.tinhTien }] : []),
  ];
}
export function NganViecKhac({ ten, viec, dong }: { ten: string; viec: MucViec[]; dong: () => void }) {
  return <NganDay open onOpenChange={(open) => { if (!open) dong(); }} className="trang-van-hanh" tieuDe={`${ten} · việc khác`} nhanChan="Đóng việc khác" chan={<Button variant="outline" className="col-span-2" onClick={dong}>Đóng</Button>}>
    <ul className="vh-viec-khac">{viec.map((v) => <li key={v.chu}><button type="button" onClick={() => { dong(); v.lam(); }}><b>{v.chu}</b><small>{v.phu}</small></button></li>)}</ul>
  </NganDay>;
}
