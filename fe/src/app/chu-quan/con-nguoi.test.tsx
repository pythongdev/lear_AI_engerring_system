// TQ3-04: *Con người* (ai đến, ai hẹn, ai nghỉ) và *Thời tiết* trên Quản lý hôm nay. Nguồn lỗi không thành *chưa tick*; máy chỉ đếm, không chấm điểm.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ConNguoi } from "./_components/con-nguoi";
import { ThoiTietNgay } from "./_components/thoi-tiet-ngay";
import { cong, dem, hen, LOI, mo, nghi, nhanSu, soKy, tongKet, tongQuan, troi, viec } from "./tong-quan.test-utils";

afterEach(cleanup);
const chu = (e: Element) => e.textContent;
const khoi = (name = "Con người") => screen.findByRole("region", { name });
const dong = (k: HTMLElement) => within(within(k).getByRole("list", { name: "Người làm hôm nay" })).getAllByRole("listitem").map(chu);
const goc = tongQuan().shortages;

describe("khối Con người", () => {
  it("nhãn theo số POS khai của backend, không đếm người đã tick; giữ hai con số khai và tối thiểu", async () => {
    mo(<ConNguoi />);
    const k = await khoi();
    expect(await within(k).findByText("Thiếu 2 người")).toBeTruthy();
    expect(within(k).getByText("POS khai 3 người, số tối thiểu 5.")).toBeTruthy();
    cleanup();
    mo(<ConNguoi />, { "/owner-overview": tongQuan({ shortages: { ...goc, workers: { status: "available", name: "Thiếu người", worker_count: 3, minimum_workers: 3, short: false, missing_workers: 0 } } }) });
    expect(await screen.findByText("Đủ 3 người")).toBeTruthy();
  });

  it.each([["workers_present_missing", "POS chưa khai số người đang làm"], ["daily_minimum_missing", "Chưa nhập số tối thiểu của ngày"]] as const)(
    "chưa có số (%s): nói đúng lý do, không nói đủ hay thiếu", async (reason, cau) => {
      mo(<ConNguoi />, { "/owner-overview": tongQuan({ shortages: { ...goc, workers: { status: "unavailable", name: "Thiếu người", reason } } }) });
      const k = await khoi();
      expect(await within(k).findByText(cau)).toBeTruthy();
      expect(within(k).queryByText(/^(Đủ|Thiếu) \d/)).toBeNull();
    });

  it("mỗi người một dòng: vai, giờ đến, có đi làm không ghi giờ, báo nghỉ, chưa tick, giờ hẹn", async () => {
    mo(<ConNguoi />);
    const k = await khoi();
    await waitFor(() => expect(dong(k)).toEqual([
      "Chị LanNgười đứng quầyĐến 05:24hẹn 05:30", "Anh HùngNgười tráng bánhCó đi làm", "Chị MaiNgười gấp bánhBáo nghỉ", "Cô HoaChưa có vaiChưa tickhẹn 05:45",
    ]));
  });

  it("ô công đã huỷ, tin giờ đến bị thay, báo nghỉ đã huỷ hay của ngày khác đều không tính", async () => {
    mo(<ConNguoi />, {
      "/attendance-days": { attendance_days: [cong(2, "2026-10-18T22:24:00Z", { cancelled_at: "2026-10-19T00:00:00Z" })] },
      "/arrival-notices": { arrival_notices: [hen(2, "2026-10-18T22:30:00Z", { replaced_at: "2026-10-18T11:00:00Z" })] },
      "/leave-notices": { leave_notices: [nghi(4, undefined, { cancelled_at: "2026-10-18T11:00:00Z" }), nghi(5, "2026-10-20")] },
    });
    const k = await khoi();
    await waitFor(() => expect(dong(k).map((t) => t?.match(/(Đến|Chưa tick|Báo nghỉ|hẹn).*$/)?.[0])).toEqual(Array(4).fill("Chưa tick")));
  });

  it("chấm công lỗi: cột nói chưa đọc được, không suy chưa tick; giờ hẹn vẫn bày", async () => {
    mo(<ConNguoi />, { "/attendance-days": LOI });
    const k = await khoi();
    expect((await within(k).findByRole("alert")).textContent).toBe("Không đọc được chấm công.");
    await waitFor(() => expect(dong(k)[0]).toBe("Chị LanNgười đứng quầyChưa đọc được cônghẹn 05:30"));
    expect(within(k).queryByText("Chưa tick")).toBeNull();
  });

  it("danh sách người lỗi: nói chưa đọc được, không nói chưa có người làm", async () => {
    mo(<ConNguoi />, { "/staff-profiles": LOI });
    const k = await khoi();
    expect((await within(k).findByRole("alert")).textContent).toContain("Chưa đọc được danh sách người làm.");
    expect(within(k).queryByText("Chưa có người làm.")).toBeNull();
  });
});

