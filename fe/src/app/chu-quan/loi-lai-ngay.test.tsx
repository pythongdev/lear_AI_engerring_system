// TQ3-23 A1–A4: *Tiền nguyên liệu* và *Lời lãi trong ngày*. Số mẫu cố ý không khớp phép cộng, nên màn tự cộng hay tự chia là đỏ.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ApiProvider } from "@/lib/api/provider";

import { LoiLaiNgay } from "./_components/loi-lai-ngay";
import { cuoiThangTruoc } from "./_components/du-lieu-loi-lai";
import { NguyenLieuNgay } from "./_components/nguyen-lieu-ngay";
import { TienNguyenLieu } from "./_components/tien-nguyen-lieu";
import { dongLai, duLieuMau, HET_GIO, khoanThang, loiLai, LOI, mo, NGAY, thuNgay } from "./tong-quan.test-utils";

afterEach(cleanup);
const chu = (e: Element) => e.textContent;
const LAI = `/sale-days/${NGAY}/profit`;
const khoi = async () => within(await screen.findByRole("region", { name: "Lời lãi trong ngày" }));
const dongKhoan = async () => within(await screen.findByRole("list", { name: "Mỗi khoản chiếm bao nhiêu phần trăm tiền bán" })).getAllByRole("listitem").map(chu);
const moNgan = async (nut: RegExp | string, ten: string) => {
  const b = await screen.findByRole("button", { name: nut }); b.focus(); fireEvent.click(b);
  return { b, n: within(await screen.findByRole("dialog", { name: ten })) };
};

