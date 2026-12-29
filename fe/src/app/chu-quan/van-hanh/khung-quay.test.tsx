// T-468 (chủ repo 2026-12-11): người đứng quầy nhận và duyệt đơn ở trang Vận hành; trang chủ quán khác vẫn về /quay.
import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/lib/api/provider";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
import Layout from "../layout";

const replace = vi.fn();
let duong = "/chu-quan/van-hanh";
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }), usePathname: () => duong }));
vi.mock("@/components/shared/o-chat", () => ({ OChat: ({ khung }: { khung: string }) => <i data-khung-chat={khung} /> }));
vi.mock("../_components/thanh-dieu-huong", () => ({ ThanhDieuHuong: () => <nav aria-label="Trang chủ quán" /> }));

const phien = (extra: object) => ({ person_id: 1, display_name: "Minh", role_code: "quay", is_owner: false, counter_duty_id: 9,
  must_change_password: false, ...extra });
beforeEach(() => { replace.mockReset(); duong = "/chu-quan/van-hanh"; });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });
// Màn con có đọc dữ liệu: khi lời gọi của nó đã đi thì lời gọi của vỏ (mount trước nó) cũng phải đi rồi.
function Man() {
  const api = useApi();
  useQuery({ queryKey: ["service-board"], queryFn: () => api.GET("/service-board").then(() => 1) });
  return <>nội dung</>;
}
const canGoi = (goi: GoiDen[], path: string) => waitFor(() => expect(goi.some((g) => g.path === path)).toBe(true));

describe("T-468 vai quầy ở trang Vận hành", () => {
  it("vai quầy mở /chu-quan/van-hanh: không bị chuyển, khung Quầy, thanh Về quầy, chat khung quầy", async () => {
    const goi = voiBackend(<Layout><Man /></Layout>, () => ({ status: 200, body: phien({}) }));
    expect(await screen.findByText("nội dung")).toBeTruthy();
    await canGoi(goi, "/service-board");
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
  it.each([
    ["vai trạm", { role_code: "trang_banh", counter_duty_id: null }, "/tram"],
    ["phải đổi mật khẩu", { must_change_password: true }, "/doi-mat-khau"],
  ])("%s ở Vận hành: chuyển đi, không bày nội dung", async (_ten, extra, dich) => {
    voiBackend(<Layout>nội dung</Layout>, () => ({ status: 200, body: phien(extra) }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith(dich));
    expect(screen.queryByText("nội dung")).toBeNull();
  });
});

describe("T-528 vỏ chủ quán khi máy dev vào thẳng", () => {
  beforeEach(() => { vi.stubEnv("NODE_ENV", "development"); vi.stubEnv("NEXT_PUBLIC_DEV_VAO_THANG", "1"); });
  it("phiên quầy ở trang chủ quán khác: đổi sang phiên chủ quán thì cả vỏ theo phiên mới", async () => {
    duong = "/chu-quan/khoan-chi";
    let ai: object | null = phien({});
    const goi = voiBackend(<Layout><Man /></Layout>, (g) => {
      if (g.path === "/sessions/current/end") { ai = null; return { status: 200, body: {} }; }
      if (g.path === "/sessions") ai = phien({ role_code: "owner", is_owner: true, counter_duty_id: null });
      return ai ? { status: 200, body: ai } : { status: 401, body: { code: "unauthenticated" } };
    });
    expect(await screen.findByText("nội dung")).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Trang chủ quán" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Về quầy" })).toBeNull();
    expect(document.querySelector("[data-khung-chat]")?.getAttribute("data-khung-chat")).toBe("/chu-quan");
    await canGoi(goi, "/customer-account-deletions");
    expect(goi.filter((g) => g.method === "POST").map((g) => g.path)).toEqual(["/sessions/current/end", "/sessions"]);
  });
  it("phiên quầy ở Vận hành: ở lại, không kết thúc phiên", async () => {
    const goi = voiBackend(<Layout><Man /></Layout>, () => ({ status: 200, body: phien({}) }));
    expect(await screen.findByText("nội dung")).toBeTruthy();
    await canGoi(goi, "/service-board");
    expect(screen.getByRole("link", { name: "Về quầy" })).toBeTruthy();
    expect(goi.filter((g) => g.method === "POST" && g.path !== "/preorder-releases")).toEqual([]);
    expect(replace).not.toHaveBeenCalled();
  });
});

describe("VDB-06: chỉ mở Vận hành thì đơn hẹn vẫn tự xuống bếp", () => {
  it.each([["người đứng quầy", {}], ["chủ quán chưa nhận ca", { role_code: "owner", is_owner: true, counter_duty_id: null }]])("%s: khung tự gọi cửa nhả đơn hẹn", async (_, extra) => {
    const goi = voiBackend(<Layout><Man /></Layout>, (g) => g.path === "/preorder-releases" ? { status: 200, body: { released_order_ids: [] } } : { status: 200, body: phien(extra) });
    await canGoi(goi, "/preorder-releases");
    expect(goi.find((g) => g.path === "/preorder-releases")).toMatchObject({ method: "POST", body: {} });
    expect(screen.queryByText(/đơn hẹn/)).toBeNull();
  });
  it("trang chủ quán khác không gọi", async () => {
    duong = "/chu-quan/khoan-chi";
    const goi = voiBackend(<Layout><Man /></Layout>, () => ({ status: 200, body: phien({ role_code: "owner", is_owner: true, counter_duty_id: null }) }));
    await canGoi(goi, "/service-board");
    expect(goi.some((g) => g.path === "/preorder-releases")).toBe(false);
  });
  it("không gọi được thì nói ra ở trang", async () => {
    voiBackend(<Layout><Man /></Layout>, (g) => g.path === "/preorder-releases" ? { status: 500, body: { code: "internal_error" } } : { status: 200, body: phien({}) });
    expect(await screen.findByText(/Chưa nhả được đơn hẹn xuống bếp/)).toBeTruthy();
  });
});
