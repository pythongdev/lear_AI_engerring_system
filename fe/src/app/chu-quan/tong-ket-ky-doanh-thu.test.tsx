// TQ-10: phép phần trăm duy nhất trên tiền ở trình duyệt (ADR-149 điểm 3). TQ-14, TKY-16: phần *Số người từng ngày* của khối *Con người* trên Tổng kết.
import { cleanup, fireEvent, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { chuPhanTram, phanTramDoi } from "./_components/phan-tram-doi";
import { conNguoiTrong, moKy, vungKhoi } from "./tong-ket/khoi-ky.test-utils";
import { nhanSu, soKy, tongKet } from "./tong-quan.test-utils";

let thamSo = "";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/chu-quan/tong-ket", useSearchParams: () => new URLSearchParams(thamSo) }));
beforeEach(() => { thamSo = "ky=tuan&ngay=2026-10-16"; });
afterEach(cleanup);

describe("phanTramDoi — ADR-149 điểm 3", () => {
  it("giảm, tăng, nửa xa 0, không đổi, không so khi kỳ trước <= 0", () => {
    expect(phanTramDoi(900, 1000)).toBe(-10);
    expect(phanTramDoi(1005, 1000)).toBe(1);
    expect(phanTramDoi(995, 1000)).toBe(-1);
    expect(phanTramDoi(1000, 1000)).toBe(0);
    expect(phanTramDoi(-500, 1000)).toBe(-150);
    expect(phanTramDoi(1000, 0)).toBeNull();
    expect(phanTramDoi(5, -3)).toBeNull();
    // Rà độc lập TQ-13: số lớn không lệch qua số thực; nửa xa 0 ở cả hai chiều.
    expect(phanTramDoi(460500000000921, 100000000000200)).toBe(361);
    expect(phanTramDoi(-2605, 1000)).toBe(-361);
    expect(phanTramDoi(Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER - 1)).toBe(0);
    expect(chuPhanTram(900, 1000)).toBe("giảm 10%");
    expect(chuPhanTram(1005, 1000)).toBe("tăng 1%");
    expect(chuPhanTram(1000, 1000)).toBe("không đổi");
    expect(chuPhanTram(1000, 0)).toBe("Kỳ trước không có doanh thu để so");
  });
});

const luat = (rule_code: "R4" | "R5", dates: string[]) => ({ rule_code, params: { group_codes: [], supply_item_ids: [], dates } });
const SO = tongKet({
  current: soKy({ people: 2, work_days: 5, orders_per_person: "2.5", revenue_per_work_day_vnd: 246_800, staff: [nhanSu(4, { display_name: "Chị Hoa", counter_orders: 9 })] }),
  staffing_days: [
    { sale_date: "2026-10-12", minimum_workers: 3, declared_workers: 2 },
    // Cố ý: khai < tối thiểu nhưng R4 không nêu ⇒ màn không tự đánh dấu.
    { sale_date: "2026-10-13", minimum_workers: 4, declared_workers: 1 },
    { sale_date: "2026-10-14", minimum_workers: null, declared_workers: null },
  ],
  proposals: [luat("R4", ["2026-10-12"]), luat("R5", ["2026-10-14"])],
});
/** Khối *Con người* chưa bán ngày nào: phần này vẫn phải có. */
const nguoi = conNguoiTrong;
const moPhan = async () => {
  const k = await vungKhoi("Con người");
  fireEvent.click(k.getByRole("button", { name: "Hiện Con người" }));
  fireEvent.click(await k.findByRole("button", { name: "Hiện Số người từng ngày" }));
  return within(k.getByRole("region", { name: "Số người từng ngày" }));
};

describe("TKY-16 — Số người từng ngày trên Tổng kết", () => {
  it("nguyên số backend, null có chữ, đánh dấu đúng ngày R4 · R5 nêu, ngày dẫn sang sổ của nó; có cả khi kỳ chưa có hoá đơn; không tên ai", async () => {
    const goi = moKy({ people: nguoi({ sale_days: 0 }), "/owner-period-summary": SO });
    const k = await vungKhoi("Con người");
    expect(await k.findByText("1 ngày khai ít hơn số tối thiểu, 1 ngày chưa đặt số tối thiểu")).toBeTruthy();
    const p = await moPhan(), bang = within(await p.findByRole("table", { name: "Số người từng ngày" }));
    expect(bang.getAllByRole("row").map((r) => Array.from(r.children).map((c) => c.textContent))).toEqual([
      ["Ngày", "Số tối thiểu", "Số người quầy khai", "Đề xuất"], [expect.stringMatching(/12\/10$/), "3", "2", "Khai ít hơn số tối thiểu"],
      [expect.stringMatching(/13\/10$/), "4", "1", ""], [expect.stringMatching(/14\/10$/), "Chưa đặt", "Chưa khai", "Chưa đặt số tối thiểu"],
    ]);
    expect(bang.getAllByRole("link")[1].getAttribute("href")).toBe("/chu-quan/tong-ket?ngay=2026-10-13");
    expect(within(p.getByRole("list", { name: "Cả quán trong kỳ" })).getAllByRole("listitem").map((x) => x.textContent!.replace(/\u00a0/g, " "))).toEqual([
      "Người đã đi làm5 ngày công2 người", "Đơn mỗi người2,5", "Tiền mỗi ngày côngTiền bán chia ngày công246.800 đ"]);
    expect(document.body.textContent).not.toContain("Chị Hoa");
    expect(goi.filter((g) => g.startsWith("/owner-period-summary"))).toEqual(["/owner-period-summary?period=week"]);
  });

  it("null thì Chưa tính được; chưa có ngày nào thì có chữ, không bày bảng", async () => {
    moKy({ people: nguoi({ sale_days: 0 }), "/owner-period-summary": tongKet() });
    const p = await moPhan();
    expect(await p.findByText("Kỳ này chưa có ngày nào.")).toBeTruthy();
    expect(p.queryByRole("table")).toBeNull();
    expect(p.getAllByText("Chưa tính được")).toHaveLength(2);
  });

  it("cửa ấy lỗi thì phần nói chưa đọc được và có nút đọc lại", async () => {
    let hong = true;
    moKy({ people: nguoi({ sale_days: 0 }), "/owner-period-summary": () => hong ? { status: 500, body: { code: "internal_error" } } : { status: 200, body: SO } });
    expect(await (await vungKhoi("Con người")).findByText("Chưa đọc được số người từng ngày")).toBeTruthy();
    const p = await moPhan(); hong = false;
    // Lượt đọc lúc phần vừa dựng có thể còn chạy; nút khoá tới khi nó xong.
    await waitFor(() => expect(p.getByRole<HTMLButtonElement>("button", { name: "Đọc lại" }).disabled).toBe(false));
    fireEvent.click(p.getByRole("button", { name: "Đọc lại" }));
    expect(await p.findByRole("table")).toBeTruthy();
  });

  it.each([["tuần đã qua", "ky=tuan&ngay=2026-10-07", { from: "2026-10-05", to: "2026-10-11", end: "2026-10-11" }], ["năm", "ky=nam&ngay=2026-10-16", { code: "year" as const, from: "2026-01-01", end: "2026-12-31" }]])("%s: không bày và không gọi, vì cửa chỉ tính kỳ đang chạy", async (_ten, url, ky) => {
    thamSo = url;
    const goi = moKy({ people: nguoi({ ...ky, sale_days: 0 }), "/owner-period-summary": SO });
    const k = await vungKhoi("Con người");
    await k.findAllByText("Kỳ này chưa có hoá đơn nào", { exact: false });
    expect(k.queryByText("Số người từng ngày")).toBeNull();
    expect(goi.some((g) => g.startsWith("/owner-period-summary"))).toBe(false);
  });
});
