// TKY-10 A1: khai số người ở quầy — hai chạm, khai lại, từ chối theo mã, bấm lặp một lời gọi, mất phản hồi thì đọc lại.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ApiProvider } from "@/lib/api/provider";
import { SoNguoiDangLam } from "./_components/so-nguoi-dang-lam";

afterEach(cleanup);
const khai = (n: number, luc: string) => ({ id: n, sale_date: "2026-12-26", worker_count: n, person_id: 1, person_name: "Minh hoạ", declared_at: luc });

type Ghi = (so: number, luu: (n: number) => void) => Response | Promise<Response>;
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "content-type": "application/json" } });
function mo(ghi: Ghi, dau: number | null = null, doc?: () => Response) {
  let dangCo = dau; const gui: number[] = []; let lanDoc = 0;
  const fetch = async (req: Request) => {
    const path = new URL(req.url).pathname.replace(/^\/api/, "");
    if (path === "/workers-present") { lanDoc += 1; return doc ? doc() : json({ sale_date: "2026-12-26", declaration: dangCo ? khai(dangCo, "2026-12-26T00:05:00Z") : null }); }
    expect(path).toBe("/workers-present-declarations");
    const than = (await req.json()) as { worker_count: number };
    gui.push(than.worker_count);
    return ghi(than.worker_count, (n) => { dangCo = n; });
  };
  render(<ApiProvider fetch={fetch}><SoNguoiDangLam /></ApiProvider>);
  return { gui, lanDoc: () => lanDoc };
}
const ghiDuoc: Ghi = (n, luu) => { luu(n); return json(khai(n, "2026-12-26T00:05:00Z"), 201); };
const tuChoi = (code: string, status: number): Ghi => () => json({ code, message: "x" }, status);

describe("quầy khai số người đang làm", () => {
  it("A1: mở rồi hai chạm là xong, thấy số và lúc khai, khai lại được", async () => {
    const { gui } = mo(ghiDuoc);
    expect(await screen.findByText("Hôm nay chưa khai")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Khai số người" }));
    expect(screen.getByRole("button", { name: "Lưu" }).hasAttribute("disabled")).toBe(true);
    fireEvent.click(within(screen.getByRole("group", { name: "Chọn số người" })).getByRole("button", { name: "4" }));
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    expect(await screen.findByText(/^4 người, khai lúc \d\d:\d\d$/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Khai lại số người" }));
    fireEvent.change(screen.getByLabelText("Nhiều hơn thì gõ số"), { target: { value: "11" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    expect(await screen.findByText(/^11 người, khai lúc/)).toBeTruthy();
    expect(gui).toEqual([4, 11]);
  });

  it("A1: bấm Lưu hai lần liền chỉ ghi một lần khai", async () => {
    let xong: () => void = () => {}; const cho = new Promise<void>((r) => { xong = r; });
    const { gui } = mo(async (n, luu) => { await cho; return ghiDuoc(n, luu); });
    fireEvent.click(await screen.findByRole("button", { name: "Khai số người" }));
    fireEvent.click(screen.getByRole("button", { name: "3" }));
    const nut = screen.getByRole("button", { name: "Lưu" });
    fireEvent.click(nut); fireEvent.click(nut);
    expect(await screen.findByText("Đang lưu…")).toBeTruthy();
    xong();
    expect(await screen.findByText(/^3 người, khai lúc/)).toBeTruthy();
    expect(gui).toEqual([3]);
  });

  it("A1: mất phản hồi thì nói chưa rõ, đọc lại con số máy đang có, không tự gửi lại", async () => {
    const { gui, lanDoc } = mo((n, luu) => { luu(n); throw new TypeError("fetch failed"); });
    fireEvent.click(await screen.findByRole("button", { name: "Khai số người" }));
    fireEvent.click(screen.getByRole("button", { name: "5" }));
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    expect(await screen.findByText(/Chưa rõ đã ghi hay chưa/)).toBeTruthy();
    expect(await screen.findByText(/Máy đang có: 5 người, khai lúc/)).toBeTruthy();
    expect(gui).toEqual([5]); expect(lanDoc()).toBe(2);
  });

  it.each([["not_on_counter_duty", 403, /phải đứng quầy/], ["unauthenticated", 401, /đăng nhập lại/], ["order_jobs_not_served", 409, /Mã: order_jobs_not_served/]])(
    "A1: bị từ chối %s thì nói đúng lời, giữ hộp thoại", async (code, status, loi) => {
      const { lanDoc } = mo(tuChoi(code, status));
      fireEvent.click(await screen.findByRole("button", { name: "Khai số người" }));
      fireEvent.click(screen.getByRole("button", { name: "2" }));
      fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
      expect(await within(screen.getByRole("dialog")).findByText(loi)).toBeTruthy();
      expect(lanDoc()).toBe(1);
    });

  it("A1: không đọc được số cũ thì vẫn khai được, không nói là chưa khai", async () => {
    mo(ghiDuoc, null, () => json({ code: "internal", message: "x" }, 500));
    await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
    expect(screen.queryByText("Hôm nay chưa khai")).toBeNull();
    expect(screen.getByRole("button", { name: "Khai số người" })).toBeTruthy();
  });
});
