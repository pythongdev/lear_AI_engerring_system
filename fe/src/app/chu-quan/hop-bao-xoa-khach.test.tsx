// TKK-05 (ADR-156 Sửa đổi 2026-12-10, U-134 đã đóng; Claude viết TRƯỚC code, L2): khung chủ quán đọc
// GET /customer-account-deletions khi mở trang và khi thẻ được nhìn lại; có dòng thì bật hộp liệt kê tên, số cũ, Gmail cũ,
// giờ xoá (giờ Việt Nam); *Đã biết* gửi đúng các id đang hiện, một lần bấm một lời gọi, rồi đọc lại; không dòng thì không hiện gì.
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";

import { HopBaoXoaKhach } from "./_components/hop-bao-xoa-khach";

afterEach(cleanup);

const DS = "/customer-account-deletions";
const BIET = "/customer-account-deletions/acknowledgements";
const lan = { customer_account_id: 5, display_name: "Lan", deleted_phone: "0912345678", deleted_email: "lan@gmail.com", deleted_at: "2031-01-13T01:05:00Z" };
const minh = { customer_account_id: 9, display_name: "Minh", deleted_phone: null, deleted_email: "minh@gmail.com", deleted_at: "2031-01-12T23:30:00Z" };

function mo(danhSach: () => unknown[], biet: (g: GoiDen) => { status: number; body?: unknown } = () => ({ status: 200, body: { status: "ok" } })) {
  return voiBackend(<HopBaoXoaKhach />, (g) => g.path === DS ? { status: 200, body: { deletions: danhSach() } } : g.path === BIET ? biet(g) : { status: 599 });
}
const docDs = (goi: GoiDen[]) => goi.filter((g) => g.path === DS).length;
const ghi = (goi: GoiDen[]) => goi.filter((g) => g.path === BIET);

describe("TKK-05 hộp báo tài khoản khách đã xoá", () => {
  it("có dòng: liệt kê tên, số cũ, Gmail cũ, giờ xoá theo giờ Việt Nam", async () => {
    mo(() => [lan, minh]);
    const hop = await screen.findByRole("dialog", { name: "Khách đã xoá tài khoản" });
    const dong = within(hop).getAllByRole("listitem");
    expect(dong).toHaveLength(2);
    expect(dong[0].textContent).toContain("Lan");
    expect(dong[0].textContent).toContain("0912345678");
    expect(dong[0].textContent).toContain("lan@gmail.com");
    expect(dong[0].textContent).toContain("08:05 13/01/2031");
    expect(dong[1].textContent).toContain("06:30 13/01/2031");
    expect(dong[1].textContent).toContain("Không có số");
  });

  it("không dòng thì không hiện gì", async () => {
    const goi = mo(() => []);
    await waitFor(() => expect(docDs(goi)).toBe(1));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("phản hồi 200 không đúng hình hợp đồng thì không hiện gì", async () => {
    const goi = voiBackend(<HopBaoXoaKhach />, () => ({ status: 200, body: { person_id: 7 } }));
    await waitFor(() => expect(docDs(goi)).toBe(1));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("Đã biết: bấm lặp chỉ một lời gọi, gửi đúng các id đang hiện, đọc lại rồi đóng", async () => {
    let ds = [lan, minh];
    const goi = mo(() => ds, () => ({ status: 200, body: { status: "ok" } }));
    const hop = await screen.findByRole("dialog", { name: "Khách đã xoá tài khoản" });
    const nut = within(hop).getByRole("button", { name: "Đã biết" });
    ds = [];
    fireEvent.click(nut); fireEvent.click(nut); fireEvent.click(nut);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(ghi(goi)).toHaveLength(1);
    expect(ghi(goi)[0]).toMatchObject({ method: "POST", body: { customer_account_ids: [5, 9] } });
    expect(docDs(goi)).toBe(2);
  });

  it("thẻ được nhìn lại thì đọc lại; Đã biết gửi id của danh sách đang hiện lúc bấm", async () => {
    let ds: unknown[] = [lan];
    const goi = mo(() => ds);
    await screen.findByRole("dialog", { name: "Khách đã xoá tài khoản" });
    ds = [minh, lan];
    await act(async () => { window.dispatchEvent(new Event("visibilitychange")); window.dispatchEvent(new Event("focus")); });
    await waitFor(() => expect(within(screen.getByRole("dialog")).getAllByRole("listitem")).toHaveLength(2));
    expect(docDs(goi)).toBeGreaterThanOrEqual(2);
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Đã biết" }));
    await waitFor(() => expect(ghi(goi)).toHaveLength(1));
    expect(ghi(goi)[0].body).toEqual({ customer_account_ids: [9, 5] });
  });

  it("Đã biết gặp phản hồi lạ: báo lỗi, hộp còn mở, không gửi lại ngầm", async () => {
    const goi = mo(() => [lan], () => ({ status: 502, body: { code: "khong_co" } }));
    const hop = await screen.findByRole("dialog", { name: "Khách đã xoá tài khoản" });
    fireEvent.click(within(hop).getByRole("button", { name: "Đã biết" }));
    expect((await within(hop).findByRole("alert")).textContent).toContain("Máy chủ trả lời lạ");
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(ghi(goi)).toHaveLength(1);
  });

  it("Đã biết bị từ chối owner_only: báo bằng chữ theo mã", async () => {
    mo(() => [lan], () => ({ status: 403, body: { code: "owner_only" } }));
    const hop = await screen.findByRole("dialog", { name: "Khách đã xoá tài khoản" });
    fireEvent.click(within(hop).getByRole("button", { name: "Đã biết" }));
    expect((await within(hop).findByRole("alert")).textContent).toBe("Chỉ chủ quán ghi được đã biết.");
  });
});
