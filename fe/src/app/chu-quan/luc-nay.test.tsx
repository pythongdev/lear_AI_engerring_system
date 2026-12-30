// TQ3-01, HNG-05 — phần *Bàn đang ăn* của khối *Bán hàng*: bàn đang ăn, bàn đợi lâu, đơn hẹn giờ, ngăn ba tab; và ngăn *Số tối thiểu* của phần *Đã bán*. Các ca của bốn thẻ số và ba danh
// sách gập cũ (P4A-02, TQG-03, TQG-04) dời về đây. Giữ: nguồn lỗi không thành 0, bản cũ kèm mốc, một lần bấm một lời gửi, field vào ô.
import { focusManager } from "@tanstack/react-query";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DongNgay } from "./_components/cuoi-buoi";
import { DoanhThuNgay } from "./_components/doanh-thu-ngay";
import { BanBoQuen, LucNay, demThieu, loaiThu, soDoBan } from "./_components/luc-nay";
import { bang, dem, donHen, hang, HET_GIO, LOI, mo, phien, thu, tongQuan } from "./tong-quan.test-utils";

beforeEach(() => focusManager.setFocused(undefined));
afterEach(() => { cleanup(); focusManager.setFocused(undefined); vi.useRealTimers(); });

const khoi = () => screen.findByRole("region", { name: /bàn đang ăn/i });
const moNgan = async (tab?: string) => {
  fireEvent.click(await screen.findByRole("button", { name: "Món cần làm và từng bàn" }));
  const ngan = await screen.findByRole("dialog", { name: "Món cần làm và từng bàn" });
  if (tab) fireEvent.click(within(ngan).getByRole("button", { name: tab }));
  return ngan;
};
const dong = (goc: HTMLElement, ten: string) => within(within(goc).getByRole("list", { name: ten })).getAllByRole("listitem").map((li) => li.textContent);

describe("phép đếm trên số backend trả", () => {
  it("xếp loại bằng cotVanHanh; thứ lạ giữ tên đã chụp, không bị bỏ", () => {
    expect(loaiThu(thu("Bánh cuốn", 1, { nhan: "Thịt + mộc nhĩ" }))).toMatchObject({ nhom: "banh", ten: "Bánh mộc nhĩ" });
    expect(loaiThu(thu("Bánh cuốn", 1, { nhan: "Thịt", extra_filling: true }))).toMatchObject({ nhom: "banh", ten: "Bánh thịt nhiều nhân" });
    // SMN-18: chủ quán đổi tên một nhân thì bánh ấy vẫn là bánh.
    expect(loaiThu(thu("Bánh cuốn", 1, { nhan: "Thịt băm" }))).toMatchObject({ nhom: "banh", ten: "Bánh cuốn Thịt băm" });
    expect(loaiThu(thu("Trứng Vàng", 1))).toMatchObject({ nhom: "trung", ten: "Trứng vàng" });
    expect(loaiThu(thu("Giò", 1))).toMatchObject({ nhom: "gio", ten: "Giò" });
    expect(loaiThu(thu("Món đổi tên", 1))).toMatchObject({ nhom: "khac", ten: "Món đổi tên" });
    expect(demThieu(bang().sessions)).toEqual({ banh: 7, trung: 2, gio: 1, khac: 1 });
  });
  it("sơ đồ: bàn ghép là hai ô cùng trạng thái, theo mã bàn", () => {
    expect(soDoBan(bang()).map((b) => [b.label, b.trangThai])).toEqual([
      ["1", "trong"], ["2", "du"], ["3", "trong"], ["4", "thieu"], ["5", "thieu"], ["7", "chua-goi"], ["9", "thieu"],
    ]);
  });
});

const phienDau = bang().sessions[0];
const luat = (rule_code: string, p: object) => ({ rule_code, params: { people: [], tables: [], dates: [], order_count: null, usual_orders: null, worker_count: null, minimum_workers: null, quiet_from: null, ...p } });
const deXuat = (...proposals: unknown[]) => ({ sale_date: "2026-10-19", read_at: HET_GIO, proposals });

