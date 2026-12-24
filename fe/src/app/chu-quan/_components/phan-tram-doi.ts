// TQ-10: phép phần trăm thay đổi so với kỳ trước — ADR-149 điểm 3 giao phép này cho FE. Đây là phép duy nhất trên số
// tiền ở trình duyệt; mọi số tiền khác hiện nguyên số backend trả. Kỳ trước <= 0 ⇒ không so (null).
// Làm tròn tới số nguyên gần nhất, nửa xa 0 (thiết kế Claude Code 2026-12-03, ghi ở 01-khung-fe.md §2 dòng /chu-quan/hom-nay).
// Tính bằng BigInt để không lệch ở số lớn (rà độc lập TQ-13, 2026-12-04: 360,5% từng ra 360 qua số thực).
const KHONG = BigInt(0);
const MOT = BigInt(1);
const HAI = BigInt(2);
const TRAM = BigInt(100);

export function phanTramDoi(nay: number, truoc: number): number | null {
  if (truoc <= 0) return null;
  const mau = BigInt(truoc);
  const tu = (BigInt(nay) - mau) * TRAM;
  const thuong = tu / mau; // cắt về phía 0
  const du = tu % mau;
  const duTuyetDoi = du < KHONG ? -du : du;
  const lamTron = HAI * duTuyetDoi >= mau ? thuong + (tu < KHONG ? -MOT : MOT) : thuong;
  return Number(lamTron);
}

export function chuPhanTram(nay: number, truoc: number): string {
  const p = phanTramDoi(nay, truoc);
  if (p === null) return "Kỳ trước không có doanh thu để so";
  if (p === 0) return "không đổi";
  return p > 0 ? `tăng ${p}%` : `giảm ${-p}%`;
}
