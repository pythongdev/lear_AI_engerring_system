import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BoChonLocCham } from "./bo-chon-loc-cham";

afterEach(cleanup);

const cacMuc = [
  { ma: "ngay", ten: "Hôm nay" },
  { ma: "tuan", ten: "Tuần này" },
  { ma: "thang", ten: "Tháng này", disabled: true },
];

describe("T-419 BoChonLocCham", () => {
  it("nhóm có nhãn, đúng trạng thái chọn và mọi nút có vùng chạm 44 px", () => {
    render(<BoChonLocCham nhan="Chọn kỳ tổng kết" cacMuc={cacMuc} dangChon="tuan" chon={vi.fn()} className="gap-2" />);

    const nhom = screen.getByRole("group", { name: "Chọn kỳ tổng kết" });
    expect(nhom.classList.contains("gap-2")).toBe(true);
    expect(within(nhom).getAllByRole("button").map((nut) => nut.textContent)).toEqual(["Hôm nay", "Tuần này", "Tháng này"]);
    for (const nut of within(nhom).getAllByRole("button")) {
      expect(nut.classList.contains("min-h-11")).toBe(true);
    }
    expect(within(nhom).getByRole("button", { name: "Hôm nay", pressed: false })).toBeTruthy();
    expect(within(nhom).getByRole("button", { name: "Tuần này", pressed: true }).getAttribute("data-variant")).toBe("default");
    expect(within(nhom).getByRole("button", { name: "Tháng này", pressed: false })).toBeTruthy();
  });

  it("bấm một mục gọi chon đúng một lần với mã của mục", () => {
    const chon = vi.fn();
    render(<BoChonLocCham nhan="Chọn kỳ" cacMuc={cacMuc} dangChon={null} chon={chon} />);

    fireEvent.click(screen.getByRole("button", { name: "Tuần này" }));
    expect(chon).toHaveBeenCalledExactlyOnceWith("tuan");
  });

  it("nút disabled không gọi chon", () => {
    const chon = vi.fn();
    render(<BoChonLocCham nhan="Chọn kỳ" cacMuc={cacMuc} dangChon={null} chon={chon} />);

    const nut = screen.getByRole("button", { name: "Tháng này" }) as HTMLButtonElement;
    expect(nut.disabled).toBe(true);
    fireEvent.click(nut);
    expect(chon).not.toHaveBeenCalled();
  });

  it("biến thể outline giữ cả nút đang chọn ở outline", () => {
    render(<BoChonLocCham nhan="Chọn ngày" cacMuc={cacMuc} dangChon="ngay" chon={vi.fn()} bienTheChon="outline" />);

    expect(screen.getByRole("button", { name: "Hôm nay", pressed: true }).getAttribute("data-variant")).toBe("outline");
    expect(screen.getByRole("button", { name: "Tuần này", pressed: false }).getAttribute("data-variant")).toBe("outline");
  });
});
