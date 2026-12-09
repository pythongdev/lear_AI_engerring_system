import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ChuyenDangXem } from "./chuyen-dang-xem";

afterEach(cleanup);

describe("YEUTHICH-05 ChuyenDangXem", () => {
  it("bày ba nút có nhãn nhóm, đúng thứ tự, đánh dấu dạng đang chọn", () => {
    render(<ChuyenDangXem nhan="Dạng hiển thị món yêu thích" dangChon="danh-sach" chon={() => {}} />);
    const nhom = screen.getByRole("group", { name: "Dạng hiển thị món yêu thích" });
    const nut = within(nhom).getAllByRole("button");
    expect(nut.map((n) => n.textContent)).toEqual(["Thẻ", "Danh sách", "Gọn"]);
    expect(nut.map((n) => n.getAttribute("aria-pressed"))).toEqual(["false", "true", "false"]);
    for (const n of nut) expect(n.classList.contains("min-h-11")).toBe(true);
  });

  it("bấm một dạng chỉ báo mã dạng ấy cho màn", () => {
    const chon = vi.fn();
    render(<ChuyenDangXem nhan="Dạng" dangChon="the" chon={chon} />);
    fireEvent.click(screen.getByRole("button", { name: "Gọn" }));
    expect(chon).toHaveBeenCalledExactlyOnceWith("gon");
  });
});
