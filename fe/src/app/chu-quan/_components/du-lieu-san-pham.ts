"use client";
// Đọc món theo danh mục, thêm món và đổi tên món (P4A-04). Ghi xong chỉ làm mất hiệu lực rồi đọc lại — không ghi tay
// cache, không gửi lại ngầm (ADR-102 điểm 2). Giá hiển thị lấy từ GET /menu, do backend tính (ADR-086).

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { call, type ApiFailure, type ApiResult } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

export type DanhSachMon = components["schemas"]["MenuCategoryList"];
export type Mon = components["schemas"]["MenuCategoryItem"];
export type ThemMon = components["schemas"]["MenuItemCreate"];
export type DoiTenMon = components["schemas"]["MenuItemRename"];
export type ChuyenDanhMuc = components["schemas"]["AssignMenuItemCategory"];
export type BanLai = components["schemas"]["MenuStartOrResume"];
export type NgungBan = components["schemas"]["MenuDiscontinuationRequest"];
/** Một món ở đúng một trạng thái. *Chưa bán* là ngừng bán từ đầu, chưa có lúc bán lần nào (ADR-190 điểm 8). */
export type TrangThaiMon = "ban" | "chua-ban" | "ngung";
export const TEN_TRANG_THAI: Record<TrangThaiMon, string> = { ban: "Đang bán", "chua-ban": "Chưa bán", ngung: "Ngừng bán" };
export const trangThaiMon = (m: Pick<Mon, "discontinued" | "first_sold_at">): TrangThaiMon => !m.discontinued ? "ban" : m.first_sold_at === null ? "chua-ban" : "ngung";
const khoa = ["menu-categories"] as const;

