import { existsSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { voiBackend } from "@/components/tai-khoan/test-utils";

import { mucChuQuan } from "./_components/muc-chu-quan";
import Layout from "./layout";

const replace = vi.fn();
let duongDan = "/chu-quan/hom-nay";
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => duongDan,
}));

beforeEach(() => {
  replace.mockReset();
  duongDan = "/chu-quan/hom-nay";
});
afterEach(cleanup);

const phien = (chuQuan: boolean) => ({
  person_id: 7, display_name: "Lan", role_code: chuQuan ? "owner" : "quay",
  is_owner: chuQuan, must_change_password: false, counter_duty_id: 0,
});

function moKhung(status: number, body: unknown) {
  return voiBackend(<Layout><h1>Nội dung trang</h1></Layout>, () => ({ status, body }));
}

function moTrangKhac(nav: HTMLElement) {
  const nut = within(nav).getByRole("button", { name: /^Trang khác/ });
  fireEvent.click(nut);
  return nut;
}

function routeThieuTrang(danhSach: readonly { nhan: string; route: string }[]) {
  const thuMucApp = join(process.cwd(), "src/app");
  return danhSach.filter((muc) => !existsSync(join(thuMucApp, muc.route, "page.tsx")))
    .map((muc) => muc.route);
}

