"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { call, type ApiFailure, type ApiResult } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

export type KieuMenu = components["schemas"];
export const tienMenu = (so: number) => new Intl.NumberFormat("vi-VN").format(so) + "đ";

// Cùng khoá với useSanPham; chỉ vô hiệu hoá, dữ liệu luôn được đọc lại từ backend.
function useGhiMenu<B, R>(gui: (body: B) => Promise<ApiResult<R>>, khoa: "menu-categories" | "menu-combos") {
  const qc = useQueryClient();
  return useMutation({ mutationFn: gui, retry: false, onSuccess: async (r) => {
    if (r.ok) {
      await Promise.all([
        qc.invalidateQueries({ queryKey: [khoa] }),
        qc.invalidateQueries({ queryKey: ["menu"] }),
        ...(khoa === "menu-combos" ? [qc.invalidateQueries({ queryKey: ["price-quotes"] })] : []),
      ]);
    } else if (r.failure.kind === "rejected") {
      const code = r.failure.code;
      if (code.endsWith("_not_found") || code.endsWith("_hidden") ||
        code === "menu_order_stale" || code === "menu_item_discontinued" || code === "menu_item_already_in_category") {
        const keys = new Set([khoa]);
        if (code.startsWith("menu_item_") || code.startsWith("menu_category_")) keys.add("menu-categories");
        await Promise.all([...keys].map((key) => qc.invalidateQueries({ queryKey: [key] })));
      }
    }
  } });
}