describe("phần Bàn đang ăn", () => {
  it("đang bán: bàn đang ăn đếm đủ bàn ghép trên tổng số bàn, kèm bánh còn thiếu; món khác ở tóm tắt khối", async () => {
    mo(<LucNay />);
    const k = await khoi();
    expect(await within(k).findByRole("heading", { name: "5 bàn đang ăn, thiếu 7 bánh" })).toBeTruthy();
    expect(within(k).getByText("Trong 7 bàn của quán")).toBeTruthy();
    const banDo = within(within(k).getByRole("list", { name: "Sơ đồ bàn" })).getAllByRole("listitem");
    expect(banDo.map((li) => li.querySelector(".sr-only")?.textContent)).toEqual([
      "Bàn 01: trống", "Bàn 02: đã ra đủ", "Bàn 03: trống", "Bàn 04: còn thiếu món", "Bàn 05: còn thiếu món",
      "Bàn 07: chưa gọi món", "Bàn 09: còn thiếu món",
    ]);
  });

  it("HNG-05 A2: bàn đợi lâu đúng danh sách và số phút N7 trả, kể cả bàn mới đợi 3 phút; thiếu món gì lấy ở bảng bàn; đơn hẹn giờ và câu N4 ở ngay phần", async () => {
    mo(<LucNay />, { "/owner-day-proposals": deXuat(
      luat("N7", { tables: [{ table_session_id: phienDau.table_session_id, table_labels: phienDau.tables.map((t) => t.label), waiting_minutes: 3 }, { table_session_id: 999, table_labels: ["12"], waiting_minutes: 14 }] }),
      luat("N4", { order_count: 2, quiet_from: "09:30" })), "/counter/queue": hang([donHen(31)]) });
    const k = await khoi();
    expect(await within(k).findByRole("list", { name: "Bàn đợi lâu" })).toBeTruthy();
    expect(dong(k, "Bàn đợi lâu")).toEqual([expect.stringMatching(/^Bàn .*(Thiếu \d|Còn thiếu món).*3 phút$/), "Bàn 12Còn thiếu món14 phút"]);
    expect((await within(k).findByRole("list", { name: "Đơn hẹn giờ" })).textContent).toBe("Web giao hàng · đơn 312 Suất giò09:15");
    expect(within(k).getByText("Cho một người đi giao từ 09:30")).toBeTruthy();
    expect(within(k).getByRole("link", { name: "Mở Vận hành" }).getAttribute("href")).toBe("/chu-quan/van-hanh");
  });

  it("đề xuất đọc lỗi: nói chưa đọc được bàn nào đợi lâu; hàng chờ lỗi: nói chưa đọc được đơn hẹn giờ", async () => {
    mo(<LucNay />, { "/owner-day-proposals": LOI, "/counter/queue": LOI });
    expect(await screen.findByText("Chưa đọc được bàn nào đợi lâu.")).toBeTruthy();
    expect(await screen.findByText("Chưa đọc được đơn hẹn giờ.")).toBeTruthy();
  });

  it("hết giờ, không còn phiên: một câu, không bày số 0; còn phiên thì vẫn bày bàn ấy", async () => {
    mo(<LucNay />, { "/owner-overview": tongQuan({ read_at: HET_GIO, missing_portions: { status: "available", read_at: HET_GIO, rows: [] } }), "/service-board": bang({ sessions: [], read_at: HET_GIO }) });
    expect(await screen.findByText("Không còn bàn nào đang ăn, bếp không còn món nào phải làm.")).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Sơ đồ bàn" })).toBeNull();
    cleanup();
    mo(<LucNay />, { "/owner-overview": tongQuan({ read_at: HET_GIO }), "/service-board": bang({ read_at: HET_GIO }) });
    expect(await screen.findByRole("list", { name: "Sơ đồ bàn" })).toBeTruthy();
    expect(screen.queryByText(/Không còn bàn nào/)).toBeNull();
  });

  it("đang bán mà bảng rỗng: 0 trên tổng số bàn, không câu hết giờ", async () => {
    mo(<LucNay />, { "/service-board": bang({ sessions: [] }) });
    expect(await screen.findByText("Trong 2 bàn của quán")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Không có bàn đang ăn" })).toBeTruthy();
  });

  it("bảng phục vụ lỗi: nói chưa đọc được, không thành 0 bàn; phần thiếu của nguồn kia vẫn bày", async () => {
    mo(<LucNay />, { "/service-board": LOI });
    expect((await screen.findByRole("alert")).textContent).toContain("Chưa đọc được tình hình bàn");
    expect(screen.queryByRole("list", { name: "Sơ đồ bàn" })).toBeNull();
    expect(screen.queryByText(/0 bàn|Không có bàn/)).toBeNull();
    expect(await screen.findByText(/^Khách tại quán còn thiếu/)).toBeTruthy();
  });

  it("đọc lại lỗi: giữ bản cũ của từng nguồn kèm mốc", async () => {
    let hong = false;
    const tra = (body: unknown) => () => hong ? LOI : { status: 200, body };
    mo(<LucNay />, { "/service-board": tra(bang()), "/owner-overview": tra(tongQuan()) });
    await screen.findByRole("list", { name: "Sơ đồ bàn" });
    await screen.findByText(/^Đơn giao, đến lấy, đặt trước còn thiếu/);
    hong = true;
    act(() => { focusManager.setFocused(false); focusManager.setFocused(true); });
    await waitFor(() => expect(screen.getAllByRole("alert")).toHaveLength(2));
    expect(screen.getAllByRole("alert").map((a) => a.textContent)).toEqual([
      "Không đọc được tình hình bàn mới. Đang hiện bản đọc lúc 08:40.",
      "Không đọc được phần của đơn giao hàng mới. Đang hiện bản đọc lúc 08:40 của ngày bán 19/10/2026.",
    ]);
    expect(screen.getByRole("list", { name: "Sơ đồ bàn" })).toBeTruthy();
  });
});

describe("ngăn Món cần làm và từng bàn", () => {
  it("Món cần làm: mỗi loại một dòng kèm bàn nào thiếu mấy; dưới là món khách đặt chưa ra đủ và phần đã ra tại quán", async () => {
    mo(<LucNay />);
    const ngan = await moNgan();
    expect(dong(ngan, "Món cần làm")).toEqual([
      "Bánh thịtBàn 04 + 05: 4, Bàn 09: 15", "Trứng táiBàn 04 + 05: 22", "Bánh chayBàn 04 + 05: 22", "GiòBàn 04 + 05: 11", "Nước chấmBàn 04 + 05: 11",
    ]);
    expect(dong(ngan, "Khách đặt chưa ra đủ")).toEqual(["Suất trứng chínKhách đặt 8, đã ra 3"]);
    expect(dong(ngan, "Đã ra · tại quán")).toEqual(["Bánh cuốn thịt12"]);
    expect(within(ngan).getByRole("link", { name: "Mở Vận hành" }).getAttribute("href")).toBe("/chu-quan/van-hanh");
  });

  it("Từng bàn: chờ lâu nhất trước, giờ gọi, số phút theo read_at, thiếu gì; bàn chưa gọi đứng cuối", async () => {
    mo(<LucNay />);
    const ngan = await moNgan("Từng bàn");
    expect(within(ngan).getByRole("button", { name: "Từng bàn", pressed: true })).toBeTruthy();
    expect(dong(ngan, "Từng bàn")).toEqual([
      "Bàn 09Gọi 08:05, 35 phút trước. Thiếu 1 bánh thịtCòn thiếu",
      "Bàn 02Gọi 08:12, 28 phút trướcĐã ra đủ",
      "Bàn 04 + 05Gọi 08:20, 20 phút trước. Thiếu 4 bánh thịt, 2 bánh chay, 2 trứng tái, 1 giò, 1 nước chấmCòn thiếu",
      "Bàn 07Chưa có đơn nào được duyệt",
    ]);
  });

  it("Đơn hẹn giờ: theo giờ hẹn, đơn không hẹn đứng cuối; dưới là phần đã ra và còn thiếu của đơn giao hàng", async () => {
    mo(<LucNay />, { "/counter/queue": hang([
      donHen(33, { customer_needed_at: null, channel_code: "pickup" }),
      donHen(32, { customer_needed_at: "2026-10-19T02:30:00Z", channel_code: "phone_preorder", status: "delivering" }), donHen(31),
    ]) });
    const ngan = await moNgan("Đơn hẹn giờ");
    expect(await within(ngan).findByRole("list", { name: "Đơn hẹn giờ" })).toBeTruthy();
    expect(dong(ngan, "Đơn hẹn giờ")).toEqual([
      "Web giao hàng · đơn 312 Suất giò09:15", "Đặt trước qua điện thoại · đơn 322 Suất giò · đang đi giao09:30", "Web đến lấy · đơn 332 Suất giòChưa hẹn giờ",
    ]);
    expect(dong(ngan, "Giao hàng · đã ra")).toEqual(["Bánh cuốn thịt3"]);
    expect(dong(ngan, "Giao hàng · còn thiếu")).toEqual(["Bánh cuốn trứng2"]);
  });

  it("hàng chờ lỗi: tab Đơn hẹn giờ nói chưa đọc được, không nói không có đơn", async () => {
    mo(<LucNay />, { "/counter/queue": LOI });
    const ngan = await moNgan("Đơn hẹn giờ");
    expect(await within(ngan).findByText("Chưa đọc được đơn hẹn giờ.")).toBeTruthy();
    expect(within(ngan).queryByText(/Không có đơn hẹn giờ/)).toBeNull();
  });

  it("đóng ngăn thì focus về đúng nút đã mở", async () => {
    mo(<LucNay />, { "/service-board": bang({ sessions: [phien(1, [2], [thu("Giò", 1)])] }) });
    const nut = await screen.findByRole("button", { name: "Món cần làm và từng bàn" });
    nut.focus();
    fireEvent.click(nut);
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(document.activeElement).toBe(nut));
  });
});

