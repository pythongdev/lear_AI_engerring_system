import { afterEach, describe, expect, it, vi } from "vitest";

import { taiKhoanVaoThang } from "./vao-thang";

afterEach(() => vi.unstubAllEnvs());

describe("tài khoản vào thẳng chỉ dành cho dev", () => {
  it("production + cờ 1 vẫn tắt, không đọc được bảng tài khoản", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_DEV_VAO_THANG", "1");
    expect(taiKhoanVaoThang()).toBeNull();
  });

  it("dev + cờ 1 bật đúng ba tài khoản và chỉ quầy mở trực quầy", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_DEV_VAO_THANG", "1");
    expect(taiKhoanVaoThang()).toEqual({
      "/chu-quan": { identifier: "chu@quan.test", password: "chuquan123", tai_quay: false },
      "/quay": { identifier: "quay@quan.test", password: "quay1234", tai_quay: true },
      "/tram": { identifier: "trang@quan.test", password: "trang1234", tai_quay: false },
    });
  });

  it.each(["0", "true", "", "01", undefined])("dev + cờ %s tắt", (co) => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_DEV_VAO_THANG", co);
    expect(taiKhoanVaoThang()).toBeNull();
  });
});
