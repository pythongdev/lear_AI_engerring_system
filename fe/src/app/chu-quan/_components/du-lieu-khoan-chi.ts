"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { call, type ApiFailure, type ApiResult } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

export type KieuKhoanChi = components["schemas"];
export function useLoaiChi() {
  const api = useApi();
  return useQuery({ queryKey: ["expense-categories"], queryFn: async () => {
    const r = await call(api.GET("/expense-categories"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
export function useKhoanChi(from: string | undefined, to: string | undefined, loai: string | null, nguon: string | null) {
  const api = useApi();
  return useQuery<KieuKhoanChi["Expenses"], ApiFailure>({
    queryKey: ["expenses", { from, to, loai, nguon }], enabled: from !== undefined && to !== undefined,
    queryFn: async () => {
      const r = await call(api.GET("/expenses", { params: { query: {
        from: from!, to: to!, ...(loai ? { expense_category_id: Number(loai) } : {}),
        ...(nguon === "ket" || nguon === "rieng" ? { paid_from_till: nguon === "ket" } : {}),
      } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}
export function useLichSuKhoanCon(expenseItemId: number, from: string, to: string, opened: boolean) {
  return useLichSuSuaTien({ expense_item_id: expenseItemId }, from, to, opened);
}
export function useLichSuSuaTien(target: { expense_item_id: number } | { expense_category_id: number }, from: string, to: string, opened: boolean) {
  const api = useApi();
  return useQuery<KieuKhoanChi["Expenses"], ApiFailure>({
    queryKey: ["expenses", { from, to, ...target }],
    enabled: opened && !!from && !!to && from <= to,
    queryFn: async () => {
      const r = await call(api.GET("/expenses", { params: { query: { from, to, ...target } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}
function useGhi<B, R>(gui: (body: B) => Promise<ApiResult<R>>, key: string) {
  const qc = useQueryClient();
  return useMutation({ mutationKey: ["expense-write"], mutationFn: gui, retry: false, onSuccess: async (r) => {
    if (r.ok) {
      await Promise.all([qc.invalidateQueries({ queryKey: [key] }), qc.invalidateQueries({ queryKey: [key === "expenses" ? "expense-categories" : "expenses"] }), qc.invalidateQueries({ queryKey: ["supply-items"] }),
        ...["day-profit", "monthly-expenses", "suppliers", "supplier-ledger"].map((k) => qc.invalidateQueries({ queryKey: [k] }))]);
    }
    else if (r.failure.kind === "rejected") {
      if (r.failure.code === "expense_category_not_found" || r.failure.code === "expense_item_not_found") await qc.invalidateQueries({ queryKey: ["expense-categories"] });
      if (r.failure.code === "expense_not_found") await qc.invalidateQueries({ queryKey: ["expenses"] });
    }
  } });
}
export function useThemLoaiChi() {
  const api = useApi();
  return useGhi((body: KieuKhoanChi["CreateExpenseCategory"]) => call(api.POST("/expense-categories", { body })), "expense-categories");
}
export function useGhiKhoanChi() {
  const api = useApi();
  return useGhi((body: KieuKhoanChi["WriteExpense"]) => call(api.POST("/expenses", { body })), "expenses");
}
export function useSuaKhoanChi(expense_id: number) {
  const api = useApi();
  return useGhi((body: KieuKhoanChi["UpdateExpense"]) => call(api.PUT("/expenses/{expense_id}", { params: { path: { expense_id } }, body })), "expenses");
}
/** Chỉ đổi tháng hoá đơn và số ngày chia: cửa này nhận cả khi ngày chi đã đối soát, vì không đổi két (ADR-182 điểm 7). */
export function useDoiCachChia(expense_id: number) {
  const api = useApi();
  return useGhi((body: KieuKhoanChi["UpdateExpenseAllocation"]) => call(api.PUT("/expenses/{expense_id}/allocation", { params: { path: { expense_id } }, body })), "expenses");
}
export function useDatTheoThang(expense_category_id: number) {
  const api = useApi();
  return useGhi((body: KieuKhoanChi["SetBilledMonthly"]) => call(api.PUT("/expense-categories/{expense_category_id}/billed-monthly", { params: { path: { expense_category_id } }, body })), "expense-categories");
}
export function useDatCongChuQuan(expense_category_id: number) {
  const api = useApi();
  return useGhi((body: KieuKhoanChi["SetOwnerWage"]) => call(api.PUT("/expense-categories/{expense_category_id}/owner-wage", { params: { path: { expense_category_id } }, body })), "expense-categories");
}
export function useThemKhoanCon() {
  const api = useApi();
  return useGhi((body: KieuKhoanChi["CreateExpenseItem"]) => call(api.POST("/expense-items", { body })), "expense-categories");
}
function useGhiLienKet<B, R>(gui: (body: B) => Promise<ApiResult<R>>, move = false) {
  const qc = useQueryClient();
  return useMutation({ mutationKey: ["expense-write"], mutationFn: gui, retry: false, onSuccess: async (r) => {
    if (r.ok || (r.failure.kind === "rejected" && ["supply_item_already_linked", "supply_item_stopped", "expense_item_not_stopped", "expense_item_move_not_allowed", "supply_item_not_found", "expense_item_not_found", "expense_category_not_found"].includes(r.failure.code))) {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["expense-categories"] }),
        qc.invalidateQueries({ queryKey: ["supply-items"] }),
        qc.invalidateQueries({ queryKey: ["supply-stock"] }),
        ...(move ? [qc.invalidateQueries({ queryKey: ["expenses"] })] : []),
      ]);
    }
  } });
}
export function useXepNguyenLieu() {
  const api = useApi();
  return useGhiLienKet((body: KieuKhoanChi["CreateExpenseItem"]) => call(api.POST("/expense-items", { body })));
}
export function useDungLaiKhoanCon(id: number) {
  const api = useApi();
  return useGhiLienKet((body: KieuKhoanChi["ExpenseReason"]) => call(api.POST("/expense-items/{expense_item_id}/reopen", { params: { path: { expense_item_id: id } }, body })));
}
export function useChuyenMucKhoanCon(id: number) {
  const api = useApi();
  return useGhiLienKet((body: KieuKhoanChi["MoveExpenseItem"]) => call(api.PUT("/expense-items/{expense_item_id}/category", { params: { path: { expense_item_id: id } }, body })), true);
}
export function useThemKhoanConCoLuong() {
  const api = useApi();
  return useGhi((body: KieuKhoanChi["CreateSupplyExpenseItem"]) => call(api.POST("/supply-expense-items", { body })), "expense-categories");
}
export function useDoiTenLoai(id: number) {
  const api = useApi();
  return useGhi((body: KieuKhoanChi["RenameExpense"]) => call(api.PUT("/expense-categories/{expense_category_id}", { params: { path: { expense_category_id: id } }, body })), "expense-categories");
}
export function useDoiTenKhoanCon(id: number) {
  const api = useApi();
  return useGhi((body: KieuKhoanChi["RenameExpense"]) => call(api.PUT("/expense-items/{expense_item_id}", { params: { path: { expense_item_id: id } }, body })), "expense-categories");
}
export function useXoaLoai(id: number) {
  const api = useApi();
  return useGhi((body: KieuKhoanChi["ExpenseReason"]) => call(api.DELETE("/expense-categories/{expense_category_id}", { params: { path: { expense_category_id: id } }, body })), "expense-categories");
}
export function useXoaKhoanCon(id: number) {
  const api = useApi();
  return useGhi((body: KieuKhoanChi["ExpenseReason"]) => call(api.DELETE("/expense-items/{expense_item_id}", { params: { path: { expense_item_id: id } }, body })), "expense-categories");
}
export function useXoaKhoanChi(id: number) {
  const api = useApi();
  return useGhi((body: KieuKhoanChi["ExpenseReason"]) => call(api.DELETE("/expenses/{expense_id}", { params: { path: { expense_id: id } }, body })), "expenses");
}
export function loiKhoanChi(f: ApiFailure) {
  if (f.kind !== "rejected") return "Chưa xác nhận được kết quả. Hãy đọc lại để kiểm tra, không gửi lại.";
  switch (f.code) {
    case "expense_category_in_use": return "Mục còn khoản chi, kể cả ngoài khoảng ngày đang lọc. Hãy chuyển hoặc xoá khoản chi trước.";
    case "expense_item_in_use": return "Khoản con còn khoản chi, kể cả ngoài khoảng ngày đang lọc. Hãy chuyển hoặc xoá khoản chi trước.";
    case "expense_item_not_found": return "Không tìm thấy khoản con này. Đã yêu cầu đọc lại danh mục.";
    case "expense_item_not_stopped": return "Khoản con không còn ngừng dùng. Đã yêu cầu đọc lại danh mục.";
    case "expense_item_move_not_allowed": return "Chỉ chuyển được sang mục theo dõi lượng cùng nguồn tiền. Đã yêu cầu đọc lại danh mục.";
    case "supply_item_already_linked": return "Nguyên liệu đã nằm trong một mục. Đã yêu cầu đọc lại sổ.";
    case "supply_item_stopped": return "Nguyên liệu đã ngừng dùng. Đã yêu cầu đọc lại sổ.";
    case "supply_item_not_found": return "Không tìm thấy nguyên liệu này. Đã yêu cầu đọc lại sổ.";
    case "expense_item_name_taken": return "Tên khoản con bị trùng trong mục. Hãy chọn tên khác.";
    case "supply_item_name_taken": return "Tên này đã có trong sổ nguyên liệu. Hãy chọn tên khác.";
    case "supplier_not_found": return "Mối này không có hoặc đã ẩn. Đọc lại nợ mối rồi chọn lại.";
    case "supplier_debt_overpaid": return "Tổng đã trả mối này sẽ nhiều hơn tổng đã mua nợ. Xem sổ của mối, kiểm lại số tiền hoặc xoá lần trả ghi nhầm.";
    case "expense_category_name_taken": return "Tên loại chi bị trùng. Hãy chọn tên khác.";
    case "expense_category_not_found": return "Không tìm thấy loại chi này. Đã yêu cầu đọc lại loại chi.";
    case "expense_not_found": return "Không tìm thấy khoản chi này. Đã yêu cầu đọc lại khoản chi.";
    case "sale_day_reconciled": return "Ngày này đã đóng sổ két nên không thể thay đổi khoản chi.";
    case "invalid_request": return f.field === "owner_wage" ? "Chưa đánh dấu được vì mục này có khoản mua nợ mối, mà công của bạn thì không nợ ai. Chuyển khoản ấy sang mục khác trước." : "Dữ liệu chưa hợp lệ. Hãy kiểm tra lại ô này.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán được thực hiện thao tác này.";
    default: return "Không lưu được. Mã: " + f.code;
  }
}
export function oLoiKhoanChi(f: ApiFailure) {
  if (f.kind !== "rejected") return undefined;
  if (f.code === "sale_day_reconciled") return "paid_date";
  return f.field ?? (f.code === "expense_category_name_taken" || f.code === "expense_item_name_taken" || f.code === "supply_item_name_taken" ? "name" : f.code === "expense_category_not_found" ? "expense_category_id" : f.code === "supplier_not_found" ? "supplier_id" : f.code === "supplier_debt_overpaid" ? "amount_vnd" : undefined);
}