export function useThemDanhMuc() {
  const api = useApi();
  return useGhiMenu((body: KieuMenu["CreateMenuCategory"]) => call(api.POST("/menu-categories", { body })), "menu-categories");
}
export function useXepThuTu() {
  const api = useApi();
  return useGhiMenu((body: KieuMenu["SetMenuOrder"]) => call(api.PUT("/menu-order", { body })), "menu-categories");
}
export function useDoiTenDanhMuc(menu_category_id: number) {
  const api = useApi();
  return useGhiMenu((body: KieuMenu["UpdateMenuCategory"]) => call(api.PUT("/menu-categories/{menu_category_id}", {
    params: { path: { menu_category_id } }, body,
  })), "menu-categories");
}
export function useAnDanhMuc(menu_category_id: number) {
  const api = useApi();
  return useGhiMenu((body: KieuMenu["HideMenuCategory"]) => call(api.POST("/menu-categories/{menu_category_id}/hiding", {
    params: { path: { menu_category_id } }, body,
  })), "menu-categories");
}
export function useHienDanhMuc(menu_category_id: number) {
  const api = useApi();
  return useGhiMenu((body: KieuMenu["HideMenuCategory"]) => call(api.POST("/menu-categories/{menu_category_id}/unhiding", {
    params: { path: { menu_category_id } }, body,
  })), "menu-categories");
}
/** Danh mục đã ẩn kèm món còn nằm trong đó. Khoá con của menu-categories nên mọi lần ghi làm nó đọc lại. */
export function useDanhMucAn() {
  const api = useApi();
  return useQuery({ queryKey: ["menu-categories", "da-an"], queryFn: async () => {
    const r = await call(api.GET("/menu-categories", { params: { query: { include_hidden: true } } }));
    if (!r.ok) throw r.failure;
    return r.data.categories.filter((c) => c.hidden_at !== null);
  } });
}
export function useCombo(moiTrong = 0) {
  const api = useApi();
  return useQuery({ queryKey: ["menu-combos"], staleTime: moiTrong, queryFn: async () => {
    const r = await call(api.GET("/menu-combos", { params: { query: { include_hidden: true } } }));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
export type GoiYMuc = KieuMenu["MenuComboSurchargeSuggestions"];
/** Mức cộng của món lẻ cho một suất, backend đã nhân số phần nhận nhân (SMN-04). */
export function useGoiYMuc() {
  const api = useApi();
  return useQuery({ queryKey: ["menu-combo-surcharge-suggestions"], queryFn: async () => {
    const r = await call(api.GET("/menu-combos/surcharge-suggestions"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
/** Giá mua rời các món ở tổ hợp rẻ nhất GET /menu trả, cộng bởi POST /price-quotes. Đọc hỏng thì không có số, không chặn lưu. */
export function useGiaMuaRoi(suat: { menu_item_id: number; quantity: number }[], bat: boolean) {
  const api = useApi();
  return useQuery({ queryKey: ["price-quotes", "mua-roi", suat], enabled: bat && suat.length > 0, retry: false, queryFn: async () => {
    const menu = await call(api.GET("/menu"));
    if (!menu.ok) throw menu.failure;
    const lines = suat.map((s) => {
      const gia = menu.data.items.find((m) => m.menu_item_id === s.menu_item_id)?.prices ?? [];
      const re = [...gia].sort((a, b) => a.unit_price_vnd < b.unit_price_vnd ? -1 : 1)[0];
      if (!re) throw new Error("Món chưa có giá trên menu.");
      return { ...s, option_ids: re.option_ids };
    });
    const r = await call(api.POST("/price-quotes", { body: { lines } }));
    if (!r.ok) throw r.failure;
    return r.data.total_vnd;
  } });
}
export function useLapCombo() {
  const api = useApi();
  return useGhiMenu((body: KieuMenu["CreateMenuCombo"]) => call(api.POST("/menu-combos", { body })), "menu-combos");
}
export function useDoiGiaCombo(menu_combo_id: number) {
  const api = useApi();
  return useGhiMenu((body: KieuMenu["UpdateMenuComboPrice"]) => call(api.PUT("/menu-combos/{menu_combo_id}/price", {
    params: { path: { menu_combo_id } }, body,
  })), "menu-combos");
}
export function useCapNhatCombo(menu_combo_id: number) {
  const api = useApi();
  return useGhiMenu((body: KieuMenu["UpdateMenuCombo"]) => call(api.PUT("/menu-combos/{menu_combo_id}", {
    params: { path: { menu_combo_id } }, body,
  })), "menu-combos");
}
export function useCapNhatAnhCombo(menu_combo_id: number) {
  const api = useApi();
  return useGhiMenu(({ file, reason }: { file: File; reason: string }) => {
    const form = new FormData();
    form.set("file", file);
    form.set("reason", reason);
    return call(api.PUT("/menu-combos/{menu_combo_id}/image", {
      params: { path: { menu_combo_id } }, body: { file: file.name, reason }, bodySerializer: () => form,
    }));
  }, "menu-combos");
}
export function useDatPhuThuCombo(menu_combo_id: number) {
  const api = useApi();
  return useGhiMenu((body: KieuMenu["SetMenuComboSurcharges"]) => call(api.PUT("/menu-combos/{menu_combo_id}/surcharges", {
    params: { path: { menu_combo_id } }, body,
  })), "menu-combos");
}
export function useHienCombo(menu_combo_id: number) {
  const api = useApi();
  return useGhiMenu((body: KieuMenu["MenuStartOrResume"]) => call(api.POST("/menu-combos/{menu_combo_id}/unhiding", {
    params: { path: { menu_combo_id } }, body,
  })), "menu-combos");
}
export function useAnCombo(menu_combo_id: number) {
  const api = useApi();
  return useGhiMenu((body: KieuMenu["HideMenuCombo"]) => call(api.POST("/menu-combos/{menu_combo_id}/hiding", {
    params: { path: { menu_combo_id } }, body,
  })), "menu-combos");
}

export function loiMenu(failure: ApiFailure) {
  if (failure.kind !== "rejected") return "Chưa xác nhận được kết quả. Hãy đọc lại danh sách để kiểm tra.";
  switch (failure.code) {
    case "menu_category_name_taken": return "Tên danh mục bị trùng. Hãy chọn tên khác.";
    case "menu_combo_name_taken": return "Đang có combo khác cùng tên. Hãy đặt tên khác.";
    case "menu_combo_not_hidden": return "Combo đang hiện rồi. Đang đọc lại danh sách.";
    case "menu_category_not_hidden": return "Danh mục đang hiện rồi. Đang đọc lại danh sách.";
    case "menu_category_hidden":
    case "menu_category_not_found": return "Danh mục không còn dùng được. Hãy chọn lại danh mục.";
    case "menu_item_not_found": return "Món không còn trong danh sách. Hãy chọn lại món.";
    case "menu_item_discontinued": return "Món đã ngừng bán. Hãy chọn lại món.";
    case "menu_order_stale": return "Menu vừa có người đổi nên chưa lưu. Đây là danh sách mới, bạn xếp lại rồi lưu.";
    case "menu_item_already_in_category": return "Món đã ở danh mục này. Hãy đọc lại danh sách.";
    case "menu_combo_hidden": return "Combo đã bị ẩn. Hãy đọc lại danh sách.";
    case "menu_combo_not_found": return "Combo không còn trong danh sách. Hãy đọc lại danh sách.";
    case "menu_combo_update_in_sales_hours": return "Chỉ sửa món và giá combo ngoài giờ bán.";
    case "menu_combo_image_missing": return "Combo chưa có ảnh tải lên.";
    case "file_too_large": return "Ảnh vượt quá 5 MiB. Hãy chọn ảnh nhỏ hơn.";
    case "menu_combo_price_in_sales_hours": return "Chỉ đổi giá combo ngoài giờ bán.";
    case "menu_combo_surcharge_in_sales_hours": return "Chỉ đặt phụ thu combo ngoài giờ bán.";
    case "menu_combo_item_not_found": return "Món không còn trong combo. Hãy đọc lại danh sách.";
    case "menu_option_not_found": return "Lựa chọn không còn. Hãy đọc lại danh sách.";
    case "option_combination_invalid": return "Lựa chọn không thuộc nhóm nào của món này. Hãy đọc lại danh sách.";
    case "invalid_request": if (failure.field === "file") return "Hãy chọn ảnh JPEG, PNG hoặc WebP hợp lệ."; return "Dữ liệu chưa hợp lệ. Hãy kiểm tra lại.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán được thực hiện thao tác này.";
    default: return "Không lưu được. Mã: " + failure.code;
  }
}
export function oLoiMenu(failure: ApiFailure) {
  if (failure.kind !== "rejected") return undefined;
  return (failure.field ?? (failure.code === "menu_category_name_taken" || failure.code === "menu_combo_name_taken" ? "name" : undefined))?.replace(/\[(\d+)\]/g, ".$1");
}
