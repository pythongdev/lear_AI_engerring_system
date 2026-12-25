// TQ3-04, HNG-04: phần *Có mặt* (ai đến, ai hẹn, ai nghỉ), phần *Tiền công* và *Thời tiết* trên Quản lý hôm nay. Nguồn lỗi không thành *chưa tick*; máy chỉ đếm, không chấm điểm.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CoMat } from "./_components/con-nguoi";
import { TienCongNgay } from "./_components/tien-cong-ngay";
import { ThoiTietNgay } from "./_components/thoi-tiet-ngay";
import { cong, congNgay, congNguoi, dem, hen, HET_GIO, LOI, mo, nghi, nhanSu, soKy, tongKet, tongQuan, troi, viec } from "./tong-quan.test-utils";

afterEach(cleanup);
const chu = (e: Element) => e.textContent;
const khoi = (name: string | RegExp = /^Có mặt/) => screen.findByRole("region", { name });
/** Mỗi hàng của *Có mặt*: [tên, vai và nhãn; giờ hẹn; chữ bên phải hay ô tick]. */
const hang = (k: HTMLElement) => [...within(k).getByRole("list", { name: "Người làm hôm nay" }).children].map((li) => {
  const [ten, gio] = li.querySelectorAll("p");
  return [chu(ten), chu(gio), chu(li.firstElementChild!.children[1] ?? li.lastElementChild!)];
});
const goc = tongQuan().shortages;
const tienCong = (moO = false) => <TienCongNgay ngay="2026-10-19" moO={moO} />;
const SO = { "/wage-book": { from: "2026-10-19", to: "2026-10-19", people: [{ person_id: 2, display_name: "Chị Lan", pay_rhythm: "theo_ngay" }, { person_id: 3, display_name: "Anh Hùng", pay_rhythm: "theo_ngay" }], entries: [], read_at: HET_GIO } };

describe("phần Có mặt", () => {
  it("câu POS khai giữ hai con số của backend; chưa có số tối thiểu thì chỉ nói số khai", async () => {
    mo(<CoMat />);
    expect(await within(await khoi()).findByText("POS khai 3 người, số tối thiểu 5.")).toBeTruthy();
    cleanup();
    mo(<CoMat />, { "/owner-overview": tongQuan({ shortages: { ...goc, workers: { status: "unavailable", name: "Thiếu người", reason: "daily_minimum_missing" } } }) });
    expect(await within(await khoi()).findByText("POS khai 3 người.")).toBeTruthy();
  });

  it("mỗi người một hàng: vai, giờ hẹn, xác nhận, giờ đến và lệch; người báo nghỉ có nhãn mà vẫn tick được", async () => {
    mo(<CoMat />);
    const k = await khoi();
    await waitFor(() => expect(hang(k)).toEqual([
      ["Chị LanNgười đứng quầy", expect.stringMatching(/^Hẹn 05:30, /), "Đến 05:24sớm 6 phút"],
      ["Anh HùngNgười tráng bánh", "Chưa gửi giờ đến", "Có đi làmchưa ghi giờ đến"],
      ["Chị MaiNgười gấp bánhBáo nghỉ", "Chưa gửi giờ đến", "Có đi làm"],
      ["Cô HoaChưa có vai", expect.stringMatching(/^Hẹn 05:45, /), expect.stringContaining("Có đi làm")],
    ]));
    fireEvent.click(within(k).getByRole("checkbox", { name: "Tick có đi làm Chị Mai hôm nay" }));
    expect(await within(k).findByRole("form", { name: /^Tick có đi làm Chị Mai/ })).toBeTruthy();
  });

  it("ô công đã huỷ, tin giờ đến bị thay, báo nghỉ đã huỷ hay của ngày khác đều không tính", async () => {
    mo(<CoMat />, {
      "/attendance-days": { attendance_days: [cong(2, "2026-10-18T22:24:00Z", { cancelled_at: "2026-10-19T00:00:00Z" })] },
      "/arrival-notices": { arrival_notices: [hen(2, "2026-10-18T22:30:00Z", { replaced_at: "2026-10-18T11:00:00Z" })] },
      "/leave-notices": { leave_notices: [nghi(4, undefined, { cancelled_at: "2026-10-18T11:00:00Z" }), nghi(5, "2026-10-20")] },
    });
    const k = await khoi();
    await waitFor(() => expect(hang(k).map((o) => o.slice(1))).toEqual(Array(4).fill(["Chưa gửi giờ đến", "Có đi làm"])));
    expect(within(k).queryByText("Báo nghỉ")).toBeNull();
  });

  it("chấm công lỗi: nói chưa đọc được, không suy chưa tick, không bày ô tick; giờ hẹn vẫn bày", async () => {
    mo(<CoMat />, { "/attendance-days": LOI });
    const k = await khoi();
    expect((await within(k).findByRole("alert")).textContent).toBe("Không đọc được chấm công.");
    await waitFor(() => expect(hang(k)[0].slice(1)).toEqual([expect.stringMatching(/^Hẹn 05:30, /), "Chưa đọc được công"]));
    expect(within(k).queryByRole("checkbox")).toBeNull();
    expect(chu(k)).not.toMatch(/[Cc]hưa tick/);
  });

  it("giờ hẹn lỗi: nói chưa đọc được giờ hẹn, không nói chưa gửi", async () => {
    mo(<CoMat />, { "/arrival-notices": LOI });
    const k = await khoi();
    await waitFor(() => expect(hang(k).map((h) => h[1])).toEqual(Array(4).fill("Chưa đọc được giờ hẹn")));
  });

  it("danh sách người lỗi: nói chưa đọc được, không nói chưa có người làm", async () => {
    mo(<CoMat />, { "/staff-profiles": LOI });
    const k = await khoi();
    expect((await within(k).findByRole("alert")).textContent).toContain("Chưa đọc được danh sách người làm.");
    expect(within(k).queryByText("Chưa có người làm.")).toBeNull();
  });
});

