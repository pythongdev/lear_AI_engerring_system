import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "@/components/ui/button";
import { ThanhHanhDongDay } from "./thanh-hanh-dong-day";

afterEach(cleanup);

describe("T-420 ThanhHanhDongDay", () => {
  it("giữ nhãn, thứ tự nút và lớp bày thanh dính đáy trên điện thoại", () => {
    render(<ThanhHanhDongDay nhan="Lưu hoặc huỷ" className="them-lop">
      <Button type="submit" className="min-h-11">Lưu</Button>
      <Button type="button" className="min-h-11">Huỷ</Button>
    </ThanhHanhDongDay>);

    const nhom = screen.getByRole("group", { name: "Lưu hoặc huỷ" });
    expect(within(nhom).getAllByRole("button").map((nut) => nut.textContent)).toEqual(["Lưu", "Huỷ"]);
    for (const lop of ["them-lop", "sticky", "-bottom-4", "grid", "grid-flow-col", "auto-cols-fr", "border-t", "bg-popover", "rounded-b-xl", "sm:static", "sm:flex", "sm:rounded-none"]) {
      expect(nhom.classList.contains(lop)).toBe(true);
    }
    for (const nut of within(nhom).getAllByRole("button")) {
      expect(nut.classList.contains("min-h-11")).toBe(true);
    }
  });

  it("bấm nút con chỉ gọi hàm của nút đó", () => {
    const luu = vi.fn();
    const huy = vi.fn();
    render(<ThanhHanhDongDay nhan="Lưu hoặc huỷ">
      <Button type="button" onClick={luu}>Lưu</Button>
      <Button type="button" onClick={huy}>Huỷ</Button>
    </ThanhHanhDongDay>);

    fireEvent.click(screen.getByRole("button", { name: "Huỷ" }));
    expect(huy).toHaveBeenCalledExactlyOnceWith(expect.anything());
    expect(luu).not.toHaveBeenCalled();
  });
});