describe("khung chủ quán", () => {
  it("chủ quán: Quản lý hôm nay đứng đầu menu, là trang hiện tại, và hiện nội dung con; không còn mục Tổng quan (T-555)", async () => {
    moKhung(200, phien(true));
    const nav = await screen.findByRole("navigation", { name: "Trang chủ quán" });
    const muc = within(nav).getAllByRole("link");
    expect(muc.map((m) => m.getAttribute("aria-label") ?? m.textContent)).toEqual(["Quản lý hôm nay", "Vận hành", "Tổng kết"]);
    expect(muc[0].getAttribute("href")).toBe("/chu-quan/hom-nay");
    expect(muc[0].getAttribute("aria-current")).toBe("page");
    expect(within(nav).getAllByRole("button").map((n) => n.textContent)).toEqual(["Trang khác"]);
    expect(within(nav).queryByRole("link", { name: "Sản phẩm" })).toBeNull();
    expect(screen.getByRole("heading", { name: "Nội dung trang" })).toBeTruthy();
    expect(replace).not.toHaveBeenCalled();
  });

  it("ở Tổng kết thì Tổng kết sáng, Quản lý hôm nay không", async () => {
    duongDan = "/chu-quan/tong-ket";
    moKhung(200, phien(true));
    const nav = await screen.findByRole("navigation");
    expect(within(nav).getByRole("link", { name: "Quản lý hôm nay" }).getAttribute("aria-current")).toBeNull();
    const tongKet = within(nav).getByRole("link", { name: "Tổng kết" });
    expect(tongKet.getAttribute("href")).toBe("/chu-quan/tong-ket");
    expect(tongKet.getAttribute("aria-current")).toBe("page");
  });

  it("Sản phẩm sáng ở route của nó", async () => {
    duongDan = "/chu-quan/san-pham";
    moKhung(200, phien(true));
    const nav = await screen.findByRole("navigation");
    moTrangKhac(nav);
    const sanPham = within(nav).getByRole("link", { name: "Sản phẩm" });
    expect(sanPham.getAttribute("href")).toBe("/chu-quan/san-pham");
    expect(sanPham.getAttribute("aria-current")).toBe("page");
    expect(within(nav).getByRole("link", { name: "Tổng kết" }).getAttribute("aria-current")).toBeNull();
  });

  it("Combo và Danh mục sáng ở route của mình", async () => {
    duongDan = "/chu-quan/danh-muc";
    moKhung(200, phien(true));
    const nav = await screen.findByRole("navigation");
    moTrangKhac(nav);
    const danhMuc = within(nav).getByRole("link", { name: "Danh mục" });
    expect(danhMuc.getAttribute("href")).toBe("/chu-quan/danh-muc");
    expect(danhMuc.getAttribute("aria-current")).toBe("page");
    const combo = within(nav).getByRole("link", { name: "Combo" });
    expect(combo.getAttribute("href")).toBe("/chu-quan/combo");
    expect(combo.getAttribute("aria-current")).toBeNull();
  });

  it("Nhân viên sáng ở route của nó", async () => {
    duongDan = "/chu-quan/nhan-vien";
    moKhung(200, phien(true));
    const nav = await screen.findByRole("navigation");
    moTrangKhac(nav);
    const nhanVien = within(nav).getByRole("link", { name: "Nhân viên" });
    expect(nhanVien.getAttribute("href")).toBe("/chu-quan/nhan-vien");
    expect(nhanVien.getAttribute("aria-current")).toBe("page");
  });

  // T-572 A2: ở mọi trang đúng một trong bốn ô nổi; trang trong bảng thì ô *Trang khác* ghi tên trang ấy.
  it.each(mucChuQuan.map((m) => [m.nhan, m.route, m.nhom] as const))("%s: đúng một ô nổi", async (nhan, route, nhom) => {
    duongDan = route;
    moKhung(200, phien(true));
    const nav = await screen.findByRole("navigation", { name: "Trang chủ quán" });
    const nut = within(nav).getByRole("button");
    const noi = [...within(nav).getAllByRole("link"), nut].filter((o) => o.classList.contains("bg-primary"));
    expect(noi).toHaveLength(1);
    if (nhom === "truc_tiep") {
      expect(noi[0]).toBe(within(nav).getByRole("link", { name: nhan }));
      expect(nut.textContent).toBe("Trang khác");
    } else {
      expect(noi[0]).toBe(nut);
      expect(nut.textContent).toBe(nhan);
      expect(nut.getAttribute("aria-label")).toBe(`Trang khác · ${nhan}`);
      fireEvent.click(nut);
    }
    const muc = within(nav).getByRole("link", { name: nhan });
    expect(muc.getAttribute("href")).toBe(route);
    expect(within(nav).getAllByRole("link").filter((m) => m.getAttribute("aria-current") === "page")).toEqual([muc]);
  });

  it("Trang khác mở đủ ba nhóm, mỗi nhóm đúng các trang", async () => {
    moKhung(200, phien(true));
    const nav = await screen.findByRole("navigation", { name: "Trang chủ quán" });
    const nut = moTrangKhac(nav);
    expect(nut.getAttribute("aria-expanded")).toBe("true");
    for (const [ten, cacTrang] of [
      ["Bán hàng", ["Sản phẩm", "Menu & giá", "Danh mục", "Combo", "Topping"]],
      ["Nhân sự", ["Nhân viên", "Giao việc", "Đào tạo"]],
      ["Kho & chi", ["Khoản chi"]],
    ] as const) {
      expect(within(within(nav).getByRole("list", { name: ten })).getAllByRole("link").map((m) => m.textContent)).toEqual(cacTrang);
    }
    expect(within(nav).getAllByRole("link")).toHaveLength(mucChuQuan.length);
  });

  it("mọi ô và mọi trang trong bảng có vùng chạm từ 44 px", async () => {
    moKhung(200, phien(true));
    const nav = await screen.findByRole("navigation", { name: "Trang chủ quán" });
    const nut = moTrangKhac(nav);
    for (const muc of [...within(nav).getAllByRole("link"), nut]) {
      expect(muc.classList.contains("min-h-11") || muc.classList.contains("min-h-14")).toBe(true);
    }
  });

  it("chạm lớp phủ thì thu bảng", async () => {
    moKhung(200, phien(true));
    const nav = await screen.findByRole("navigation", { name: "Trang chủ quán" });
    const nut = moTrangKhac(nav);
    fireEvent.click(nav.querySelector("[data-lop-phu]")!);
    expect(nut.getAttribute("aria-expanded")).toBe("false");
    expect(within(nav).getAllByRole("link")).toHaveLength(3);
  });

  it("Escape, bấm ngoài và chọn trang đều thu nhóm", async () => {
    moKhung(200, phien(true));
    const nav = await screen.findByRole("navigation", { name: "Trang chủ quán" });
    const nut = moTrangKhac(nav);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(nut.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(nut);

    moTrangKhac(nav);
    fireEvent.pointerDown(document.body);
    expect(nut.getAttribute("aria-expanded")).toBe("false");

    moTrangKhac(nav);
    const combo = within(nav).getByRole("link", { name: "Combo" });
    combo.addEventListener("click", (event) => event.preventDefault(), { once: true });
    fireEvent.click(combo);
    expect(nut.getAttribute("aria-expanded")).toBe("false");
  });

  it("phiên quầy: chuyển về /quay, không hiện nav hay nội dung con", async () => {
    moKhung(200, phien(false));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/quay"));
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Nội dung trang" })).toBeNull();
  });

  it("401 unauthenticated: chuyển về /nhan-vien/dang-nhap, không hiện nav hay nội dung con", async () => {
    moKhung(401, { code: "unauthenticated" });
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/nhan-vien/dang-nhap"));
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Nội dung trang" })).toBeNull();
  });

  it("mọi mục có page.tsx thật; phát hiện route giả trong bản sao", () => {
    expect(mucChuQuan).toEqual([
      { nhan: "Quản lý hôm nay", route: "/chu-quan/hom-nay", nhom: "truc_tiep" },
      { nhan: "Vận hành", route: "/chu-quan/van-hanh", nhom: "truc_tiep" },
      { nhan: "Tổng kết", route: "/chu-quan/tong-ket", nhom: "truc_tiep" },
      { nhan: "Sản phẩm", route: "/chu-quan/san-pham", nhom: "ban_hang" },
      { nhan: "Menu & giá", route: "/chu-quan/menu-gia", nhom: "ban_hang" },
      { nhan: "Danh mục", route: "/chu-quan/danh-muc", nhom: "ban_hang" },
      { nhan: "Combo", route: "/chu-quan/combo", nhom: "ban_hang" },
      { nhan: "Topping", route: "/chu-quan/topping", nhom: "ban_hang" },
      { nhan: "Nhân viên", route: "/chu-quan/nhan-vien", nhom: "nhan_su" },
      { nhan: "Giao việc", route: "/chu-quan/giao-viec", nhom: "nhan_su" },
      { nhan: "Khoản chi", route: "/chu-quan/khoan-chi", nhom: "kho_chi" },
      { nhan: "Đào tạo", route: "/chu-quan/dao-tao", nhom: "nhan_su" },
    ]);
    expect(routeThieuTrang(mucChuQuan)).toEqual([]);
    expect(routeThieuTrang([...mucChuQuan, { nhan: "Không có", route: "/chu-quan/khong-co" }]))
      .toEqual(["/chu-quan/khong-co"]);
  });
});
