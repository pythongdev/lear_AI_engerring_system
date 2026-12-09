import { act, cleanup, render, renderHook, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "@/components/ui/button";
import { DongDanhSachDiDong, useDuoiSm } from "./dong-danh-sach-di-dong";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("T-421 DongDanhSachDiDong", () => {
  it("bày một listitem với tiêu đề, dòng phụ, con số và hàng nút do màn truyền", () => {
    render(<ul aria-label="Danh sách thử"><DongDanhSachDiDong tieuDe="Combo sáng" phu="Hiển thị" so="45.000đ"
      hanhDong={<Button aria-label="Sửa Combo sáng">Sửa</Button>} /></ul>);
    const dong = within(screen.getByRole("list", { name: "Danh sách thử" })).getByRole("listitem");
    expect(within(dong).getByText("Combo sáng")).toBeTruthy();
    expect(within(dong).getByText("Hiển thị")).toBeTruthy();
    expect(within(dong).getByText("45.000đ").closest("[data-o='so']")).toBeTruthy();
    const nhom = within(dong).getByRole("button", { name: "Sửa Combo sáng" }).closest("[data-o='hanh-dong']");
    expect(nhom?.className).toContain("[&_button]:min-h-11");
  });

  it("không truyền ô nào thì không có phần tử rỗng của ô ấy; children bày dưới", () => {
    render(<ul><DongDanhSachDiDong tieuDe="Ngày 01/12"><p>Nội dung thêm</p></DongDanhSachDiDong></ul>);
    const dong = screen.getByRole("listitem");
    expect(dong.querySelector("[data-o='phu']")).toBeNull();
    expect(dong.querySelector("[data-o='so']")).toBeNull();
    expect(dong.querySelector("[data-o='hanh-dong']")).toBeNull();
    expect(within(dong).getByText("Nội dung thêm")).toBeTruthy();
  });
});

describe("T-421 useDuoiSm", () => {
  it("không có matchMedia thì trả false (bày bảng như cũ)", () => {
    vi.stubGlobal("matchMedia", undefined);
    expect(renderHook(() => useDuoiSm()).result.current).toBe(false);
  });

  it("theo matches và đổi khi có sự kiện change", () => {
    let nghe: (() => void) | undefined; let matches = true;
    vi.stubGlobal("matchMedia", vi.fn((query: string) => ({
      get matches() { return matches; }, media: query,
      addEventListener: (_: string, fn: () => void) => { nghe = fn; }, removeEventListener: vi.fn(),
    })));
    const { result } = renderHook(() => useDuoiSm());
    expect(vi.mocked(matchMedia)).toHaveBeenCalledWith("(max-width: 639.98px)");
    expect(result.current).toBe(true);
    matches = false; act(() => nghe?.());
    expect(result.current).toBe(false);
  });

  it("matchMedia không có addEventListener (giả cũ) vẫn không vỡ", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    expect(renderHook(() => useDuoiSm()).result.current).toBe(true);
  });
});
