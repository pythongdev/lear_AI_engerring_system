// Test của trang Tổng quan (P4A-02, lane TQ3): đầu trang, nút đọc lại mọi nguồn, và các khối của bản cũ còn chờ khối thay. Mỗi khối của
// một ngày bán có file test riêng. Giữ: tiền tạm tính không bày như doanh thu đã đối soát, mục thiếu dữ liệu nói đúng lý do backend trả,
// ngày bán lấy từ backend.
import { focusManager } from "@tanstack/react-query";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TongKetKy } from "./_components/tong-ket-ky";
import Page from "./page";
import { dem, LOI, mo, tongQuan } from "./tong-quan.test-utils";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), usePathname: () => "/chu-quan", useSearchParams: () => new URLSearchParams("") }));
// Vùng Cần chú ý có test riêng ở can-chu-y.test.tsx; phần kỳ ở tong-ket-ky.test.tsx.
vi.mock("./_components/can-chu-y", async (goc) => ({ ...(await goc<typeof import("./_components/can-chu-y")>()), CanChuY: () => null }));
vi.mock("./_components/tong-ket-ky", async (goc) => {
  const that = await goc<typeof import("./_components/tong-ket-ky")>();
  return { ...that, TongKetKy: vi.fn(() => null) };
});

beforeEach(() => focusManager.setFocused(undefined));
afterEach(() => { cleanup(); focusManager.setFocused(undefined); vi.useRealTimers(); });

describe("đầu trang Tổng quan", () => {
  it("bày thứ, ngày bán và giờ đọc do backend trả, không theo đồng hồ máy", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2031-01-01T00:00:00Z"));
    mo(<Page />);
    expect(await screen.findByText("Thứ Hai 19/10/2026, đọc lúc 08:40")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Tổng quan", level: 1 })).toBeTruthy();
    expect(screen.queryByText(/2031/)).toBeNull();
  });

  it("chưa có dữ liệu lần đầu thì không bịa dòng giờ đọc", async () => {
    mo(<Page />, { "/owner-overview": LOI });
    await screen.findByText("Không đọc được tổng quan.");
    expect(screen.queryByText(/đọc lúc/)).toBeNull();
    expect(screen.getByRole("link", { name: /Quản lý hôm nay/ }).getAttribute("href")).toBe("/chu-quan/hom-nay");
  });

  it("một nút đọc lại mọi nguồn của trang; bấm liền hai lần chỉ đọc thêm một lượt", async () => {
    vi.mocked(TongKetKy).mockImplementation((await vi.importActual<typeof import("./_components/tong-ket-ky")>("./_components/tong-ket-ky")).TongKetKy);
    const goi = mo(<Page />);
    await screen.findByText(/đọc lúc/);
    await screen.findByText("Bàn đang ăn");
    await act(async () => {});
    const truoc = new Map<string, number>();
    for (const g of goi) truoc.set(g.path, (truoc.get(g.path) ?? 0) + 1);
    const nut = screen.getByRole("button", { name: "Đọc lại số liệu" });
    expect(nut.classList.contains("min-h-11") && nut.classList.contains("min-w-11")).toBe(true);
    act(() => { fireEvent.click(nut); fireEvent.click(nut); });
    for (const [path, so] of truoc) await waitFor(() => expect(dem(goi, path), path).toHaveLength(so * 2));
    expect(nut.hasAttribute("disabled")).toBe(false);
    vi.mocked(TongKetKy).mockImplementation(() => <></>);
  });
});

describe("khối của bản cũ còn chờ khối thay", () => {
  it("tiền tạm tính: đúng số backend trả, nhãn chưa đối soát", async () => {
    mo(<Page />);
    const muc = await screen.findByRole("region", { name: "Tiền bán tạm tính" });
    expect(within(muc).getByText("1.234.000 đ")).toBeTruthy();
    expect(within(muc).getByText("Chưa đối soát")).toBeTruthy();
  });

  it("người đang làm: huy hiệu theo cờ thiếu của backend; chưa khai thì nói đúng lý do, không bày số", async () => {
    mo(<Page />);
    const the = await screen.findByRole("region", { name: "Người đang làm" });
    expect(within(the).getByText("3 người")).toBeTruthy();
    expect(within(the).getByText("Thiếu 2 người")).toBeTruthy();
    cleanup();
    mo(<Page />, { "/owner-overview": tongQuan({ workers_present: { status: "unavailable", name: "Người đang làm", reason: "workers_present_missing" } }) });
    const chua = await screen.findByRole("region", { name: "Người đang làm" });
    expect(within(chua).getByText(/POS chưa khai số người đang làm/)).toBeTruthy();
    expect(within(chua).queryByText(/\d+ người/)).toBeNull();
  });

  it("còn thiếu gì: số dư và lời nhắc đúng cờ backend trả; thứ nhắc kiểm tra hiện thẳng, thứ khác gom lại", async () => {
    mo(<Page />);
    const k = await screen.findByRole("region", { name: "Còn thiếu gì" });
    expect(k.id).toBe("ln-con-thieu-gi");
    expect(within(k).getByText("2 cần kiểm tra")).toBeTruthy();
    expect(within(within(k).getByRole("list", { name: "Nên kiểm tra" })).getAllByRole("listitem").map((li) => li.textContent))
      .toEqual(["Bột gạoCòn 1 kgNên kiểm tra", "Mộc nhĩCòn 0 kgNên kiểm tra"]);
    expect(within(k).getByText(/Các thứ khác \(1\)/).closest("details")?.textContent).toMatch(/Hành tây · Còn 8 kg/);
    expect(within(k).getByText("Thiếu 2 người")).toBeTruthy();
  });
});
