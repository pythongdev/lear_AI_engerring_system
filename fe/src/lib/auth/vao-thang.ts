import type { Khung } from "./khung";
import type { DangNhapVao } from "./session";

/** Tài khoản thử chỉ dành cho dev; đặt cả bảng trong nhánh để build production loại bỏ. */
export function taiKhoanVaoThang(): Record<Khung, DangNhapVao> | null {
  if (process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_DEV_VAO_THANG === "1") {
    return {
      "/chu-quan": { identifier: "chu@quan.test", password: "chuquan123", tai_quay: false },
      "/quay": { identifier: "quay@quan.test", password: "quay1234", tai_quay: true },
      "/tram": { identifier: "trang@quan.test", password: "trang1234", tai_quay: false },
    };
  }
  return null;
}