describe("tiến độ và ngăn Số tối thiểu", () => {
  const moForm = async () => {
    fireEvent.click(await screen.findByRole("button", { name: /Bánh và trứng đã ra|Tiến độ bán/ }));
    return screen.findByRole("dialog", { name: "Số tối thiểu" });
  };

  it("thanh tiến độ nêu hai số backend, không vượt 100%", async () => {
    mo(<DoanhThuNgay />, { "/owner-overview": tongQuan({ sales_progress: { status: "available", name: "Tiến độ bán", served_banh: 250, minimum_banh: 200 } }) });
    expect(await screen.findByText("Bánh và trứng đã ra: 250 / 200")).toBeTruthy();
    const thanh = screen.getByRole("img", { name: "Đã ra 250 trên 200 bánh và trứng" });
    expect((thanh.firstElementChild as HTMLElement).style.width).toBe("100%");
  });

  it("chưa nhập số tối thiểu: nói đúng lý do backend trả, không bày số nào", async () => {
    mo(<DoanhThuNgay />, { "/owner-overview": tongQuan({ sales_progress: { status: "unavailable", name: "Tiến độ bán", reason: "daily_minimum_missing" } }) });
    expect(await screen.findByText("Chưa nhập số tối thiểu của ngày")).toBeTruthy();
    expect(screen.queryByText(/đã ra:/)).toBeNull();
    expect(within(await moForm()).getByLabelText("Số bánh tối thiểu")).toBeTruthy();
  });

  it("ô điền sẵn số đã nhập, vùng chạm ≥ 44 px", async () => {
    mo(<DoanhThuNgay />);
    const ngan = await moForm();
    const o = (nhan: string) => within(ngan).getByLabelText(nhan) as HTMLInputElement;
    expect([o("Số bánh tối thiểu").value, o("Số người tối thiểu").value]).toEqual(["200", "5"]);
    for (const e of [o("Số bánh tối thiểu"), o("Số người tối thiểu"), within(ngan).getByRole("button", { name: "Lưu số tối thiểu" })]) {
      expect(e.classList.contains("min-h-11")).toBe(true);
    }
  });

  it("một PUT tới ngày bán backend trả, bấm hai lần vẫn một lần gửi, rồi đọc lại số của ngày", async () => {
    const goi = mo(<DoanhThuNgay />, { "PUT /daily-minimums/2026-10-19": { sale_date: "2026-10-19", minimum_banh: 300, minimum_workers: 6, person_id: 1, created_at: "2026-10-19T06:30:00Z" } });
    const ngan = await moForm();
    fireEvent.change(within(ngan).getByLabelText("Số bánh tối thiểu"), { target: { value: "300" } });
    fireEvent.change(within(ngan).getByLabelText("Số người tối thiểu"), { target: { value: "6" } });
    const form = within(ngan).getByRole("form", { name: "Số tối thiểu của ngày" }) as HTMLFormElement;
    act(() => { form.requestSubmit(); form.requestSubmit(); });
    await waitFor(() => expect(dem(goi, "/owner-overview")).toHaveLength(2));
    expect(goi.filter((g) => g.method === "PUT")).toEqual([
      { method: "PUT", path: "/daily-minimums/2026-10-19", body: { minimum_banh: 300, minimum_workers: 6 } },
    ]);
  });

  it("backend từ chối kèm field: chữ lỗi gắn đúng ô, không đọc lại", async () => {
    const goi = mo(<DoanhThuNgay />, { "PUT /daily-minimums/2026-10-19": () => ({ status: 400, body: { code: "invalid_request", field: "minimum_workers" } }) });
    const ngan = await moForm();
    fireEvent.click(within(ngan).getByRole("button", { name: "Lưu số tối thiểu" }));
    const o = within(ngan).getByLabelText("Số người tối thiểu");
    await waitFor(() => expect(o.getAttribute("aria-invalid")).toBe("true"));
    const loi = (o.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent ?? "");
    expect(loi).toContain("Dữ liệu chưa hợp lệ. Hãy nhập số nguyên từ 1 trở lên.");
    expect(dem(goi, "/owner-overview")).toHaveLength(1);
  });

  it("mất phản hồi: báo chưa rõ kết quả, không gửi lại ngầm", async () => {
    const goi = mo(<DoanhThuNgay />, { "PUT /daily-minimums/2026-10-19": () => { throw new TypeError("offline"); } });
    const ngan = await moForm();
    fireEvent.click(within(ngan).getByRole("button", { name: "Lưu số tối thiểu" }));
    expect(await within(ngan).findByText(/Chưa rõ kết quả lưu/)).toBeTruthy();
    expect(goi.filter((g) => g.method === "PUT")).toHaveLength(1);
  });
});

