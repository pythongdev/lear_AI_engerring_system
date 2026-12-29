"use client";
// TQ-09: đọc tổng kết kỳ; kỳ và mọi con số do backend trả (cửa ghi duy nhất ở cuối file, TQ-11). Giữ mặc định đọc lại khi
// mở màn, đổi khoá, quay lại cửa sổ và mạng về; hợp đồng không có chu kỳ kéo.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

export type TongKetKyData = components["schemas"]["OwnerPeriodSummary"];
export type SummaryPeriodCode = components["schemas"]["SummaryPeriodCode"];

/** `bat`: cửa chỉ tính tới hôm nay, nên trang Tổng kết tắt nó khi xem kỳ cũ hay năm. */
export function useTongKetKy(period: SummaryPeriodCode, bat = true) {
  const api = useApi();
  return useQuery<TongKetKyData, ApiFailure>({
    queryKey: ["owner-period-summary", period], enabled: bat,
    queryFn: async () => {
      const r = await call(api.GET("/owner-period-summary", { params: { query: { period } } }));
      // Ném failure để Query giữ bản đọc thành công trước đó của cùng kỳ.
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

export function loiTongKetKy(failure: ApiFailure): string {
  if (failure.kind === "no_response") return "Không nhận được phản hồi từ máy chủ.";
  if (failure.kind === "unexpected") return "Phản hồi không đúng hợp đồng.";
  switch (failure.code) {
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán được đọc tổng kết kỳ.";
    default: return "Mã: " + failure.code;
  }
}

// TQ-11: chủ quán đặt số ngày muốn đủ của một nguyên liệu (cửa nguyenlieu/dat_so_ngay, ADR-149 điểm 7). target_days null ⇒
// về mặc định. Ghi xong chỉ làm mất hiệu lực rồi đọc lại (ADR-102 điểm 2): tổng kết mọi kỳ và các màn đọc sổ nguyên liệu.
export type DatSoNgay = components["schemas"]["SetSupplyItemTargetDays"];
const khongConNguyenLieu = (f: ApiFailure) => f.kind === "rejected" && f.code === "supply_item_not_found";

export function useDatSoNgay(supply_item_id: number) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({ retry: false,
    mutationFn: (body: DatSoNgay) => call(api.PUT("/supply-items/{supply_item_id}/target-days", { params: { path: { supply_item_id } }, body })),
    onSuccess: async (r) => {
      if (r.ok || khongConNguyenLieu(r.failure)) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: ["owner-period-summary"] }),
          qc.invalidateQueries({ queryKey: ["supply-items"] }),
          qc.invalidateQueries({ queryKey: ["supply-stock"] }),
        ]);
      }
    },
  });
}

export function loiDatSoNgay(failure: ApiFailure): string {
  if (failure.kind === "no_response") return "Chưa rõ kết quả lưu vì không nhận được phản hồi. Hãy đọc lại tổng kết để kiểm tra, không gửi lại.";
  if (failure.kind === "unexpected") return "Phản hồi không đúng hợp đồng. Chưa xác nhận được kết quả lưu.";
  switch (failure.code) {
    case "invalid_request": return failure.field === "reason" ? "Nhập lý do." : "Nhập số nguyên từ 1 trở lên.";
    case "supply_item_not_found": return "Không tìm thấy nguyên liệu này. Đã yêu cầu đọc lại tổng kết.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán được đặt số ngày muốn đủ.";
    default: return "Không lưu được. Mã: " + failure.code;
  }
}