describe("Lời lãi trong ngày", () => {
  it("lãi: nói bằng chữ, từng khoản có tên, tiền, phần trăm backend; tạm tính thì nói; không có thưởng thì không có dòng thưởng", async () => {
    mo(<LoiLaiNgay />);
    const k = await khoi();
    expect(await k.findByText("Lãi tới 08:40")).toBeTruthy();
    expect(k.getByText("Đã bán 4.000.000 đ, đủ bù 2.500.001 đ tiền chi của cả ngày.")).toBeTruthy();
    expect(k.getByText("Tạm tính")).toBeTruthy();
    expect(await dongKhoan()).toEqual(["Nguyên liệu dùng cả ngày1.200.000 đ, tạm tính31%Xem", "Tiền công 1 người900.000 đ, tạm tính22%Xem",
      "Khoản trả theo tháng100.000 đ, tạm tính3%", "Xăng xe, Quảng cáo300.000 đ8%", "Lãi1.499.998 đ36%"]);
    expect(k.getByText(/Khoản tháng chưa có hoá đơn thì tạm theo tháng 9\./)).toBeTruthy();
    expect(k.queryByRole("note")).toBeNull();
    expect(k.queryByRole("link", { name: "Ghi lượng đã dùng hôm nay" })).toBeNull();
  });

  it("lỗ: nói lỗ, số dương kèm chữ, còn phải bán bao nhiêu; không có dòng Lãi", async () => {
    mo(<LoiLaiNgay />, { [LAI]: loiLai({ read_at: HET_GIO, revenue_vnd: 1_000_000, profit_vnd: -321_000, profit_percent: -32, status: "final" }) });
    const k = await khoi();
    expect(await k.findByText("Lỗ hôm nay")).toBeTruthy();
    expect(k.getByText("321.000 đ")).toBeTruthy();
    expect(k.getByText("Bán 1.000.000 đ, chi 2.500.001 đ. Cần bán thêm 321.000 đ mới đủ tiền chi.")).toBeTruthy();
    expect(k.getByText("Đủ số")).toBeTruthy();
    expect((await dongKhoan()).some((d) => d?.startsWith("Lãi"))).toBe(false);
    expect(k.getByRole("link", { name: "Ghi lượng đã dùng hôm nay" }).getAttribute("href")).toBe("/chu-quan/khoan-chi");
  });

  it("thiếu số: nói lãi đang cao hơn thật và thiếu của ai; khoản chưa có số không thành 0 đồng", async () => {
    mo(<LoiLaiNgay />, { [LAI]: loiLai({ status: "missing", lines: [dongLai("supplies", 500_000, 12, "missing", ["Giò", "Hành"]), dongLai("wages", null, null, "missing", ["Cô Hoa"]),
      dongLai("monthly_expenses", 0, 0), dongLai("other_expenses", 0, 0), dongLai("holiday_bonuses", 20_000, 1)], other_expenses: [],
      holiday_bonuses: [{ holiday_bonus_id: 1, worker_name: "Chị Lan", amount_vnd: 20_000, total_vnd: 600_000, paid_date: "2026-10-01", spread_days: 30 }] }) });
    const k = await khoi();
    expect(chu(await k.findByRole("note"))).toBe("Lãi này đang cao hơn thật, vì chưa trừ được:giá hoặc lượng dùng của Giò, Hànhgiờ làm hoặc mức giờ của Cô Hoa");
    expect(k.getByText("Còn thiếu số")).toBeTruthy();
    const d = await dongKhoan();
    expect(d[1]).toBe("Tiền công 1 ngườiChưa tính được, còn thiếu số–Xem");
    expect(d[3]).toBe("Chi khác0 đ0%");
    expect(d[4]).toBe("Tiền thưởng20.000 đ1%");
    const { n } = await moNgan(/^Tiền thưởng/, "Chi khác và tiền thưởng");
    expect(n.getAllByRole("listitem").map(chu)).toEqual(["Thưởng Chị Lanphần hôm nay của 600.000 đ, trả ngày 01/10/2026, chia 30 ngày20.000 đ"]);
  });

  it("thiếu số mà đang lỗ: nói lỗ thật còn nhiều hơn", async () => {
    mo(<LoiLaiNgay />, { [LAI]: loiLai({ status: "missing", profit_vnd: -1, profit_percent: -1, lines: [dongLai("supplies", null, null, "missing", ["Giò"])] }) });
    expect(chu(await (await khoi()).findByRole("note"))).toContain("Lỗ thật còn nhiều hơn số này");
  });

  it("thiếu nhiều tên: bày ba tên và số còn lại, không dồn cả danh sách lên mặt trang", async () => {
    mo(<LoiLaiNgay />, { [LAI]: loiLai({ status: "missing", lines: [dongLai("supplies", 500_000, 12, "missing", ["Giò", "Hành", "Gạo", "Ớt", "Quất"])] }) });
    expect(chu(await (await khoi()).findByRole("note"))).toBe("Lãi này đang cao hơn thật, vì chưa trừ được:giá hoặc lượng dùng của Giò, Hành, Gạo và 2 tên khác");
  });

  it("khoản mua chưa ghi là thứ gì: nói tên mục, số tiền, chưa trừ và sửa ở đâu; không nói lãi cao hơn thật", async () => {
    mo(<LoiLaiNgay />, { [LAI]: loiLai({ supplies: { ...loiLai().supplies, unassigned_purchases: [{ expense_id: 9, category_name: "Rau", amount_vnd: 500_000 }] } }) });
    const k = await khoi(), CAU = "Có khoản mua chưa ghi là thứ gì:Rau 500.000 đKhoản này không trừ vào lãi, vì nguyên liệu chỉ trừ theo lượng đã dùng; tiền đã mua cũng chưa gồm nó. Ở Khoản chi, sửa khoản và chọn thứ đã mua; mục chưa có thứ nào thì thêm thứ trước.";
    expect(chu(await k.findByRole("note"))).toBe(CAU);
    cleanup();
    mo(<TienNguyenLieu ngay={NGAY} />, { [LAI]: loiLai({ supplies: { ...loiLai().supplies, unassigned_purchases: [{ expense_id: 9, category_name: "Rau", amount_vnd: 500_000 }] } }) });
    const { n } = await moNgan("Tiền và phần trăm từng thứ", "Tiền nguyên liệu");
    expect(chu(n.getByRole("note"))).toBe(CAU);
    expect(n.getByRole("link", { name: "Mở Khoản chi" }).getAttribute("href")).toBe("/chu-quan/khoan-chi");
  });

  it("chưa bán đồng nào: phần trăm là dấu gạch và nói vì sao", async () => {
    mo(<LoiLaiNgay />, { [LAI]: loiLai({ revenue_vnd: 0, profit_vnd: -100, profit_percent: null, lines: [dongLai("supplies", 100, null)] }) });
    expect(await (await khoi()).findByText(/Chưa có tiền bán nên chưa tính phần trăm\./)).toBeTruthy();
    expect(await dongKhoan()).toEqual(["Nguyên liệu dùng cả ngày100 đ–Xem"]);
  });

  it("đọc lỗi: nói chưa đọc được, không hiện số 0", async () => {
    mo(<LoiLaiNgay />, { [LAI]: LOI });
    const k = await khoi();
    expect(chu(await k.findByRole("alert"))).toContain("Chưa đọc được lời lãi.");
    expect(k.queryByText(/0 đ/)).toBeNull();
  });

  it("HNG-06 A2: nguyên liệu và tiền công dẫn tới chỗ làm, không mở ngăn; ngăn chi khác bày phần của ngày và cả khoản; đóng thì focus về dòng", async () => {
    mo(<LoiLaiNgay />);
    const { b, n } = await moNgan(/^Xăng xe, Quảng cáo/, "Chi khác và tiền thưởng");
    expect(n.getAllByRole("listitem").map(chu)).toEqual(["Xăng xe50.000 đ", "Quảng cáo: Tờ rơiphần hôm nay của 1.000.000 đ, trả ngày 18/10/2026, chia 4 ngày250.000 đ"]);
    fireEvent.click(n.getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(document.activeElement).toBe(b));
    expect(screen.queryByRole("button", { name: /^(Tiền công|Nguyên liệu)/ })).toBeNull();
    expect(["Nguyên liệu dùng cả ngày", "Tiền công 1 người"].map((t) => screen.getByRole("link", { name: new RegExp(`^${t}.*Xem$`) }).getAttribute("href"))).toEqual(["#nl-tien", "#ng-cong"]);
  });
});

