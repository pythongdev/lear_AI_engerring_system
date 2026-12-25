// T-468 (chủ repo 2026-12-11): người đứng quầy nhận và duyệt đơn ở trang Vận hành; trang chủ quán khác vẫn về /quay.
import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { voiBackend } from "@/components/tai-khoan/test-utils";
import Layout from "../layout";

const replace = vi.fn();
let duong = "/chu-quan/van-hanh";
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }), usePathname: () => duong }));
vi.mock("@/components/shared/o-chat", () => ({ OChat: ({ khung }: { khung: string }) => <i data-khung-chat={khung} /> }));
vi.mock("../_components/thanh-dieu-huong", () => ({ ThanhDieuHuong: () => <nav aria-label="Trang chủ quán" /> }));

const phien = (extra: object) => ({ person_id: 1, display_name: "Minh", role_code: "quay", is_owner: false, counter_duty_id: 9,
  must_change_password: false, ...extra });
beforeEach(() => { replace.mockReset(); duong = "/chu-quan/van-hanh"; });
afterEach(cleanup);

describe("T-468 vai quầy ở trang Vận hành", () => {
  it("vai quầy mở /chu-quan/van-hanh: không bị chuyển, khung Quầy, thanh Về quầy, chat khung quầy", async () => {
    const goi = voiBackend(<Layout>nội dung</Layout>, () => ({ status: 200, body: phien({}) }));
    expect(await screen.findByText("nội dung")).toBeTruthy();
    expect(screen.getByText("Quầy")).toBeTruthy();
    // GET /customer-account-deletions chỉ cho chủ quán (TKK-05): vai quầy không gọi.
    expect(goi.some((g) => g.path === "/customer-account-deletions")).toBe(false);
    expect(screen.getByRole("link", { name: "Về quầy" }).getAttribute("href")).toBe("/quay");
    expect(screen.getByRole("link", { name: "Cá nhân" }).getAttribute("href")).toBe("/quay/ca-nhan");
    expect(screen.queryByRole("navigation", { name: "Trang chủ quán" })).toBeNull();
    // T-572: không có thanh ở đáy thì không chừa chỗ cho nó.
    expect(document.querySelector("[data-dem-day]")).toBeNull();
    expect(document.querySelector("[data-khung-chat]")?.getAttribute("data-khung-chat")).toBe("/quay");
    expect(replace).not.toHaveBeenCalled();
  });
  it("vai quầy mở route con của Vận hành: vẫn ở lại", async () => {
    duong = "/chu-quan/van-hanh/ban";
    voiBackend(<Layout>nội dung</Layout>, () => ({ status: 200, body: phien({}) }));
    expect(await screen.findByText("nội dung")).toBeTruthy();
    expect(replace).not.toHaveBeenCalled();
  });
  it("vai quầy mở trang chủ quán khác: vẫn về /quay", async () => {
    duong = "/chu-quan/khoan-chi";
    voiBackend(<Layout>nội dung</Layout>, () => ({ status: 200, body: phien({}) }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/quay"));
    expect(screen.queryByText("nội dung")).toBeNull();
  });
  it("chủ quán ở Vận hành: thanh chủ quán như cũ", async () => {
    const goi = voiBackend(<Layout>nội dung</Layout>, () => ({ status: 200, body: phien({ role_code: "owner", is_owner: true, counter_duty_id: null }) }));
    expect(await screen.findByText("nội dung")).toBeTruthy();
    await waitFor(() => expect(goi.some((g) => g.path === "/customer-account-deletions")).toBe(true));
    expect(screen.getByText("Chủ quán")).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Trang chủ quán" })).toBeTruthy();
    expect(document.querySelector("[data-dem-day]")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Về quầy" })).toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });
});
