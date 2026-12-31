import { existsSync, readFileSync } from "node:fs";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { KhungTaiTrang, KhungXuongDoc } from "./khung-tai";

vi.mock("next/navigation", () => ({ usePathname: () => "/dat-mon" }));
afterEach(cleanup);

describe("T-603 khung xương lần tải đầu", () => {
  it("trang khách báo đang tải và giữ thanh tab đáy", () => {
    const { container } = render(<KhungTaiTrang kieu="menu" chu="Đang tải thực đơn…" />);
    expect(screen.getByRole("status").textContent).toBe("Đang tải thực đơn…");
    expect(screen.getByRole("link", { name: "Đặt món" })).toBeTruthy();
    expect(container.querySelector('[aria-hidden="true"] .animate-pulse')).toBeTruthy();
  });

  it("trang quản lý không có thanh tab khách", () => {
    render(<KhungTaiTrang />);
    expect(screen.getByRole("status").textContent).toBe("Đang tải trang…");
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("khối dữ liệu hiện lời tải và đúng số dòng xương", () => {
    const { container } = render(<KhungXuongDoc chu="Đang đọc topping…" dong={2} />);
    expect(screen.getByText("Đang đọc topping…").getAttribute("role")).toBe("status");
    expect(container.querySelector('[aria-hidden="true"]')!.children).toHaveLength(2);
  });

  it("mọi nhóm trang có loading.tsx, và nút N của Next đã tắt", () => {
    for (const nhom of ["", "ban/[ma]/", "ban/[ma]/theo-doi/", "dat-mon/", "thuc-don/", "gioi-thieu/", "khach/", "dang-nhap/", "dang-ky/", "chu-quan/", "quay/", "tram/"])
      expect(existsSync(`src/app/${nhom}loading.tsx`), nhom || "gốc").toBe(true);
    expect(readFileSync("next.config.ts", "utf8")).toContain("devIndicators: false");
  });
});
