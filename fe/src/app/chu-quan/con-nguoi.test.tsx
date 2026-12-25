// TQ3-04: *Con người* (ai đến, ai hẹn, ai nghỉ) và *Thời tiết* trên Quản lý hôm nay. Nguồn lỗi không thành *chưa tick*; máy chỉ đếm, không chấm điểm.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ConNguoi } from "./_components/con-nguoi";
import { ThoiTietNgay } from "./_components/thoi-tiet-ngay";
import { cong, congNgay, congNguoi, dem, hen, HET_GIO, LOI, mo, nghi, nhanSu, soKy, tongKet, tongQuan, troi, viec } from "./tong-quan.test-utils";

afterEach(cleanup);
const chu = (e: Element) => e.textContent;
const khoi = (name = "Con người") => screen.findByRole("region", { name });
const bangNguoi = (k: HTMLElement) => within(within(k).getByRole("table", { name: "Người làm hôm nay" }));
/** Mỗi dòng của bảng: [người, đến, về, tiền công]. */
const dong = (k: HTMLElement) => bangNguoi(k).getAllByRole("row").filter((r) => r.closest("tbody")).map((r) => [...r.children].map(chu));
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

  it("mỗi người một dòng: vai, giờ đến, giờ về, giờ hẹn, tiền công gợi ý hay điều còn thiếu", async () => {
    mo(<ConNguoi />);
    const k = await khoi();
    await waitFor(() => expect(dong(k)).toEqual([
      ["Chị LanNgười đứng quầy", "05:24hẹn 05:30", "Chưa về", "196.000 đtạm tính35.000 đ/giờ"],
      ["Anh HùngNgười tráng bánh", "Có đi làm", "Chưa về", "Chưa tínhchưa ghi giờ đến, chưa có giờ về35.000 đ/giờ"],
      ["Chị MaiNgười gấp bánh", "Báo nghỉ", "–", "–"], ["Cô HoaChưa có vai", "Chưa tickhẹn 05:45", "–", "–"],
    ]));
  });

  it("ô công đã huỷ, tin giờ đến bị thay, báo nghỉ đã huỷ hay của ngày khác đều không tính", async () => {
    mo(<ConNguoi />, {
      "/attendance-days": { attendance_days: [cong(2, "2026-10-18T22:24:00Z", { cancelled_at: "2026-10-19T00:00:00Z" })] },
      "/arrival-notices": { arrival_notices: [hen(2, "2026-10-18T22:30:00Z", { replaced_at: "2026-10-18T11:00:00Z" })] },
      "/leave-notices": { leave_notices: [nghi(4, undefined, { cancelled_at: "2026-10-18T11:00:00Z" }), nghi(5, "2026-10-20")] },
    });
    const k = await khoi();
    await waitFor(() => expect(dong(k).map((o) => o[1])).toEqual(Array(4).fill("Chưa tick")));
  });

  it("chấm công lỗi: cột nói chưa đọc được, không suy chưa tick; giờ hẹn vẫn bày", async () => {
    mo(<ConNguoi />, { "/attendance-days": LOI });
    const k = await khoi();
    expect((await within(k).findByRole("alert")).textContent).toBe("Không đọc được chấm công.");
    await waitFor(() => expect(dong(k)[0].slice(1, 3)).toEqual(["Chưa đọc được cônghẹn 05:30", "Chưa đọc được"]));
    expect(within(k).queryByText("Chưa tick")).toBeNull();
  });

  it("danh sách người lỗi: nói chưa đọc được, không nói chưa có người làm", async () => {
    mo(<ConNguoi />, { "/staff-profiles": LOI });
    const k = await khoi();
    expect((await within(k).findByRole("alert")).textContent).toContain("Chưa đọc được danh sách người làm.");
    expect(within(k).queryByText("Chưa có người làm.")).toBeNull();
  });
});