describe("ngăn Khoản trả theo tháng", () => {
  it("tháng này và tháng trước đọc riêng; mỗi dòng nói đã ghi hoá đơn, tạm theo tháng trước hay chưa có số", async () => {
    const ngayHoi: (string | null)[] = [];
    render(<ApiProvider fetch={async (req: Request) => {
      const u = new URL(req.url), k = u.pathname.replace(/^\/api/, "");
      if (k === "/monthly-expenses") ngayHoi.push(u.searchParams.get("date"));
      const than = k === LAI ? loiLai() : k === "/owner-overview" ? duLieuMau()[k] : k === "/monthly-expenses" ? khoanThang(NGAY, [
        { expense_category_id: 1, name: "Điện", status: "billed", month_vnd: 3_000_000, day_vnd: 96_775 }, { expense_category_id: 2, name: "Nước", status: "previous_month", month_vnd: 100_001, day_vnd: 3_226 },
        { expense_category_id: 3, name: "Wifi", status: "missing", month_vnd: null, day_vnd: null }], { missing_count: 1 }) : undefined;
      return new Response(JSON.stringify(than ?? { code: "internal_error" }), { status: than ? 200 : 500, headers: { "content-type": "application/json" } });
    }}><LoiLaiNgay /></ApiProvider>);
    const { n } = await moNgan(/^Khoản trả theo tháng/, "Khoản trả theo tháng");
    expect((await n.findAllByRole("row")).slice(1).map(chu)).toEqual(["Điệnđã ghi hoá đơn96.775 đ3.000.000 đ", "Nướctạm theo tháng 93.226 đ100.001 đ", "Wifichưa có số––", "Tổng100.002 đ3.100.001 đ"]);
    expect(n.getByText("Tổng chưa gồm 1 khoản chưa có số.")).toBeTruthy();
    expect(n.getByText("Tháng 10 có 31 ngày. Ghi hoá đơn tháng 10 thì mọi ngày trong tháng tính lại theo số thật.")).toBeTruthy();
    fireEvent.click(n.getByRole("button", { name: "Tháng 9" }));
    await waitFor(() => expect(ngayHoi).toEqual([NGAY, "2026-09-30"]));
  });
  // TKY-04, ADR-187 điểm 1 và 2: tiền thuê nhà, công chủ quán là khoản trả theo tháng như điện, nước.
  it("tiền thuê nhà và công chủ quán là hai dòng của ngăn, tên theo chủ quán đặt", async () => {
    mo(<LoiLaiNgay />, { "/monthly-expenses": khoanThang(NGAY, [{ expense_category_id: 7, name: "Tiền thuê nhà", status: "billed", month_vnd: 9_000_000, day_vnd: 290_322 },
      { expense_category_id: 8, name: "Công chủ quán", status: "previous_month", month_vnd: 12_000_000, day_vnd: 387_096 }]) });
    const { n } = await moNgan(/^Khoản trả theo tháng/, "Khoản trả theo tháng");
    expect((await n.findAllByRole("row")).slice(1, 3).map(chu)).toEqual(["Tiền thuê nhàđã ghi hoá đơn290.322 đ9.000.000 đ", "Công chủ quántạm theo tháng 9387.096 đ12.000.000 đ"]);
    expect(document.body.textContent).not.toMatch(/Điện, nước/);
  });
  it("chưa có loại nào trả theo tháng thì chỉ chỗ bật", async () => {
    mo(<LoiLaiNgay />);
    const { n } = await moNgan(/^Khoản trả theo tháng/, "Khoản trả theo tháng");
    expect(await n.findByText(/Chưa có mục chi nào trả theo tháng/)).toBeTruthy();
  });
  it.each([["2026-10-19", "2026-09-30"], ["2026-03-31", "2026-02-28"], ["2028-03-01", "2028-02-29"], ["2026-01-05", "2025-12-31"]])("cuối tháng trước của %s là %s", (a, b) => expect(cuoiThangTruoc(a)).toBe(b));
});

