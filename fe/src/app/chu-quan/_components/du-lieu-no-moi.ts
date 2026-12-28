// TKY-19: đường gọi của nợ mối (ADR-187 điểm 5, I-055; docs/product/3-be/openapi.yaml). Số còn nợ và mọi tổng do backend cộng.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { call, type ApiFailure, type ApiResult } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import { loiKhoanChi, oLoiKhoanChi } from "./du-lieu-khoan-chi";

type K = components["schemas"];
export type Moi = K["Supplier"];
export type DongNo = K["SupplierLedgerEntry"];

export function useMoi() {
  const api = useApi();
  return useQuery<K["Suppliers"], ApiFailure>({
    queryKey: ["suppliers"],
    queryFn: async () => {
      const r = await call(api.GET("/suppliers"));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

export function useSoMoi(supplier_id: number) {
  const api = useApi();
  return useQuery<K["SupplierLedger"], ApiFailure>({
    queryKey: ["supplier-ledger", supplier_id],
    queryFn: async () => {
      const r = await call(api.GET("/suppliers/{supplier_id}/ledger", { params: { path: { supplier_id } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** Một lần gửi một lời gọi, rồi đọc lại mối, sổ và khoản chi, kể cả khi bị từ chối hay chưa rõ: danh sách cho biết đã ghi hay chưa. */
function useGhiMoi<B, R>(gui: (body: B) => Promise<ApiResult<R>>) {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["expense-write"], mutationFn: gui, retry: false,
    onSettled: () => Promise.all(["suppliers", "supplier-ledger", "expenses"].map((k) => qc.invalidateQueries({ queryKey: [k] }))),
  });
}
export function useThemMoi() {
  const api = useApi();
  return useGhiMoi((body: K["CreateSupplier"]) => call(api.POST("/suppliers", { body })));
}
export function useDoiTenMoi(supplier_id: number) {
  const api = useApi();
  return useGhiMoi((body: K["UpdateSupplier"]) => call(api.PUT("/suppliers/{supplier_id}", { params: { path: { supplier_id } }, body })));
}
export function useAnMoi(supplier_id: number, moLai: boolean) {
  const api = useApi(), params = { path: { supplier_id } };
  return useGhiMoi((body: K["SupplierReason"]) => call(moLai ? api.POST("/suppliers/{supplier_id}/reopening", { params, body }) : api.POST("/suppliers/{supplier_id}/hiding", { params, body })));
}
export function useTraNo() {
  const api = useApi();
  return useGhiMoi((body: K["CreateSupplierPayment"]) => call(api.POST("/supplier-payments", { body })));
}
export function useXoaLanTra(supplier_payment_id: number) {
  const api = useApi();
  return useGhiMoi((body: K["SupplierReason"]) => call(api.DELETE("/supplier-payments/{supplier_payment_id}", { params: { path: { supplier_payment_id } }, body })));
}
export function useSuaMuaHang(expense_id: number) {
  const api = useApi();
  return useGhiMoi((body: K["UpdateExpenseSupplier"]) => call(api.PUT("/expenses/{expense_id}/supplier", { params: { path: { expense_id } }, body })));
}

export function loiNoMoi(f: ApiFailure): string {
  if (f.kind !== "rejected") return "Chưa rõ đã lưu chưa. Đã đọc lại danh sách mối và khoản chi; nếu chưa thấy thì bấm lại, máy không ghi thành hai lần.";
  switch (f.code) {
    case "supplier_name_taken": return "Đã có một mối đang dùng tên này. Hãy đặt tên khác để khỏi lẫn.";
    case "supplier_has_debt": return "Mối này còn nợ, hoặc sẽ còn nợ sau khi làm việc này. Trả hết rồi mới ẩn; mối đã ẩn thì mở lại trước.";
    case "supplier_payment_not_found": return "Lần trả này đã xoá rồi. Đã đọc lại sổ.";
    case "submission_code_conflict": return "Lần gửi trước đã ghi một lần trả khác. Đóng hộp này, xem lại sổ của mối rồi ghi lại.";
    case "sale_day_reconciled": return "Ngày này đã đối soát két nên không đổi được tiền rời két của ngày ấy.";
    case "invalid_request": if (f.field === "paid_date") return "Chọn hôm nay hoặc một ngày đã qua."; if (f.field === "document_no") return "Số chứng từ tối đa 100 ký tự.";
  }
  return loiKhoanChi(f);
}
export function oLoiNoMoi(f: ApiFailure) {
  if (f.kind !== "rejected") return undefined;
  return f.code === "supplier_name_taken" ? "name" : f.code === "supplier_debt_overpaid" ? "amount_vnd" : f.code === "supplier_not_found" ? "supplier_id" : oLoiKhoanChi(f);
}