describe("VDB-04 — bàn bỏ quên từ hôm trước", () => {
  const CU = "2026-10-15T06:11:00Z";
  const coQuen = () => bang({ sessions: [...bang().sessions, phien(20, [3], [thu("Bánh cuốn", 5, { nhan: "Mộc nhĩ" }), thu("Trứng tái", 1)], CU)], empty_tables: [{ dining_table_id: 1, label: "1" }] });
  it("A2, A3: dòng đỏ dẫn tới đúng thẻ ở Vận hành; 6 cái của nó không vào số thiếu; không còn ở Bàn đợi lâu", async () => {
    mo(<><BanBoQuen /><LucNay /></>, { "/service-board": coQuen(), "/owner-day-proposals": deXuat(luat("N7", { tables: [{ table_session_id: 20, table_labels: ["3"], waiting_minutes: 5549 }] })) });
    const k = await khoi();
    expect(await within(k).findByRole("heading", { name: /thiếu 7 bánh$/ })).toBeTruthy();
    const dongDo = screen.getByRole("link", { name: /^Bàn 03 còn mở từ 15\/10/ });
    expect(dongDo.getAttribute("href")).toBe("/chu-quan/van-hanh#vh-ban-20");
    expect(dongDo.textContent).toContain("Chưa cộng 6 cái của Bàn 03, mở từ 15/10.");
    expect(within(k).queryByRole("list", { name: "Bàn đợi lâu" })).toBeNull();
    const ngan = await moNgan();
    expect(ngan.textContent).toContain("Chưa cộng 6 cái của Bàn 03"); expect(ngan.textContent).not.toMatch(/mộc nhĩ/i);
  });
  it("A6: Đóng ngày nhắc còn mấy bàn chưa đóng, đếm đủ bàn ghép; hết bàn thì thôi nhắc", async () => {
    mo(<DongNgay />);
    expect((await screen.findByRole("link", { name: "Còn 5 bàn chưa đóng" })).getAttribute("href")).toBe("/chu-quan/van-hanh");
    cleanup(); mo(<DongNgay />, { "/service-board": bang({ sessions: [] }) });
    await screen.findByRole("list", { name: "Các bước đóng ngày" });
    expect(screen.queryByRole("link", { name: /bàn chưa đóng/ })).toBeNull();
  });
});
