// TQ-11: nguyên liệu trong kỳ, cần mua và ô số ngày muốn đủ. Số do backend trả, null không đoán, nhãn *gợi ý, chủ quán quyết*
// luôn cạnh lượng mua (ADR-149 điểm 6–8, I-025). Ghi PUT /supply-items/{id}/target-days: một bấm một lời gọi, thân đúng hợp
// đồng, ghi xong chỉ làm mất hiệu lực rồi đọc lại (ADR-102 điểm 2); lỗi có field gắn đúng ô; mất phản hồi không gửi lại.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import Page from "./page";

type TongKet = components["schemas"]["OwnerPeriodSummary"];
type Thu = TongKet["supply"][number];
type TraLoi = { status: number; body?: unknown } | "mat-phan-hoi";
type GoiDen = { method: string; path: string; body: unknown };

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/chu-quan",
  useSearchParams: () => new URLSearchParams(),
}));
// Ca ở đây chỉ kiểm phần tổng kết kỳ; phần Lúc này có test riêng ở tong-quan.test.tsx.
vi.mock("./_components/tong-quan", async () => {
  const { TongKetKy } = await import("./_components/tong-ket-ky");
  return { TrangTongQuan: () => <TongKetKy /> };
});

afterEach(cleanup);

function thu(p: Partial<Thu> = {}): Thu {
  return {
    supply_item_id: 1, name: "Bột gạo", purchase_unit: "kg", purchased_in_period: "20", used_in_period: "12.5", balance: "7.5",
    check_reminder: false, usage_estimate: { status: "ready", usage_days: 7, used_in_window: "21", days_left: "2.5" },
    // estimated_cost_vnd cố ý khác lượng × đơn giá: FE phải bày nguyên số backend, không tự nhân.
    target_days: 3, target_days_is_default: true, suggested_quantity: "1.5", unit_price_vnd: 30000, estimated_cost_vnd: 45001, ...p,
  };
}

function tongKet(supply: Thu[], proposals: TongKet["proposals"] = []): TongKet {
  const so: TongKet["current"] = {
    revenue: { table_session_vnd: 0, standalone_vnd: 0, refunds_vnd: 0, total_vnd: 0 }, order_count: 1,
    by_channel: [
      { group_code: "table_session", total_vnd: 0 }, { group_code: "delivery", total_vnd: 0 },
      { group_code: "pickup", total_vnd: 0 }, { group_code: "phone_preorder", total_vnd: 0 },
    ],
    best_sellers: { items: [], combos: [] }, staff: [], people: 0, work_days: 0,
    revenue_per_work_day_vnd: null, orders_per_person: null,
  };
  return {
    period: { code: "day", from: "2024-02-07", to: "2024-02-07", days: 1, previous_from: "2024-02-06", previous_to: "2024-02-06" },
    current: so, previous: so, unreconciled_dates: [], supply, proposals, staffing_days: [],
  };
}

function voiBackend(supply: Thu[], traLoiGhi: () => TraLoi = () => ({ status: 200, body: {} }), proposals: TongKet["proposals"] = []) {
  const goi: GoiDen[] = [];
  const fetch = async (req: Request) => {
    const url = new URL(req.url);
    const text = await req.text();
    const g = { method: req.method, path: url.pathname.replace(/^\/api/, ""), body: text ? JSON.parse(text) : undefined };
    goi.push(g);
    const r: TraLoi = g.path === "/owner-period-summary" ? { status: 200, body: tongKet(supply, proposals) }
      : g.method === "PUT" ? traLoiGhi() : { status: 500, body: { code: "internal_error" } };
    if (r === "mat-phan-hoi") throw new TypeError("Failed to fetch");
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  };
  render(<ApiProvider fetch={fetch}><Page /></ApiProvider>);
  return goi;
}
const docKy = (g: GoiDen[]) => g.filter((x) => x.path === "/owner-period-summary");
const ghi = (g: GoiDen[]) => g.filter((x) => x.method === "PUT");

async function moHopThoai(ten = "Bột gạo") {
  fireEvent.click(await screen.findByRole("button", { name: `Đặt số ngày muốn đủ ${ten}` }));
  const hop = await screen.findByRole("dialog");
  return within(hop);
}

