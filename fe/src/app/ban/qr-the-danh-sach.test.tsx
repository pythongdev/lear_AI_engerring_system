// QR-17 (work/backlog-qr.md#qr-17), đổi ở T-476: thẻ món dạng Danh sách của trang QR — huy hiệu số trên góc ảnh đổi theo
// giỏ, dòng phụ là lựa chọn mặc định, dòng thành phần combo đọc từ `combo.items` của GET /menu. Dạng Thẻ: xem T-475.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import type { components } from "@/lib/api/schema";
import { ApiProvider } from "@/lib/api/provider";
import { useNhapKhach } from "@/lib/nhap-khach";

import { PhieuKhach } from "./_components/phieu-khach";
import { clientBackend, serverBackend } from "./mau-khach";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ban/x",
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); useNhapKhach.getState().xoaHet(); });

async function mo() {
  serverBackend();
  const menu: components["schemas"]["Menu"] = await (await fetch("http://localhost/menu")).json();
  menu.combos = [{
    image_url: null, menu_combo_id: 99, name: "Đầy đặn", price_vnd: 72000,
    items: [{ ...menu.items[0], quantity: 2, surcharges: [] }, { ...menu.items[1], quantity: 1, surcharges: [] }],
  }];
  const b = clientBackend();
  const fetchMenu: typeof fetch = async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    if (new URL(url).pathname.replace(/^\/api/, "") === "/menu") return Response.json(menu);
    return b.fetch(input instanceof Request ? input : new Request(input));
  };
  render(<ApiProvider fetch={fetchMenu}><PhieuKhach ma="test-menu" nhan="3" initialMenu={menu} /></ApiProvider>);
}
const the = (ten: string) => Array.from(document.querySelectorAll<HTMLElement>("[data-component=ProductCard], [data-component=ComboCard]"))
  .find((t) => t.querySelector("h3")?.textContent === ten)!;

// T-476 (mục T-473) đổi QR-17: dạng Danh sách — + tròn thêm thẳng như T-471 (không mở ngăn), có trong giỏ thì nở thành
// − số +; "Chi tiết ›" (tên "Chọn lựa chọn …") mở ngăn chọn, ở mọi món như dạng Thẻ (ngăn còn chọn canh kèm).
it("T-476: dạng Danh sách có dòng lựa chọn mặc định, thành phần combo, Chi tiết › và + tròn; không còn nút chữ Thêm", async () => {
  await mo();
  const banh = the("Bánh cuốn");
  expect(banh.querySelector(".menu-mac-dinh")?.textContent).toBe("Thịt · Vừa");
  expect(the("Canh").querySelector(".menu-mac-dinh")?.textContent).toBe("Không có lựa chọn");
  const them = within(banh).getByRole("button", { name: "Thêm Bánh cuốn" });
  expect(them.textContent).toBe("");
  expect(them.className).toContain("menu-them-tron");
  expect(within(banh).queryByRole("button", { name: "Bớt Bánh cuốn" })).toBeNull();
  expect(within(banh).getByRole("button", { name: "Chọn lựa chọn Bánh cuốn" }).textContent).toBe("Chi tiết");
  const combo = the("Đầy đặn");
  expect(combo.querySelector(".menu-thanh-phan")?.textContent).toBe("2 bánh cuốn · 1 canh");
  expect(within(combo).queryByRole("button", { name: /Thành phần/ })).toBeNull();
  expect(within(combo).getByRole("button", { name: "Thêm combo Đầy đặn" })).toBeTruthy();
  expect(within(combo).getByRole("button", { name: "Chọn lựa chọn combo Đầy đặn" })).toBeTruthy();
});

