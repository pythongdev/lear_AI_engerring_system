import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TrangNhanVien } from "../_components/nhan-vien";
import { voiBackend, type GoiDen } from "@/components/tai-khoan/test-utils";
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));
afterEach(cleanup);
const accounts = { accounts: [
  { account_id: 1, display_name: "Chủ Lan", username: "", email: "lan@gmail.com", phone: null, status: "hoat_dong", role_code: "owner", person_id: 1, created_at: "2026-10-18T00:00:00Z" },
  { account_id: 2, display_name: "Hoa", username: "", email: "hoa@gmail.com", phone: null, status: "hoat_dong", role_code: "trang_banh", person_id: 2, created_at: "2026-10-18T00:00:00Z" },
] };
function mo(status = 201) {
  return voiBackend(<TrangNhanVien />, (g) => {
    if (g.path === "/sessions/current") return { status: 200, body: { person_id: 1, display_name: "Chủ Lan", role_code: "owner", is_owner: true, must_change_password: false, counter_duty_id: 0 } };
    if (g.path === "/accounts") return { status: 200, body: accounts };
    if (g.path === "/people") return { status: 200, body: { people: [{ person_id: 1, display_name: "Chủ Lan", is_owner: true }, { person_id: 2, display_name: "Hoa", is_owner: false }, { person_id: 9, display_name: "Mai", is_owner: false }] } };
    if (g.method === "GET" && g.path === "/customer-accounts") return { status: 200, body: { customers: [
      { customer_account_id: 10, display_name: "Mai Google", email: "mai@gmail.com", work_account_id: null, work_role_code: null },
      { customer_account_id: 11, display_name: "Đã cấp", email: "da-cap@gmail.com", work_account_id: 2, work_role_code: "trang_banh" },
    ] } };
    return { status, body: status === 201 ? { account_id: 3, status: "hoat_dong", person_id: 9 } : { code: "google_identity_taken" } };
  });
}
const ghi = (calls: GoiDen[]) => calls.filter((c) => c.method === "POST");
async function chon() {
  fireEvent.click(await screen.findByRole("button", { name: "Cấp quyền từ Google" }));
  const select = await screen.findByLabelText("Gmail Google");
  await screen.findByRole("option", { name: /mai@gmail.com/ });
  fireEvent.change(select, { target: { value: "10" } });
  return screen.findByRole("form", { name: "Cấp quyền cho Mai Google" });
}
describe("T-278 chủ quán cấp quyền từ Google", () => {
  it("tạo vai làm việc chỉ có bốn vai nhân viên, gửi người được chọn", async () => {
    const calls = mo(); const form = await chon();
    const role = within(form).getByLabelText("Vai");
    expect(within(role).queryByRole("option", { name: "Chủ quán" })).toBeNull();
    fireEvent.change(role, { target: { value: "quay" } });
    fireEvent.change(within(form).getByLabelText("Người trong quán"), { target: { value: "9" } });
    fireEvent.click(within(form).getByRole("button", { name: "Xác nhận cấp quyền" }));
    await waitFor(() => expect(ghi(calls)).toEqual([{ path: "/customer-accounts/10/work-access", method: "POST", body: { role_code: "quay", person_id: 9 } }]));
    await waitFor(() => expect(calls.filter((c) => c.path === "/customer-accounts")).toHaveLength(2));
  });
  it("gắn account chủ quán hiện có chỉ gửi id, không gán owner qua role", async () => {
    const calls = mo(); await chon();
    fireEvent.click(screen.getByRole("button", { name: "Gắn tài khoản đã có" }));
    const form = screen.getByRole("form", { name: "Cấp quyền cho Mai Google" });
    fireEvent.change(within(form).getByLabelText("Tài khoản đang hoạt động"), { target: { value: "1" } });
    fireEvent.click(within(form).getByRole("button", { name: "Xác nhận gắn Google" }));
    await waitFor(() => expect(ghi(calls)).toEqual([{ path: "/customer-accounts/10/work-access", method: "POST", body: { existing_account_id: 1 } }]));
  });
  it("xung đột không tự thử lại và báo cần đọc lại", async () => {
    const calls = mo(409); const form = await chon();
    fireEvent.change(within(form).getByLabelText("Vai"), { target: { value: "quay" } });
    fireEvent.click(within(form).getByRole("button", { name: "Xác nhận cấp quyền" }));
    expect(await screen.findByText(/Google này đã được gắn/)).toBeTruthy();
    expect(ghi(calls)).toHaveLength(1);
  });
});