describe("TQ3-22 — tiền công gợi ý và giờ về", () => {
  const nguoi = (p: Parameters<typeof congNguoi>[2]) => congNgay([congNguoi(2, "Chị Lan", { hourly_rate_vnd: 35000, ...p })], { suggested_total_vnd: 203000 });
  it("đã về và đã điền: giờ về thật, số đã điền thắng số gợi ý; số tuần nói rõ là cả tuần", async () => {
    const lanVe = { "/attendance-days": { attendance_days: [cong(2, "2026-10-18T22:24:00Z", { left_at: "2026-10-19T04:12:00Z" })] },
      "/arrival-notices": { arrival_notices: [hen(2, "2026-10-18T22:30:00Z", { leave_at: "2026-10-19T04:00:00Z" })] } };
    for (const [period_kind, nhan] of [["ngay", "đã điền"], ["tuan", "đã điền cả tuần"]] as const) {
      mo(<ConNguoi />, { ...lanVe, "/day-wages/2026-10-19": nguoi({ suggested_wage_vnd: 203000,
        recorded_wage: { wage_entry_id: 1, period_kind, period_date: "2026-10-19", amount_vnd: 210000 } }) });
      const k = await khoi();
      await waitFor(() => expect(dong(k)[0].slice(1)).toEqual(["05:24hẹn 05:30", "11:12hẹn 11:00", `210.000 đ${nhan}35.000 đ/giờ`]));
      cleanup();
    }
  });
  it("dòng tổng là số backend, nói rõ còn ai chưa tính; câu dẫn nói chủ quán điền số", async () => {
    mo(<ConNguoi />);
    const k = await khoi();
    expect(chu((await within(k).findByRole("rowheader", { name: /Tổng gợi ý hôm nay/ })).closest("tr")!)).toBe("Tổng gợi ý hôm naychưa gồm 1 người chưa tính được196.000 đ");
    expect(within(k).getByText(/Máy gợi ý từ giờ làm, chủ quán điền số\.[^]*tạm tính tới giờ hẹn về/)).toBeTruthy();
    expect(within(k).queryByRole("link", { name: "Điền tiền công hôm nay" })).toBeNull();
    cleanup();
    mo(<ConNguoi />, { "/owner-overview": tongQuan({ read_at: HET_GIO }) });
    expect((await screen.findByRole("link", { name: "Điền tiền công hôm nay" })).getAttribute("href")).toBe("#tra-luong");
  });
  it("cửa tiền công lỗi: nói chưa đọc được, không hiện 0 đồng; công vẫn bày", async () => {
    mo(<ConNguoi />, { "/day-wages/2026-10-19": LOI });
    const k = await khoi();
    expect((await within(k).findByRole("alert")).textContent).toBe("Không đọc được tiền công gợi ý.");
    await waitFor(() => expect(dong(k)[0].slice(1)).toEqual(["05:24hẹn 05:30", "Chưa về", "Chưa đọc được"]));
    expect(within(k).queryByText(/Tổng gợi ý/)).toBeNull();
  });
  it("ngăn: bốn mốc so với giờ hẹn, thời gian làm, mức, gợi ý; làm thêm lấy số backend", async () => {
    mo(<ConNguoi />, { "/day-wages/2026-10-19": nguoi({ arrive_at: "2026-10-18T22:30:00Z", arrived_at: "2026-10-18T22:24:00Z",
      leave_at: "2026-10-19T04:00:00Z", left_at: "2026-10-19T04:12:00Z", worked_minutes: 348, overtime_minutes: 12, suggested_wage_vnd: 203000 }) });
    fireEvent.click(await screen.findByRole("button", { name: NUT }));
    const ngan = within(await screen.findByRole("dialog", { name: "Giờ làm và việc từng người" }));
    const bang = within(await ngan.findByRole("table", { name: "Giờ của Chị Lan" }));
    expect(bang.getAllByRole("row").slice(1).map(chu)).toEqual(["Đến05:3005:24sớm 6 phút", "Về11:0011:12làm thêm 12 phút"]);
    const so = ngan.getByRole("list", { name: "Tiền công và việc của Chị Lan" });
    expect(within(so).getAllByRole("listitem").map(chu).slice(0, 3)).toEqual(["Đã làm5 giờ 48 phút", "Mức mỗi giờ35.000 đ", "Tiền công gợi ý203.000 đ"]);
  });
});

const NUT = "Giờ làm và việc của từng người";
describe("ngăn Giờ làm và việc từng người — phần việc", () => {
  const ky = tongKet({ current: soKy({ staff: [nhanSu(5, { display_name: "Cô Hoa", deliveries: 8 }), nhanSu(2, { display_name: "Chị Lan", counter_orders: 41 })] }) });
  it("thứ tự backend, việc xong trên việc hạn hôm nay, đơn ở quầy, lần giao; không xếp hạng; đóng thì focus về nút", async () => {
    mo(<ConNguoi />, { "/owner-period-summary": ky,
      "/assigned-tasks": { assigned_tasks: [viec(1, 5, "Cô Hoa", true), viec(2, 5, "Cô Hoa", false), viec(3, 5, "Cô Hoa", false, "2026-10-20T03:00:00Z"), viec(4, 3, "Anh Hùng", true)] } });
    const nut = await screen.findByRole("button", { name: NUT });
    nut.focus();
    fireEvent.click(nut);
    const ngan = await screen.findByRole("dialog", { name: "Giờ làm và việc từng người" });
    const the = () => [...within(ngan).getByRole("list", { name: "Giờ làm và việc từng người" }).children].map((li) => [li.querySelector("h3")!.textContent, li.querySelector("ul > li:last-child")!.textContent]);
    await waitFor(() => expect(the()).toEqual([
      ["Cô Hoa", "Việc giao0 đơn ghi ở quầy, 8 lần đi giaoXong 1/2 việc"], ["Chị Lan", "Việc giao41 đơn ghi ở quầy, 0 lần đi giaoKhông có việc hạn hôm nay"], ["Anh Hùng", "Việc giaoXong 1/1 việc"],
    ]));
    expect(chu(ngan)).toContain("Máy chỉ đếm giờ và việc, không chấm điểm.");
    expect(chu(ngan)).not.toMatch(/hạng|giỏi|kém/i);
    expect(within(ngan).getByRole("link", { name: "Đặt mức mỗi giờ ở Nhân viên" }).getAttribute("href")).toBe("/chu-quan/nhan-vien");
    fireEvent.click(within(ngan).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(document.activeElement).toBe(nut));
  });

  it("việc giao lỗi: nói chưa đọc được, không thành không có việc", async () => {
    mo(<ConNguoi />, { "/owner-period-summary": ky, "/assigned-tasks": LOI });
    fireEvent.click(await screen.findByRole("button", { name: NUT }));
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
