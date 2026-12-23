import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import { useHoSoNhanVien } from "../_components/du-lieu-nhan-vien";
import { SuaNgayBatDau } from "../_components/nhan-vien-ngay-bat-dau";

type Reply = { status: number; body: unknown };
const profile = { person_id: 3, display_name: "Hoa", start_date: "2024-10-06" };
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-07T02:00:00Z")); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
function Khung() {
  const q = useHoSoNhanVien();
  return q.data && <SuaNgayBatDau nguoi={q.data.staff_profiles[0]} />;
}
function mo(opts: { ghi?: () => Reply | Promise<Reply>; doc?: (n: number) => Reply } = {}) {
  const calls: { method: string; path: string; body: unknown }[] = []; let n = 0;
  render(<ApiProvider fetch={async (req: Request) => {
    const raw = await req.text(); calls.push({ method: req.method, path: new URL(req.url).pathname, body: raw ? JSON.parse(raw) : undefined });
    const r = req.method === "GET" ? opts.doc?.(++n) ?? { status: 200, body: { staff_profiles: [profile] } }
      : await opts.ghi?.() ?? { status: 200, body: profile };
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}><Khung /></ApiProvider>); return calls;
}
async function formSua() {
  const nut = await screen.findByRole("button", { name: "Sửa ngày bắt đầu Hoa" }); nut.focus(); fireEvent.click(nut);
  return screen.getByRole("form", { name: "Sửa ngày bắt đầu Hoa" });
}
const input = (f: HTMLElement) => within(f).getByLabelText("Ngày bắt đầu");
describe("NV-10 — sửa ngày bắt đầu", () => {
  it("điền ngày hiện có, gửi ngày mới; sau lưu đọc lại staff-profiles và lần mở sau lấy ngày vừa đọc", async () => {
    const calls = mo({ doc: (n) => ({ status: 200, body: { staff_profiles: [{ ...profile, start_date: n === 1 ? profile.start_date : "2025-02-03" }] } }) });
    const f = await formSua(); expect((input(f) as HTMLInputElement).value).toBe("2024-10-06");
    expect(input(f).getAttribute("type")).toBe("date"); expect(input(f).getAttribute("max")).toBeNull();
    fireEvent.change(input(f), { target: { value: "2025-02-02" } }); fireEvent.submit(f);
    await screen.findByText("Đã lưu ngày bắt đầu.");
    expect(calls.filter((g) => g.method === "PUT")).toEqual([{ method: "PUT", path: "/api/people/3/start-date", body: { start_date: "2025-02-02" } }]);
    expect(calls.filter((g) => g.method === "GET")).toHaveLength(2);
    expect((input(await formSua()) as HTMLInputElement).value).toBe("2025-02-03");
  });
  it("NV2-06: mở ngăn có tên, chân ngăn Huỷ và Lưu; Huỷ không gửi, focus về nút mở", async () => {
    const calls = mo(); const f = await formSua();
    expect(screen.getByRole("dialog", { name: "Sửa ngày bắt đầu Hoa" }).getAttribute("data-component")).toBe("NganDay");
    expect(within(within(f).getByRole("group", { name: "Lưu hoặc huỷ" })).getAllByRole("button").map((b) => b.textContent)).toEqual(["Huỷ", "Lưu"]);
    fireEvent.click(within(f).getByRole("button", { name: "Huỷ" }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Sửa ngày bắt đầu Hoa" })));
    expect(screen.queryByRole("dialog")).toBeNull(); expect(calls.some((g) => g.method === "PUT")).toBe(false);
  });
  it("Xoá ngày gửi null và đọc lại", async () => {
    const calls = mo(); const f = await formSua(); fireEvent.click(within(f).getByRole("button", { name: "Xoá ngày" }));
    await screen.findByText("Đã lưu ngày bắt đầu.");
    expect(calls.find((g) => g.method === "PUT")?.body).toEqual({ start_date: null }); expect(calls.filter((g) => g.method === "GET")).toHaveLength(2);
  });
  it("bấm lặp Lưu và Xoá ngày khi đang gửi chỉ một lời gọi", async () => {
    let done!: (r: Reply) => void; const calls = mo({ ghi: () => new Promise((r) => { done = r; }) });
    const f = await formSua(); fireEvent.submit(f); fireEvent.submit(f); fireEvent.click(within(f).getByRole("button", { name: "Xoá ngày" }));
    await waitFor(() => expect(calls.filter((g) => g.method === "PUT")).toHaveLength(1));
    expect(within(f).getByRole("button", { name: "Đang lưu…" }).hasAttribute("disabled")).toBe(true);
    await act(async () => done({ status: 200, body: profile })); await screen.findByText("Đã lưu ngày bắt đầu.");
    expect(calls.filter((g) => g.method === "PUT")).toHaveLength(1);
  });
  it("ngày tương lai vẫn gửi backend; invalid_request field start_date gắn ô", async () => {
    const calls = mo({ ghi: () => ({ status: 400, body: { code: "invalid_request", field: "start_date" } }) });
    const f = await formSua(); fireEvent.change(input(f), { target: { value: "2027-01-01" } }); fireEvent.submit(f);
    await waitFor(() => expect(input(f).getAttribute("aria-invalid")).toBe("true"));
    expect(document.getElementById(input(f).getAttribute("aria-describedby")!)?.textContent).toContain("Ngày bắt đầu chưa hợp lệ");
    expect(calls.find((g) => g.method === "PUT")?.body).toEqual({ start_date: "2027-01-01" });
  });
  it("mất phản hồi không gửi lại, nói chưa rõ kết quả và đọc lại hồ sơ", async () => {
    const calls = mo({ ghi: () => { throw new TypeError("network"); } }); fireEvent.submit(await formSua());
    await screen.findAllByText(/Chưa rõ kết quả/);
    expect(calls.filter((g) => g.method === "PUT")).toHaveLength(1); expect(calls.filter((g) => g.method === "GET")).toHaveLength(2);
  });
  it("ghi xong đọc lại lỗi nói đã lưu chưa cập nhật, không gửi lại", async () => {
    const calls = mo({ doc: (n) => n === 1 ? { status: 200, body: { staff_profiles: [profile] } } : { status: 500, body: { code: "internal_error" } } });
    fireEvent.submit(await formSua()); await screen.findByText(/Đã lưu nhưng chưa đọc lại được/);
    expect(calls.filter((g) => g.method === "PUT")).toHaveLength(1);
  });
});