/** `moiTrong` (ms): khối phụ mở sau dùng lại bản vừa đọc, quá hạn ấy mới đọc lại lúc mở. */
export function useSanPham(moiTrong = 0) {
  const api = useApi();
  return useQuery({ queryKey: khoa, staleTime: moiTrong, queryFn: async (): Promise<DanhSachMon> => {
    const r = await call(api.GET("/menu-categories"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}

function useDocLaiSauGhi() {
  const qc = useQueryClient();
  return async (r: ApiResult<unknown>) => {
    if (r.ok || (r.failure.kind === "rejected" &&
      (r.failure.code.endsWith("_not_found") || ["menu_category_hidden", "menu_item_discontinued", "menu_item_not_discontinued",
        "menu_item_component_conflict", "menu_item_needs_component", "menu_item_needs_option_group", "menu_component_needs_station"].includes(r.failure.code)))) {
      await Promise.all([
        qc.invalidateQueries({ queryKey: khoa }),
        qc.invalidateQueries({ queryKey: ["menu"] }),
        qc.invalidateQueries({ queryKey: ["price-quotes"] }),
        // Nhóm lựa chọn mang danh sách món dùng nó; thêm món là danh sách ấy đổi.
        qc.invalidateQueries({ queryKey: ["option-groups"] }),
        // Combo mang nhãn món ngừng bán; mức gợi ý theo suất và nhóm của món.
        qc.invalidateQueries({ queryKey: ["menu-combos"] }),
        qc.invalidateQueries({ queryKey: ["menu-combo-surcharge-suggestions"] }),
      ]);
    }
  };
}

export function useThemMon() {
  const api = useApi();
  const onSuccess = useDocLaiSauGhi();
  return useMutation({ mutationFn: (body: ThemMon) => call(api.POST("/menu-items", { body })), retry: false, onSuccess });
}

export function useDoiTenMon(menu_item_id: number) {
  const api = useApi();
  const onSuccess = useDocLaiSauGhi();
  return useMutation({ mutationFn: (body: DoiTenMon) => call(api.PUT("/menu-items/{menu_item_id}", {
    params: { path: { menu_item_id } }, body,
  })), retry: false, onSuccess });
}

export function useCapNhatAnhMon(menu_item_id: number) {
  const api = useApi();
  const onSuccess = useDocLaiSauGhi();
  return useMutation({ mutationFn: ({ file, reason }: { file: File; reason: string }) => {
    const form = new FormData();
    form.set("file", file);
    form.set("reason", reason);
    return call(api.PUT("/menu-items/{menu_item_id}/image", {
      params: { path: { menu_item_id } }, body: { file: file.name, reason }, bodySerializer: () => form,
    }));
  }, retry: false, onSuccess });
}

export function useChuyenDanhMuc(menu_item_id: number) {
  const api = useApi();
  const onSuccess = useDocLaiSauGhi();
  return useMutation({ mutationFn: (body: ChuyenDanhMuc) => call(api.PUT("/menu-items/{menu_item_id}/category", {
    params: { path: { menu_item_id } }, body,
  })), retry: false, onSuccess });
}

export function useNgungBan(menu_item_id: number) {
  const api = useApi();
  const onSuccess = useDocLaiSauGhi();
  return useMutation({ mutationFn: (body: NgungBan) => call(api.POST("/menu-items/{menu_item_id}/discontinuation", {
    params: { path: { menu_item_id } }, body,
  })), retry: false, onSuccess });
}
export function useBanLai(menu_item_id: number) {
  const api = useApi();
  const onSuccess = useDocLaiSauGhi();
  return useMutation({ mutationFn: (body: BanLai) => call(api.POST("/menu-items/{menu_item_id}/resumption", {
    params: { path: { menu_item_id } }, body,
  })), retry: false, onSuccess });
}

export function loiSanPham(failure: ApiFailure) {
  if (failure.kind !== "rejected") return "Chưa xác nhận được kết quả. Hãy đọc lại danh sách để kiểm tra.";
  switch (failure.code) {
    case "menu_item_component_conflict": return "Thành phần đã có trong món.";
    case "menu_item_needs_component": return "Món phải còn ít nhất một thành phần. Không bán món này nữa thì dùng Ngừng bán.";
    case "menu_item_needs_option_group": return "Chưa gỡ được. Món có phần nhận nhân thì phải giữ nhóm để khách chọn nhân. Nhóm chỉ hiện sau một nhóm khác thì phải gỡ cùng nhóm ấy.";
    case "menu_component_needs_station": return "Phải còn ít nhất một trạm, không thì bếp không thấy việc.";
    case "menu_item_already_in_category": return "Món đã ở danh mục này.";
    case "menu_item_not_discontinued": return "Món đang bán rồi. Đang đọc lại danh sách.";
    case "menu_item_discontinued": return "Món đã ngừng bán rồi. Đang đọc lại danh sách.";
    case "menu_component_in_open_order": return "Còn bàn hay đơn chưa xong đang có phần này. Đợi xong rồi gắn trạm.";
    case "menu_component_not_found": return "Thành phần không còn. Đang đọc lại danh sách.";
    case "menu_item_name_conflict": return "Tên món bị trùng. Hãy chọn tên khác.";
    case "menu_component_name_conflict": return "Tên thành phần bị trùng với thành phần đã có. Hãy đặt tên khác.";
    case "menu_item_not_found": return "Món không còn trong danh sách. Hãy đọc lại danh sách.";
    case "menu_category_hidden":
    case "menu_category_not_found": return "Danh mục không còn dùng được. Hãy chọn lại danh mục.";
    case "invalid_request": return "Dữ liệu chưa hợp lệ. Hãy kiểm tra lại.";
    case "file_too_large": return "Ảnh vượt quá 5 MiB. Hãy chọn ảnh nhỏ hơn.";
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "owner_only": return "Chỉ chủ quán được sửa món.";
    default: return "Không lưu được món. Mã: " + failure.code;
  }
}

export function oBiTuChoi(failure: ApiFailure) {
  if (failure.kind !== "rejected") return undefined;
  return failure.code === "menu_item_name_conflict" ? "name" : failure.field?.replace(/\[(\d+)\]/g, ".$1");
}

export function useThemThanhPhan(menu_item_id: number) {
  const api = useApi();
  const onSuccess = useDocLaiSauGhi();
  return useMutation({ mutationFn: (body: components["schemas"]["ItemComponentAdd"]) => call(api.POST("/menu-items/{menu_item_id}/components", {
    params: { path: { menu_item_id } }, body,
  })), retry: false, onSuccess });
}

export type DoiGiaThanhPhan = components["schemas"]["ComponentPriceChange"];
export function useDoiGiaThanhPhan(menu_component_id: number) {
  const api = useApi();
  const onSuccess = useDocLaiSauGhi();
  return useMutation({ mutationFn: (body: DoiGiaThanhPhan) => call(api.PUT("/menu-components/{menu_component_id}/base-price", {
    params: { path: { menu_component_id } }, body,
  })), retry: false, onSuccess });
}
/** Ba lần lưu của ngăn món (SMN-17): đổi, gắn, gỡ đi chung một lệnh, hỏng thì chưa gì được lưu. */
export function useLuuThanhPhan(menu_item_id: number) {
  const api = useApi();
  const onSuccess = useDocLaiSauGhi();
  return useMutation({ mutationFn: (body: components["schemas"]["ItemComponentSet"]) =>
    call(api.PUT("/menu-items/{menu_item_id}/components", { params: { path: { menu_item_id } }, body })), retry: false, onSuccess });
}
export function useLuuNhom(menu_item_id: number) {
  const api = useApi();
  const onSuccess = useDocLaiSauGhi();
  return useMutation({ mutationFn: (body: components["schemas"]["MenuItemOptionGroupSet"]) =>
    call(api.PUT("/menu-items/{menu_item_id}/option-groups", { params: { path: { menu_item_id } }, body })), retry: false, onSuccess });
}
export function useLuuTram() {
  const api = useApi();
  const onSuccess = useDocLaiSauGhi();
  return useMutation({ mutationFn: ({ menu_component_id, ...body }: components["schemas"]["MenuComponentStationSet"] & { menu_component_id: number }) =>
    call(api.PUT("/menu-components/{menu_component_id}/stations", { params: { path: { menu_component_id } }, body })), retry: false, onSuccess });
}
/** Backend nói quán có đang trong giờ bán không; chưa đọc được thì coi như đang bán, thà nhắc thừa. */
/** Cửa sửa combo khoá trong giờ bán. Quán tạm dừng nhận đơn hay đọc hỏng thì không biết giờ nào: `null`, chỉ nhắc chứ không khoá. */
export function useKhoaGioBan() {
  const api = useApi();
  const q = useQuery({ queryKey: ["order-intake", "status"], retry: false, refetchInterval: 30_000, queryFn: async () => {
    const r = await call(api.GET("/order-intake/status"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
  if (q.isError || !q.data || q.data.reason === "order_intake_paused") return null;
  return q.data.reason !== "outside_selling_hours";
}
export function useDangGioBan() {
  const api = useApi();
  const q = useQuery({ queryKey: ["order-intake", "status"], retry: false, queryFn: async () => {
    const r = await call(api.GET("/order-intake/status"));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
  return !q.isPending && q.data?.reason !== "outside_selling_hours";
}