describe("TQ3-22 — phần Tiền công: số gợi ý và giờ về", () => {
  const nguoi = (p: Parameters<typeof congNguoi>[2]) => congNgay([congNguoi(2, "Chị Lan", { hourly_rate_vnd: 35000, ...p })], { suggested_total_vnd: 203000 });
  const cua = async (ten: string) => (await screen.findByRole("list", { name: "Tiền công từng người" })).querySelectorAll(":scope > li").values().find((li) => chu(li)!.includes(ten))!;
  it("đã điền: số đã điền thắng số gợi ý; số tuần nói rõ là cả tuần", async () => {
    for (const [period_kind, nhan] of [["ngay", "Đã điền "], ["tuan", "Đã điền cả tuần "]] as const) {
      mo(tienCong(), { ...SO, "/day-wages/2026-10-19": nguoi({ suggested_wage_vnd: 203000, recorded_wage: { wage_entry_id: 1, period_kind, period_date: "2026-10-19", amount_vnd: 210000 } }) });
      await waitFor(async () => expect(chu(await cua("Chị Lan"))).toContain(`${nhan}210.000`));
      expect(chu(await cua("Chị Lan"))).not.toContain("Gợi ý");
      cleanup();
    }
  });
  it("dòng tổng là số backend, nói rõ còn ai chưa tính; câu dẫn nói chủ quán điền số", async () => {
    mo(tienCong(), SO);
    const k = await khoi("Tiền công");
    await waitFor(() => expect(chu(k.querySelector("[data-tong]")!)!.replace(/\s?đ$/, "")).toBe("Tổng gợi ý hôm naychưa gồm 1 người chưa tính được196.000"));
    expect(within(k).getByText(/Máy gợi ý từ giờ làm, chủ quán điền số\.[^]*tạm tính tới giờ hẹn về/)).toBeTruthy();
    expect(chu(await cua("Anh Hùng"))).toContain("Chưa gợi ý được: chưa ghi giờ đến, chưa có giờ về.");
  });
  it("cửa gợi ý lỗi: nói chưa đọc được, không hiện 0 đồng; vẫn điền được", async () => {
    mo(tienCong(true), { ...SO, "/day-wages/2026-10-19": LOI });
    const k = await khoi("Tiền công");
    expect(chu(await within(k).findByRole("alert"))).toBe("Chưa đọc được tiền công gợi ý. Vẫn điền số được.");
    expect(within(k).queryByText(/Tổng gợi ý|Gợi ý/)).toBeNull();
    expect(chu(k)).not.toMatch(/(^|\D)0\s?đ/);
    expect(await within(k).findAllByRole("textbox")).toHaveLength(2);
  });
  it("ngăn: bốn mốc so với giờ hẹn, thời gian làm, mức, gợi ý; làm thêm lấy số backend", async () => {
    mo(tienCong(), { ...SO, "/day-wages/2026-10-19": nguoi({ arrive_at: "2026-10-18T22:30:00Z", arrived_at: "2026-10-18T22:24:00Z",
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
    mo(tienCong(), { ...SO, "/owner-period-summary": ky,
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
    mo(tienCong(), { ...SO, "/owner-period-summary": ky, "/assigned-tasks": LOI });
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