it("T-476: + thêm thẳng không mở ngăn, nở thành − số +; huy hiệu trên ảnh đổi theo giỏ; Chi tiết mở ngăn", async () => {
  await mo();
  const banh = () => the("Bánh cuốn");
  expect(banh().querySelector(":scope > .menu-so-trong-gio")).toBeNull();
  fireEvent.click(within(banh()).getByRole("button", { name: "Thêm Bánh cuốn" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(banh().querySelector(":scope > .menu-so-trong-gio")?.getAttribute("aria-label")).toBe("Bánh cuốn: 1 trong giỏ");
  expect(banh().querySelector(".menu-so output")?.textContent).toBe("1");
  fireEvent.click(within(banh()).getByRole("button", { name: "Thêm Bánh cuốn" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByLabelText("Bánh cuốn: 2 trong giỏ").textContent).toBe("2");
  fireEvent.click(within(banh()).getByRole("button", { name: "Bớt Bánh cuốn" }));
  fireEvent.click(within(banh()).getByRole("button", { name: "Bớt Bánh cuốn" }));
  expect(within(banh()).getByRole("button", { name: "Thêm Bánh cuốn" }).className).toContain("menu-them-tron");
  fireEvent.click(within(the("Đầy đặn")).getByRole("button", { name: "Thêm combo Đầy đặn" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByLabelText("Đầy đặn: 1 trong giỏ").textContent).toBe("1");
  fireEvent.click(within(banh()).getByRole("button", { name: "Chọn lựa chọn Bánh cuốn" }));
  const ngan = screen.getByRole("dialog");
  expect(ngan.getAttribute("data-component")).toBe("NganChonMon");
  fireEvent.click(within(ngan).getByRole("button", { name: "Thêm vào giỏ" }));
  expect(screen.getByLabelText("Bánh cuốn: 1 trong giỏ").textContent).toBe("1");
});

// T-475 (mục T-473): dạng Thẻ theo bản thiết kế ba dạng — dòng thành phần combo thay nút gập Thành phần, chip lựa chọn
// mặc định, hàng dưới "Chi tiết ›" (nút viền, tên giữ "Chọn lựa chọn …" của T-471) bên trái và − số + bên phải.
it("T-475: dạng Thẻ có dòng thành phần, chip lựa chọn mặc định, Chi tiết › và − số +", async () => {
  await mo();
  fireEvent.click(within(screen.getByRole("group", { name: "Dạng xem menu" })).getByRole("button", { name: "Thẻ" }));
  const banh = () => the("Bánh cuốn");
  expect([...banh().querySelectorAll(".menu-nhan span")].map((x) => x.textContent)).toEqual(["Thịt", "Vừa"]);
  expect([...the("Canh").querySelectorAll(".menu-nhan span")].map((x) => x.textContent)).toEqual(["Không có lựa chọn"]);
  const combo = the("Đầy đặn");
  expect(combo.querySelector(".menu-thanh-phan")?.textContent).toBe("2 bánh cuốn · 1 canh");
  expect(within(combo).queryByRole("button", { name: /Thành phần/ })).toBeNull();
  const chiTiet = within(banh()).getByRole("button", { name: "Chọn lựa chọn Bánh cuốn" });
  expect(chiTiet.textContent).toBe("Chi tiết");
  expect(chiTiet.className).toContain("menu-chi-tiet");
  expect(banh().querySelector(".menu-quantity-text")).toBeNull();
  expect((within(banh()).getByRole("button", { name: "Bớt Bánh cuốn" }) as HTMLButtonElement).disabled).toBe(true);
  expect(banh().querySelector(".menu-so output")?.textContent).toBe("0");
  fireEvent.click(within(banh()).getByRole("button", { name: "Thêm Bánh cuốn" }));
  expect(banh().querySelector(".menu-so output")?.textContent).toBe("1");
  expect((within(banh()).getByRole("button", { name: "Bớt Bánh cuốn" }) as HTMLButtonElement).disabled).toBe(false);
});

// T-471: dạng Thẻ của màn QR chia thanh làm hai — + thêm thẳng không mở ngăn, chữ bên trái mở ngăn chọn.
it("T-471: dạng Thẻ — + thêm thẳng với lựa chọn mặc định, chữ Thêm vào giỏ mở ngăn chọn", async () => {
  await mo();
  fireEvent.click(within(screen.getByRole("group", { name: "Dạng xem menu" })).getByRole("button", { name: "Thẻ" }));
  fireEvent.click(within(the("Bánh cuốn")).getByRole("button", { name: "Thêm Bánh cuốn" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByLabelText("Bánh cuốn: 1 trong giỏ").textContent).toBe("1");
  fireEvent.click(within(the("Bánh cuốn")).getByRole("button", { name: "Thêm Bánh cuốn" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByLabelText("Bánh cuốn: 2 trong giỏ").textContent).toBe("2");
  fireEvent.click(within(the("Đầy đặn")).getByRole("button", { name: "Thêm combo Đầy đặn" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByLabelText("Đầy đặn: 1 trong giỏ").textContent).toBe("1");
  fireEvent.click(within(the("Bánh cuốn")).getByRole("button", { name: "Chọn lựa chọn Bánh cuốn" }));
  expect(screen.getByRole("dialog")).toBeTruthy();
});

// T-477 (mục T-473): dạng Gọn — hàng chữ không ảnh; tên món là nút "Chi tiết …" mở ngăn chọn; dòng hai giá · lựa chọn mặc
// định (combo: thành phần); bên phải + tròn thêm thẳng / − số + như T-476; không huy hiệu (số đã ở − số +).
it("T-477: dạng Gọn không ảnh, tên là nút Chi tiết mở ngăn, + tròn thêm thẳng rồi nở − số +", async () => {
  await mo();
  fireEvent.click(within(screen.getByRole("group", { name: "Dạng xem menu" })).getByRole("button", { name: "Gọn" }));
  const banh = () => the("Bánh cuốn");
  expect(banh().querySelector(".menu-photo, img")).toBeNull();
  expect(banh().querySelector(".menu-gon-phu")?.textContent).toMatch(/^(từ )?[\d.]+\s?đ · Thịt · Vừa$/);
  expect(banh().querySelector(".menu-gon-phu .menu-mac-dinh")?.textContent).toBe("Thịt · Vừa");
  expect(the("Đầy đặn").querySelector(".menu-gon-phu .menu-thanh-phan")?.textContent).toBe("2 bánh cuốn · 1 canh");
  const ten = within(banh()).getByRole("button", { name: "Chi tiết Bánh cuốn" });
  expect(ten.closest("h3")).toBeTruthy();
  expect(within(banh()).queryByRole("button", { name: "Chọn lựa chọn Bánh cuốn" })).toBeNull();
  expect(within(banh()).getByRole("button", { name: "Thêm Bánh cuốn" }).className).toContain("menu-them-tron");
  fireEvent.click(within(banh()).getByRole("button", { name: "Thêm Bánh cuốn" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(banh().querySelector(".menu-so output")?.textContent).toBe("1");
  expect(banh().querySelector(".menu-so-trong-gio")).toBeNull();
  fireEvent.click(within(the("Đầy đặn")).getByRole("button", { name: "Thêm combo Đầy đặn" }));
  expect(the("Đầy đặn").querySelector(".menu-so output")?.textContent).toBe("1");
  fireEvent.click(within(the("Đầy đặn")).getByRole("button", { name: "Chi tiết combo Đầy đặn" }));
  expect(screen.getByRole("dialog").getAttribute("data-component")).toBe("NganChonMon");
});
