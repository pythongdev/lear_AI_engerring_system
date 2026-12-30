// SMN-03, ADR-190 điểm 4: chỗ DUY NHẤT form đổi giá được so hai số tiền, để bắt lúc gõ thừa số 0. Trả câu chữ, không trả
// số: kết quả không bao giờ là số khách phải trả. Miễn luật cong-tien ở scripts/check-fe-rules.ignore cho riêng file này.
export type SoSanhGia = { muc: string; hoiLai: string | null };

const tien = (so: number) => so.toLocaleString("vi-VN") + "đ";

/** Giá mới lệch giá đang có bao nhiêu; `hoiLai` có chữ khi từ gấp đôi trở lên hoặc từ một nửa trở xuống. Giá cũ 0đ thì không hỏi. */
export function soHaiGia(giaCu: number, giaMoi: number): SoSanhGia {
  if (giaMoi === giaCu) return { muc: "không đổi", hoiLai: null };
  const muc = giaMoi > giaCu ? `tăng ${tien(giaMoi - giaCu)}` : `giảm ${tien(giaCu - giaMoi)}`;
  if (giaCu === 0) return { muc, hoiLai: null };
  if (giaMoi >= giaCu * 2) return { muc, hoiLai: "từ gấp đôi trở lên" };
  if (giaMoi * 2 <= giaCu) return { muc, hoiLai: "từ một nửa trở xuống" };
  return { muc, hoiLai: null };
}