describe("Tiền nguyên liệu hôm nay", () => {
  const vung = async () => within(await screen.findByRole("region", { name: "Tiền nguyên liệu hôm nay" }));
  it("đã mua, dùng cả ngày, năm thứ tốn tiền nhất theo thứ tự backend", async () => {
    mo(<TienNguyenLieu ngay={NGAY} />);
    const v = await vung();
    expect(chu((await v.findByText("Đã mua 2 thứ")).parentElement!)).toBe("Đã mua 2 thứ700.000 đ");
    expect(chu(v.getByText("Dùng cả ngày, dự tính").parentElement!)).toBe("Dùng cả ngày, dự tính1.200.000 đ");
    expect(v.getAllByRole("listitem").map(chu)).toEqual(["Thịt700.000 đ57% tiền nguyên liệu", "Bột gạo300.000 đ26% tiền nguyên liệu", "Mộc nhĩ150.000 đ12% tiền nguyên liệu", "Hành50.000 đ5% tiền nguyên liệu"]);
    cleanup();
    mo(<TienNguyenLieu ngay={NGAY} />, { [LAI]: loiLai({ supplies: { ...loiLai().supplies, items: [1, 2, 3, 4, 5, 6].map((i) => thuNgay(i, `Thứ ${i}`, { cost_vnd: 700 - i, cost_percent: 10 })) } }) });
    await (await vung()).findByText("Thứ 5");
    expect((await vung()).queryByText("Thứ 6")).toBeNull();
  });
  it("ngăn hai tab: tiền và phần trăm từng thứ; tab đã mua xếp theo tiền mua và nói không trừ vào lãi", async () => {
    mo(<TienNguyenLieu ngay={NGAY} />, { [LAI]: loiLai({ supplies: { ...loiLai().supplies, items: [...loiLai().supplies.items, thuNgay(5, "Giò", { missing: "price", used_quantity: "1", used_source: "recorded" }), thuNgay(6, "Rau", { missing: "usage" })] } }) });
    const { n } = await moNgan("Tiền và phần trăm từng thứ", "Tiền nguyên liệu");
    const dong = () => n.getAllByRole("row").slice(1).map(chu);
    expect(dong()).toEqual(["Thịt5 kg700.000 đ57%", "Bột gạo12,5 kg, dự tính300.000 đ26%", "Mộc nhĩ1 kg, dự tính150.000 đ12%", "Hành2 kg, dự tính50.000 đ5%"]);
    expect(n.getByText(/Bằng 31% tiền bán\./)).toBeTruthy();
    expect(n.getByText("Chưa tính Giò vì chưa có giá mua.")).toBeTruthy();
    expect(n.getByText("Chưa tính Rau vì chưa ghi lượng dùng lần nào.")).toBeTruthy();
    fireEvent.click(n.getByRole("button", { name: "Đã mua hôm nay" }));
    expect(dong()).toEqual(["Bột gạo20 kg500.000 đ71%", "Thịt2 kg200.000 đ29%"]);
    expect(n.getByText(/Bằng 18% tiền bán\..*Tiền mua không trừ vào lãi/)).toBeTruthy();
  });
  it("chỉ có khoản mua chưa ghi là thứ gì: vẫn nói khoản ấy", async () => {
    mo(<TienNguyenLieu ngay={NGAY} />, { [LAI]: loiLai({ supplies: { ...loiLai().supplies, items: [], unassigned_purchases: [{ expense_id: 9, category_name: "Rau", amount_vnd: 20_000 }] } }) });
    const v = await vung();
    expect(chu(await v.findByRole("note"))).toContain("Rau 20.000 đ");
    expect(v.queryByText("Hôm nay chưa có thứ nào mua hay dùng.")).toBeNull();
  });
  it("mọi thứ đã ghi lượng dùng mà có khoản mua chưa ghi là thứ gì: vẫn nói theo lượng đã ghi, không nói dự tính", async () => {
    mo(<TienNguyenLieu ngay={NGAY} />, { [LAI]: loiLai({ supplies: { ...loiLai().supplies, items: [thuNgay(1, "Thịt", { used_quantity: "5", used_source: "recorded", cost_vnd: 1_200_000, cost_percent: 100 })],
      unassigned_purchases: [{ expense_id: 9, category_name: "Rau", amount_vnd: 20_000 }] } }) });
    expect(await (await vung()).findByText("Dùng cả ngày, theo lượng đã ghi")).toBeTruthy();
    const { n } = await moNgan("Tiền và phần trăm từng thứ", "Tiền nguyên liệu");
    fireEvent.click(n.getByRole("button", { name: "Đã mua hôm nay" }));
    expect(n.getByText("Chưa khoản mua nào ghi rõ là thứ gì.")).toBeTruthy();
  });
  it("cửa tổng kết lỗi thì tiền nguyên liệu vẫn hiện, vì hai nguồn đọc riêng", async () => {
    mo(<NguyenLieuNgay />, { "/owner-period-summary": LOI });
    expect(await screen.findByText(/Chưa đọc được nguyên liệu\./)).toBeTruthy();
    expect(chu((await (await vung()).findByText("Đã mua 2 thứ")).parentElement!)).toBe("Đã mua 2 thứ700.000 đ");
  });
  it("cửa lỗi: nói chưa đọc được", async () => {
    mo(<TienNguyenLieu ngay={NGAY} />, { [LAI]: LOI });
    expect(chu(await (await vung()).findByRole("alert"))).toBe("Chưa đọc được tiền nguyên liệu.");
  });
});
