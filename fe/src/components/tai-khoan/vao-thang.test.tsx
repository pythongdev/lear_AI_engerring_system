import { useQueryClient } from "@tanstack/react-query";
import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Khung, Session } from "@/lib/auth/khung";
import { KHOA_PHIEN } from "@/lib/auth/session";

import { FormDangNhap } from "./form-dang-nhap";
import { KhungTheoVai } from "./khung-theo-vai";
import { voiBackend, type GoiDen } from "./test-utils";

const { replace, router } = vi.hoisted(() => {
  const replace = vi.fn();
  return { replace, router: { replace } };
});
vi.mock("next/navigation", () => ({ useRouter: () => router }));

beforeEach(() => {
  replace.mockReset();
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("NEXT_PUBLIC_DEV_VAO_THANG", "1");
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

const cacKhung = [
  { khung: "/chu-quan", nhan: "Chủ quán", identifier: "chu@quan.test", password: "chuquan123", tai_quay: false, role_code: "owner", is_owner: true },
  { khung: "/quay", nhan: "Quầy", identifier: "quay@quan.test", password: "quay1234", tai_quay: true, role_code: "quay", is_owner: false },
  { khung: "/tram", nhan: "Trạm", identifier: "trang@quan.test", password: "trang1234", tai_quay: false, role_code: "trang_banh", is_owner: false },
] as const;
const phien = (khung: Khung, them: Partial<Session> = {}): Session => {
  const vai = cacKhung.find((k) => k.khung === khung)!;
  return { person_id: 7, display_name: "Người thử", role_code: vai.role_code, is_owner: vai.is_owner,
    counter_duty_id: vai.tai_quay ? 3 : 0, google_linked: false, must_change_password: false, ...them };
};
const chuaDangNhap = { status: 401, body: { code: "unauthenticated" } };
const lenhGhi = (goi: GoiDen[]) => goi.filter((g) => g.method === "POST");

// Buộc đọc lại sau thất bại để bắt vòng lặp gửi đăng nhập theo mỗi lần render/refetch.
function DocLaiPhien() {
  const qc = useQueryClient();
  return <button onClick={() => void qc.invalidateQueries({ queryKey: KHOA_PHIEN })}>Đọc lại phiên</button>;
}

describe("khung vào thẳng khi dev", () => {
  it("T-441: nút đổi sáng/tối và Đăng xuất ở thanh đầu có vùng chạm 44 px", async () => {
    voiBackend(<KhungTheoVai khung="/chu-quan">nội dung riêng</KhungTheoVai>, () => ({ status: 200, body: phien("/chu-quan") }));
    await screen.findByText("nội dung riêng");
    const giaoDien = screen.getByRole("button", { name: /Chuyển sang giao diện/ });
    expect(giaoDien.className.split(" ")).toContain("size-11");
    expect(giaoDien.className.split(" ")).not.toContain("size-7");
    expect(screen.getByRole("button", { name: "Đăng xuất" }).className.split(" ")).toContain("min-h-11");
  });

  it.each(cacKhung)("401 ở $khung ⇒ đăng nhập đúng một lần rồi đọc lại phiên trong StrictMode", async ({ khung, identifier, password, tai_quay }) => {
    let daDangNhap = false;
    const goi = voiBackend(<StrictMode><KhungTheoVai khung={khung}>nội dung riêng</KhungTheoVai></StrictMode>, (g) => {
      if (g.path === "/sessions") {
        daDangNhap = true;
        return { status: 201, body: phien(khung, { display_name: "Từ lệnh đăng nhập" }) };
      }
      return daDangNhap ? { status: 200, body: phien(khung, { display_name: "Từ lần đọc phiên" }) } : chuaDangNhap;
    });
    await screen.findByText("nội dung riêng");
    expect(screen.getByText("Từ lần đọc phiên", { exact: false })).toBeTruthy();
    expect(screen.queryByText("Từ lệnh đăng nhập", { exact: false })).toBeNull();
    expect(lenhGhi(goi)).toEqual([{ method: "POST", path: "/sessions", body: { identifier, password, tai_quay } }]);
    expect(goi.at(-1)?.path).toBe("/sessions/current");
    expect(replace).not.toHaveBeenCalled();
  });

  it.each(cacKhung)("khác vai ở $khung ⇒ kết thúc phiên trước khi đăng nhập đúng một lần", async ({ khung, identifier, password, tai_quay }) => {
    let hienTai: Session | null = phien(khung === "/chu-quan" ? "/tram" : "/chu-quan");
    const goi = voiBackend(<StrictMode><KhungTheoVai khung={khung}>nội dung riêng</KhungTheoVai></StrictMode>, (g) => {
      if (g.path === "/sessions/current/end") { hienTai = null; return { status: 200, body: {} }; }
      if (g.path === "/sessions") { hienTai = phien(khung); return { status: 201, body: hienTai }; }
      return hienTai ? { status: 200, body: hienTai } : chuaDangNhap;
    });
    await screen.findByText("nội dung riêng");
    expect(lenhGhi(goi)).toEqual([
      { method: "POST", path: "/sessions/current/end", body: undefined },
      { method: "POST", path: "/sessions", body: { identifier, password, tai_quay } },
    ]);
    expect(replace).not.toHaveBeenCalled();
  });

  it.each(["401", "khác vai"])("%s + đăng nhập bị từ chối ⇒ lời lỗi, gợi ý tạo tài khoản và link; đọc lại không thử thêm", async (truongHop) => {
    let hienTai = truongHop === "khác vai" ? phien("/chu-quan") : null;
    const goi = voiBackend(<><DocLaiPhien /><KhungTheoVai khung="/quay">nội dung riêng</KhungTheoVai></>, (g) => {
      if (g.path === "/sessions/current/end") { hienTai = null; return { status: 200, body: {} }; }
      if (g.path === "/sessions") return { status: 401, body: { code: "login_failed" } };
      return hienTai ? { status: 200, body: hienTai } : chuaDangNhap;
    });
    const loi = await screen.findByRole("alert");
    expect(loi.textContent).toContain("Sai số điện thoại, Gmail hoặc mật khẩu.");
    expect(loi.textContent).toContain("make tai-khoan-dev");
    expect(screen.getByRole("link", { name: "Tới trang đăng nhập" }).getAttribute("href")).toBe("/nhan-vien/dang-nhap");
    const soLanDoc = goi.filter((g) => g.method === "GET").length;
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại phiên" }));
    await waitFor(() => expect(goi.filter((g) => g.method === "GET").length).toBeGreaterThan(soLanDoc));
    expect(goi.filter((g) => g.path === "/sessions")).toHaveLength(1);
    expect(goi.filter((g) => g.path === "/sessions/current/end")).toHaveLength(truongHop === "khác vai" ? 1 : 0);
    expect(screen.queryByText("nội dung riêng")).toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });

  it("kết thúc phiên bị từ chối ⇒ báo lỗi, không đăng nhập tiếp hay tự thử lại", async () => {
    const goi = voiBackend(<KhungTheoVai khung="/quay">nội dung riêng</KhungTheoVai>, (g) =>
      g.path === "/sessions/current/end" ? { status: 403, body: { code: "cross_origin_write" } } : { status: 200, body: phien("/chu-quan") });
    expect((await screen.findByRole("alert")).textContent).toContain("Yêu cầu không đến từ trang của quán nên bị chặn.");
    expect(lenhGhi(goi).map((g) => g.path)).toEqual(["/sessions/current/end"]);
    expect(screen.queryByText("nội dung riêng")).toBeNull();
  });

  it("phiên đã đúng khung ⇒ không đăng nhập hay đăng xuất tự động", async () => {
    const goi = voiBackend(<KhungTheoVai khung="/quay">nội dung riêng</KhungTheoVai>, () => ({ status: 200, body: phien("/quay") }));
    await screen.findByText("nội dung riêng");
    expect(lenhGhi(goi)).toEqual([]);
  });

  it("phiên khác khung nhưng phải đổi mật khẩu ⇒ ưu tiên /doi-mat-khau", async () => {
    const goi = voiBackend(<KhungTheoVai khung="/quay">nội dung riêng</KhungTheoVai>, () => ({ status: 200, body: phien("/chu-quan", { must_change_password: true }) }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/doi-mat-khau"));
    expect(lenhGhi(goi)).toEqual([]);
    expect(screen.queryByText("nội dung riêng")).toBeNull();
  });

  it("tài khoản thử phải đổi mật khẩu ⇒ /doi-mat-khau sau khi đọc lại phiên", async () => {
    let daDangNhap = false;
    const goi = voiBackend(<KhungTheoVai khung="/quay">nội dung riêng</KhungTheoVai>, (g) => {
      if (g.path === "/sessions") { daDangNhap = true; return { status: 201, body: phien("/quay", { must_change_password: true }) }; }
      return daDangNhap ? { status: 200, body: phien("/quay", { must_change_password: true }) } : chuaDangNhap;
    });
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/doi-mat-khau"));
    expect(lenhGhi(goi)).toHaveLength(1);
  });

  it("lỗi đọc phiên không phải 401 ⇒ báo lỗi, không tự đăng nhập", async () => {
    const goi = voiBackend(<KhungTheoVai khung="/quay">nội dung riêng</KhungTheoVai>, () => ({ status: 403, body: { code: "cross_origin_write" } }));
    await screen.findByRole("alert");
    expect(lenhGhi(goi)).toEqual([]);
  });

  it.each(["tab khác", "nút đăng xuất"])("%s kết thúc phiên ⇒ về /nhan-vien/dang-nhap, không tự vào lại", async (cach) => {
    let hienTai: Session | null = phien("/quay");
    const goi = voiBackend(<KhungTheoVai khung="/quay">nội dung riêng</KhungTheoVai>, (g) => {
      if (g.path === "/sessions/current/end") { hienTai = null; return { status: 200, body: {} }; }
      return hienTai ? { status: 200, body: hienTai } : chuaDangNhap;
    });
    await screen.findByText("nội dung riêng");
    if (cach === "tab khác") {
      hienTai = null;
      const kenh = new BroadcastChannel("banhcuon-phien");
      await act(async () => kenh.postMessage({ loai: "doi-phien", tab: "tab-khac" }));
      kenh.close();
    } else {
      fireEvent.click(screen.getByRole("button", { name: "Đăng xuất" }));
    }
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/nhan-vien/dang-nhap"));
    await waitFor(() => expect(screen.queryByText("nội dung riêng")).toBeNull());
    expect(goi.filter((g) => g.path === "/sessions")).toHaveLength(0);
  });
});

describe("vào nhanh trên trang đăng nhập", () => {
  it.each(cacKhung)("nút $nhan gửi đúng tài khoản và chuyển tới $khung", async ({ khung, nhan, identifier, password, tai_quay }) => {
    const goi = voiBackend(<FormDangNhap />, () => ({ status: 201, body: phien(khung) }));
    expect(screen.getByRole("region", { name: "Vào nhanh khi dev" }).textContent).toContain("chỉ có khi chạy dev");
    expect(screen.getByLabelText("Số điện thoại hoặc Gmail")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: nhan }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith(khung));
    expect(goi).toEqual([{ method: "POST", path: "/sessions", body: { identifier, password, tai_quay } }]);
  });

  it("vào nhanh vẫn theo sauDangNhap khi phải đổi mật khẩu", async () => {
    voiBackend(<FormDangNhap />, () => ({ status: 201, body: phien("/quay", { must_change_password: true }) }));
    fireEvent.click(screen.getByRole("button", { name: "Quầy" }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/doi-mat-khau"));
  });

  it("vào nhanh bị từ chối ⇒ báo lỗi tiếng Việt, không chuyển trang", async () => {
    const goi = voiBackend(<FormDangNhap />, () => ({ status: 401, body: { code: "login_failed" } }));
    fireEvent.click(screen.getByRole("button", { name: "Quầy" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Sai số điện thoại, Gmail hoặc mật khẩu.");
    expect(goi).toHaveLength(1);
    expect(replace).not.toHaveBeenCalled();
  });

  it.each(["0", undefined])("cờ %s ⇒ không render khối vào nhanh", (co) => {
    vi.stubEnv("NEXT_PUBLIC_DEV_VAO_THANG", co);
    voiBackend(<FormDangNhap />, () => ({ status: 500 }));
    expect(screen.queryByRole("region", { name: "Vào nhanh khi dev" })).toBeNull();
    expect(screen.getByRole("button", { name: "Đăng nhập" })).toBeTruthy();
  });
});
