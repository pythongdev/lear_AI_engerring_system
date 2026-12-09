import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { KhoiTrangThaiDoc } from "./khoi-trang-thai-doc";

afterEach(cleanup);

describe("T-418 KhoiTrangThaiDoc", () => {
  it("tải lần đầu giữ khung xương và role status", () => {
    render(<KhoiTrangThaiDoc dangTaiLanDau chuTai="Đang tải menu…" khungXuong={<div aria-hidden data-testid="khung-xuong" />}
      dangCapNhat={false} classNameTai="space-y-3" />);

    const status = screen.getByRole("status");
    expect(status.tagName).toBe("DIV");
    expect(status.textContent).toBe("Đang tải menu…");
    expect(status.classList.contains("space-y-3")).toBe(true);
    expect(within(status).getByTestId("khung-xuong")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("đang cập nhật khi còn bản cũ có status riêng", () => {
    render(<><p>Bản đọc trước</p><KhoiTrangThaiDoc dangTaiLanDau={false} chuTai="Đang tải…"
      dangCapNhat chuCapNhat="Đang cập nhật…" className="le-chu" classNameCapNhat="text-sm text-muted-foreground" /></>);

    const status = screen.getByRole("status");
    expect(status.tagName).toBe("P");
    expect(status.textContent).toBe("Đang cập nhật…");
    expect(status.classList.contains("le-chu")).toBe(true);
    expect(status.classList.contains("text-sm")).toBe(true);
    expect(screen.getByText("Bản đọc trước")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("lỗi khi còn bản cũ giữ lời của màn, Alert và nút đọc lại", () => {
    const docLai = vi.fn();
    const props = { dangTaiLanDau: false, chuTai: "Đang tải…", dangCapNhat: false,
      loi: <><p>Đang hiện bản đọc trước, lúc 10:00.</p><p>Mất kết nối.</p></>, docLai, chuDocLai: "Đọc lại" };
    const { rerender } = render(<><p>Bản đọc trước</p><KhoiTrangThaiDoc {...props} /></>);

    const alert = screen.getByRole("alert");
    expect(alert.getAttribute("data-slot")).toBe("alert");
    expect(within(alert).getByText("Đang hiện bản đọc trước, lúc 10:00.")).toBeTruthy();
    expect(screen.getByText("Bản đọc trước")).toBeTruthy();
    const nut = within(alert).getByRole("button", { name: "Đọc lại" });
    expect(nut.classList.contains("min-h-11")).toBe(true);
    fireEvent.click(nut);
    expect(docLai).toHaveBeenCalledTimes(1);
    rerender(<><p>Bản đọc trước</p><KhoiTrangThaiDoc {...props} dangDocLai /></>);
    expect((screen.getByRole("button", { name: "Đọc lại" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("lỗi chưa có bản cũ vẫn có Alert và chỉ gọi đọc lại một lần", () => {
    const docLai = vi.fn();
    const { rerender } = render(<KhoiTrangThaiDoc dangTaiLanDau={false} chuTai="Đang tải…" dangCapNhat={false}
      loi="Không đọc được tổng kết kỳ." docLai={docLai} chuDocLai="Đọc lại" />);

    const alert = screen.getByRole("alert");
    expect(alert.getAttribute("data-slot")).toBe("alert");
    expect(alert.textContent).toContain("Không đọc được tổng kết kỳ.");
    const nut = within(alert).getByRole("button", { name: "Đọc lại" });
    expect(nut.classList.contains("min-h-11")).toBe(true);
    fireEvent.click(nut);
    expect(docLai).toHaveBeenCalledTimes(1);
    rerender(<KhoiTrangThaiDoc dangTaiLanDau={false} chuTai="Đang tải…" dangCapNhat={false}
      loi="Không đọc được tổng kết kỳ." docLai={docLai} chuDocLai="Đọc lại" dangDocLai />);
    expect((screen.getByRole("button", { name: "Đọc lại" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole("status")).toBeNull();
  });
});