describe("nguyên liệu trong kỳ và cần mua", () => {
  it("bày nguyên số backend; null nói chưa tính được / chưa có giá; nhãn gợi ý cạnh mỗi lượng mua", async () => {
    voiBackend([
      thu(),
      thu({ supply_item_id: 2, name: "Rau thơm", check_reminder: true, target_days: 5, target_days_is_default: false,
        usage_estimate: { status: "out_by_ledger", usage_days: 0, used_in_window: "0", days_left: null },
        suggested_quantity: "0.8", unit_price_vnd: null, estimated_cost_vnd: null }),
      thu({ supply_item_id: 3, name: "Trứng", purchase_unit: "quả",
        usage_estimate: { status: "no_usage", usage_days: 0, used_in_window: "0", days_left: null },
        suggested_quantity: null, unit_price_vnd: 3000, estimated_cost_vnd: null }),
    ]);
    const nguyenLieu = within(await screen.findByRole("region", { name: "Nguyên liệu trong kỳ" }));
    // TQG-08: bảng sáu cột thành danh sách — dòng: tên · nhập / dùng; chữ phụ: số còn · ước tính; nhãn nhắc kiểm tra.
    const dong = within(nguyenLieu.getByRole("list", { name: "Nguyên liệu đã nhập và đã dùng" })).getAllByRole("listitem").map((li) => li.textContent);
    expect(dong).toEqual([
      "Bột gạo20 kg / 12,5 kgSố còn 7,5 kg · còn ~2,5 ngày",
      "Rau thơm20 kg / 12,5 kgSố còn 7,5 kg · hết theo sổNhắc POS kiểm tra",
      "Trứng20 quả / 12,5 quảSố còn 7,5 quả · chưa ghi ngày dùng",
    ]);
    expect(nguyenLieu.queryByRole("table")).toBeNull();

    const canMua = within(screen.getByRole("region", { name: "Cần mua thêm" }));
    const muc = within(canMua.getByRole("list", { name: "Thứ cần mua" })).getAllByRole("listitem").map((li) => li.textContent);
    expect(muc[0]).toContain("còn ~2,5 ngày · muốn đủ 3 ngày (mặc định)");
    expect(muc[0]).toContain("Lượng gợi ý: 1,5 kg · gợi ý, chủ quán quyết");
    expect(muc[0]).toContain("≈ 45.001 đ");
    expect(muc[0]).toContain("Giá mua gần nhất 30.000 đ/kg");
    expect(muc[1]).toContain("muốn đủ 5 ngày");
    expect(muc[1]).not.toContain("(mặc định)");
    expect(muc[1]).toContain("Chưa có giá");
    expect(muc[1]).not.toContain("Giá mua gần nhất");
    expect(muc[2]).toContain("Lượng gợi ý: Chưa tính được · gợi ý, chủ quán quyết");
    expect(muc[2]).toMatch(/^TrứngChưa tính được/);
    expect(muc[2]).toContain("Giá mua gần nhất 3.000 đ/quả");
    expect(canMua.getByText("Gợi ý, chủ quán quyết.")).toBeTruthy();
    expect(canMua.queryByText(/Tổng|Cộng/)).toBeNull();
  });

  it("TQG-08: Nguyên liệu trong kỳ gập đóng sẵn, Cần mua thêm gập mở sẵn có nhãn chờ quyết; hộp thoại số ngày mở từ dòng", async () => {
    voiBackend([thu()]);
    const nguyenLieu = await screen.findByRole("region", { name: "Nguyên liệu trong kỳ" });
    const canMua = screen.getByRole("region", { name: "Cần mua thêm" });
    expect(nguyenLieu.id).toBe("ky-nguyen-lieu");
    expect(canMua.id).toBe("ky-can-mua");
    expect((nguyenLieu.querySelector("details") as HTMLDetailsElement).open).toBe(false);
    expect((canMua.querySelector("details") as HTMLDetailsElement).open).toBe(true);
    expect(within(canMua.querySelector("summary") as HTMLElement).getByText("chờ quyết")).toBeTruthy();
    fireEvent.click(nguyenLieu.querySelector("summary") as HTMLElement);
    expect((nguyenLieu.querySelector("details") as HTMLDetailsElement).open).toBe(true);
    const dong = within(within(canMua).getByRole("list", { name: "Thứ cần mua" })).getByRole("listitem");
    fireEvent.click(within(dong).getByRole("button", { name: "Đặt số ngày muốn đủ Bột gạo" }));
    expect(await screen.findByRole("dialog")).toBeTruthy();
  });

  // TQ-13, lời chủ repo 2026-12-04 *"Chỉ hiện thứ cần mua"*: gợi ý "0" gom vào mục *Xem các thứ đã đủ* đóng sẵn; null (chưa
  // tính được) vẫn hiện thẳng; thứ R3 nhắc luôn hiện thẳng dù gợi ý "0".
  it("chỉ hiện thứ cần mua; thứ đã đủ gom vào mục đóng sẵn; thứ R3 nhắc vẫn hiện", async () => {
    voiBackend([
      thu(),
      thu({ supply_item_id: 2, name: "Giò", suggested_quantity: "0", estimated_cost_vnd: 0 }),
      thu({ supply_item_id: 3, name: "Trứng", suggested_quantity: null, estimated_cost_vnd: null }),
      thu({ supply_item_id: 4, name: "Hành", suggested_quantity: "0", estimated_cost_vnd: 0 }),
      thu({ supply_item_id: 5, name: "Mộc nhĩ", suggested_quantity: "0", estimated_cost_vnd: 0 }),
    ], undefined, [{ rule_code: "R3", params: { group_codes: [], supply_item_ids: [4], dates: [] } }]);
    const canMua = within(await screen.findByRole("region", { name: "Cần mua thêm" }));
    const tenTrong = (el: HTMLElement) => within(el).getAllByRole("listitem").map((li) => li.querySelector("p")?.textContent);
    expect(tenTrong(canMua.getByRole("list", { name: "Thứ cần mua" }))).toEqual(["Bột gạo", "Trứng", "Hành"]);
    const tom = canMua.getByText("Xem các thứ đã đủ (2)");
    const mucDu = tom.closest("details") as HTMLDetailsElement;
    expect(mucDu.open).toBe(false);
    expect(tenTrong(within(mucDu).getByRole("list", { name: "Thứ đã đủ" }))).toEqual(["Giò", "Mộc nhĩ"]);
    fireEvent.click(tom);
    expect(mucDu.open).toBe(true);
    // Thứ đã đủ vẫn đặt được số ngày muốn đủ.
    expect(within(mucDu).getByRole("button", { name: "Đặt số ngày muốn đủ Giò" })).toBeTruthy();
  });

  it("mọi thứ đã đủ: nói không cần mua thêm, không có danh sách cần mua", async () => {
    voiBackend([thu({ suggested_quantity: "0", estimated_cost_vnd: 0 })]);
    const canMua = within(await screen.findByRole("region", { name: "Cần mua thêm" }));
    expect(canMua.getByText("Chưa cần mua thêm thứ nào.")).toBeTruthy();
    expect(canMua.queryByRole("list", { name: "Thứ cần mua" })).toBeNull();
    expect(canMua.getByText("Xem các thứ đã đủ (1)")).toBeTruthy();
  });

  it("không thứ nào đã đủ: không có mục Xem các thứ đã đủ", async () => {
    voiBackend([thu()]);
    const canMua = within(await screen.findByRole("region", { name: "Cần mua thêm" }));
    expect(canMua.queryByText(/Xem các thứ đã đủ/)).toBeNull();
  });

  it("đặt số ngày: bấm hai lần chỉ một PUT đúng thân, rồi đọc lại tổng kết", async () => {
    const goi = voiBackend([thu()]);
    const hop = await moHopThoai();
    fireEvent.change(hop.getByLabelText("Số ngày muốn đủ"), { target: { value: "5" } });
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "Cuối tuần đông" } });
    const luu = hop.getByRole("button", { name: "Lưu" });
    fireEvent.click(luu);
    fireEvent.click(luu);
    await waitFor(() => expect(docKy(goi).length).toBe(2));
    expect(ghi(goi)).toEqual([{ method: "PUT", path: "/supply-items/1/target-days", body: { target_days: 5, reason: "Cuối tuần đông" } }]);
    expect(await screen.findByText("Đã đặt Bột gạo muốn đủ 5 ngày.")).toBeTruthy();
  });

  it("về mặc định gửi target_days null; nút tắt khi đang dùng mặc định", async () => {
    const goi = voiBackend([thu({ target_days: 5, target_days_is_default: false }), thu({ supply_item_id: 2, name: "Giò" })]);
    const hop = await moHopThoai();
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "Bỏ đặt riêng" } });
    fireEvent.click(hop.getByRole("button", { name: "Về mặc định" }));
    await waitFor(() => expect(docKy(goi).length).toBe(2));
    expect(ghi(goi).map((g) => g.body)).toEqual([{ target_days: null, reason: "Bỏ đặt riêng" }]);

    const hopGio = await moHopThoai("Giò");
    expect((hopGio.getByRole("button", { name: "Về mặc định" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("bấm Về mặc định bị chặn vì thiếu lý do rồi bấm Lưu: gửi số đã nhập, không mang cờ mặc định", async () => {
    const goi = voiBackend([thu({ target_days: 5, target_days_is_default: false })]);
    const hop = await moHopThoai();
    fireEvent.change(hop.getByLabelText("Số ngày muốn đủ"), { target: { value: "7" } });
    fireEvent.click(hop.getByRole("button", { name: "Về mặc định" }));
    expect(await hop.findByText("Nhập lý do.")).toBeTruthy();
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "Thử lại" } });
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(ghi(goi).length).toBe(1));
    expect(ghi(goi)[0].body).toEqual({ target_days: 7, reason: "Thử lại" });
  });

  it("miền số ngày theo hợp đồng int32: 1000000000 gửi được, 2147483648 bị chặn", async () => {
    const goi = voiBackend([thu()]);
    const hop = await moHopThoai();
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "x" } });
    fireEvent.change(hop.getByLabelText("Số ngày muốn đủ"), { target: { value: "2147483648" } });
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    expect(await hop.findByText("Nhập số nguyên từ 1 trở lên.")).toBeTruthy();
    expect(ghi(goi)).toEqual([]);
    fireEvent.change(hop.getByLabelText("Số ngày muốn đủ"), { target: { value: "1000000000" } });
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(ghi(goi).map((g) => g.body)).toEqual([{ target_days: 1000000000, reason: "x" }]));
  });

  it("thiếu lý do hay số không hợp lệ: không gửi", async () => {
    const goi = voiBackend([thu()]);
    const hop = await moHopThoai();
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    expect(await hop.findByText("Nhập lý do.")).toBeTruthy();
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "x" } });
    fireEvent.change(hop.getByLabelText("Số ngày muốn đủ"), { target: { value: "0" } });
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    expect(await hop.findByText("Nhập số nguyên từ 1 trở lên.")).toBeTruthy();
    expect(ghi(goi)).toEqual([]);
  });

  it("backend từ chối kèm field: chữ lỗi gắn đúng ô, không đọc lại", async () => {
    const goi = voiBackend([thu()], () => ({ status: 400, body: { code: "invalid_request", field: "target_days" } }));
    const hop = await moHopThoai();
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "x" } });
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    const o = hop.getByLabelText("Số ngày muốn đủ");
    await waitFor(() => expect(o.getAttribute("aria-invalid")).toBe("true"));
    expect(document.getElementById(o.getAttribute("aria-describedby") ?? "")?.textContent).toBe("Nhập số nguyên từ 1 trở lên.");
    expect(docKy(goi).length).toBe(1);
  });

  it("mất phản hồi: báo chưa rõ kết quả, không gửi lại ngầm, không đọc lại", async () => {
    const goi = voiBackend([thu()], () => "mat-phan-hoi");
    const hop = await moHopThoai();
    fireEvent.change(hop.getByLabelText("Lý do"), { target: { value: "x" } });
    fireEvent.click(hop.getByRole("button", { name: "Lưu" }));
    expect(await hop.findByRole("alert")).toHaveProperty("textContent",
      "Chưa rõ kết quả lưu vì không nhận được phản hồi. Hãy đọc lại tổng kết để kiểm tra, không gửi lại.");
    expect(ghi(goi).length).toBe(1);
    expect(docKy(goi).length).toBe(1);
  });

  it("hai khối có id cố định cho liên kết đề xuất", async () => {
    voiBackend([thu()]);
    await screen.findByRole("region", { name: "Cần mua thêm" });
    expect(document.getElementById("ky-nguyen-lieu")).not.toBeNull();
    expect(document.getElementById("ky-can-mua")).not.toBeNull();
  });
});