describe("ngăn Việc từng người đã làm", () => {
  const ky = tongKet({ current: soKy({ staff: [nhanSu(5, { display_name: "Cô Hoa", deliveries: 8 }), nhanSu(2, { display_name: "Chị Lan", counter_orders: 41 })] }) });
  it("thứ tự backend, việc xong trên việc hạn hôm nay, đơn ở quầy, lần giao; không xếp hạng; đóng thì focus về nút", async () => {
    mo(<ConNguoi />, { "/owner-period-summary": ky,
      "/assigned-tasks": { assigned_tasks: [viec(1, 5, "Cô Hoa", true), viec(2, 5, "Cô Hoa", false), viec(3, 5, "Cô Hoa", false, "2026-10-20T03:00:00Z"), viec(4, 3, "Anh Hùng", true)] } });
    const nut = await screen.findByRole("button", { name: "Việc từng người đã làm" });
    nut.focus();
    fireEvent.click(nut);
    const ngan = await screen.findByRole("dialog", { name: "Việc từng người đã làm" });
    await waitFor(() => expect(within(within(ngan).getByRole("list", { name: "Việc từng người" })).getAllByRole("listitem").map(chu)).toEqual([
      "Cô Hoa0 đơn ghi ở quầy, 8 lần đi giaoXong 1/2 việc", "Chị Lan41 đơn ghi ở quầy, 0 lần đi giaoKhông có việc hạn hôm nay", "Anh HùngXong 1/1 việc",
    ]));
    expect(chu(ngan)).toContain("Máy chỉ đếm, không chấm điểm.");
    expect(chu(ngan)).not.toMatch(/hạng|giỏi|kém/i);
    expect(within(ngan).getByRole("link", { name: "Mở Nhân viên" }).getAttribute("href")).toBe("/chu-quan/nhan-vien");
    fireEvent.click(within(ngan).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(document.activeElement).toBe(nut));
  });

  it("việc giao lỗi: nói chưa đọc được, không thành không có việc", async () => {
    mo(<ConNguoi />, { "/owner-period-summary": ky, "/assigned-tasks": LOI });
    fireEvent.click(await screen.findByRole("button", { name: "Việc từng người đã làm" }));
    const ngan = await screen.findByRole("dialog");
    expect(await within(ngan).findByText(/Chưa đọc được việc giao/)).toBeTruthy();
    expect(within(ngan).queryByText("Không có việc hạn hôm nay")).toBeNull();
  });
});

describe("khối Thời tiết", () => {
  it("hôm nay chỉ đọc; ngày mai mở ngăn, tick nhiều ô, bấm hai lần một PUT cho ngày mai rồi đọc lại", async () => {
    let daGhi = false;
    const goi = mo(<ThoiTietNgay />, {
      "/weather-days/2026-10-20": () => ({ status: 200, body: troi("2026-10-20", daGhi ? ["nang", "gio_to"] : null) }),
      "PUT /weather-days/2026-10-20": () => { daGhi = true; return { status: 200, body: troi("2026-10-20", ["nang", "gio_to"]).weather_day }; },
    });
    const k = await khoi("Thời tiết");
    const nay = await within(k).findByRole("group", { name: "Thời tiết hôm nay" });
    await waitFor(() => expect(chu(nay)).toBe("Hôm nayMưaMưa nhẹ buổi sáng"));
    expect(within(nay).queryByRole("button")).toBeNull();
    const nut = await within(k).findByRole("button", { name: /Ngày mai.*Chưa ghi.*Ghi thời tiết/ });
    nut.focus();
    fireEvent.click(nut);
    const ngan = await screen.findByRole("dialog", { name: "Thời tiết ngày mai" });
    expect(within(ngan).getByText("Thứ Ba, 20/10/2026")).toBeTruthy();
    fireEvent.click(within(ngan).getByRole("checkbox", { name: "Gió to" }));
    fireEvent.click(within(ngan).getByRole("checkbox", { name: "Nắng" }));
    const luu = within(ngan).getByRole("button", { name: "Lưu" });
    fireEvent.click(luu);
    fireEvent.click(luu);
    expect(await within(ngan).findByText(/Đã ghi thời tiết ngày/)).toBeTruthy();
    expect(dem(goi, "/weather-days/2026-10-20", "PUT").map((g) => g.body)).toEqual([{ codes: ["nang", "gio_to"], note: null }]);
    fireEvent.click(within(ngan).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(document.activeElement).toBe(nut));
    expect(chu(nut)).toBe("Ngày maiNắng, Gió toChạm để sửa");
  });

  it("nguồn lỗi: nói chưa đọc được, không nói chưa ghi", async () => {
    mo(<ThoiTietNgay />, { "/weather-days/2026-10-19": LOI });
    const k = await khoi("Thời tiết");
    expect(await within(k).findByRole("alert")).toBeTruthy();
    expect(chu(within(k).getByRole("group", { name: "Thời tiết hôm nay" }))).toBe("Hôm nayChưa đọc được");
  });
});
