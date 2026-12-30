// DTN-05 (ADR-189 điểm 5, U-172): người làm xem bài và lời ghi của chính mình.
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import TrangQuay from "@/app/quay/ca-nhan/bai-hoc/page";
import TrangTram from "@/app/tram/ca-nhan/bai-hoc/page";
import { voiBackend } from "@/components/tai-khoan/test-utils";
import type { components } from "@/lib/api/schema";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.mock("next/link", () => ({ default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a> }));
afterEach(cleanup);

type K = components["schemas"];
const bai = (id: number, section: K["TrainingSection"], name: string, status: K["TrainingLessonStatus"], them: Partial<K["MyTrainingLesson"]> = {}): K["MyTrainingLesson"] => ({
  training_lesson_id: id, section, name, steps: "Múc bột", pass_criteria: "Không rách", common_mistakes: null, youtube_code: null, status, last_record: null, viewed_at: null, ...them });
const BA = () => [bai(1, "chung", "Rửa tay", "passed", { last_record: { rating: "pass", remark: null, created_at: "2026-12-20T02:00:00Z" } }), bai(2, "trang_banh", "Tráng mỏng", "needs_coaching", { last_record: { rating: "not_yet", remark: "Đổ nhiều bột", created_at: "2026-12-28T02:00:00Z" } }), bai(3, "trang_banh", "Đập trứng", "not_started")];
const lo = (lessons: K["MyTrainingLesson"][], sections: K["TrainingPathSection"][] = [{ section: "chung", added: false }, { section: "trang_banh", added: false }]): K["MyTrainingPath"] => ({
  sections, lessons, passed_count: lessons.filter((b) => b.status === "passed").length, lesson_count: lessons.length, next_training_lesson_id: null });
function mo(doc: () => { status: number; body: unknown }, ghi?: (p: string) => { status: number; body?: unknown }, ui = <TrangTram />) {
  return voiBackend(ui, (g) => {
    if (g.path === "/sessions/current") return { status: 200, body: { person_id: 7, display_name: "Lan", role_code: "trang_banh", is_owner: false, must_change_password: false, counter_duty_id: 0, google_linked: false } };
    if (g.method === "GET" && g.path === "/training-progress/current") return doc();
    if (g.method !== "GET" && ghi) return ghi(g.path);
    throw new Error(`Cửa ngoài dự kiến: ${g.method} ${g.path}`);
  });
}

describe("Bài học của tôi", () => {
  it.each([["/quay", <TrangQuay key="q" />], ["/tram", <TrangTram key="t" />]] as const)("%s: học tiếp, lộ trình theo phần, trạng thái; chỉ đọc cửa của chính mình (A1, A4)", async (khung, ui) => {
    const goi = mo(() => ({ status: 200, body: lo(BA()) }), undefined, ui);
    expect(within(await screen.findByRole("region", { name: "Học tiếp" })).getByText("Đập trứng")).toBeTruthy();
    expect(screen.getByText("Lan, làm được 1 trên 3 bài")).toBeTruthy(); expect(screen.getByRole("link", { name: "Về Cá nhân" }).getAttribute("href")).toBe(`${khung}/ca-nhan`);
    const trang = screen.getByRole("region", { name: "Tráng bánh" }); expect(within(trang).getByText("0 trên 2")).toBeTruthy(); expect(within(trang).getByText("Cần kèm thêm")).toBeTruthy();
    for (const d of ["Danh sách", "Gọn"]) { fireEvent.click(screen.getByRole("button", { name: d })); expect(within(screen.getByRole("region", { name: "Tráng bánh" })).getByText("Cần kèm thêm")).toBeTruthy(); for (const b of BA()) expect(screen.getAllByText(b.name).length).toBeGreaterThan(0); }
    expect(new Set(goi.map((g) => g.path))).toEqual(new Set(["/sessions/current", "/training-progress/current"]));
  });
  it("phần học thêm có nhãn", async () => {
    mo(() => ({ status: 200, body: lo(BA(), [{ section: "chung", added: false }, { section: "trang_banh", added: true }]) })); expect(await screen.findByText(/^Học thêm, 0 trên 2$/)).toBeTruthy();
  });
  it("bấm đã xem: gửi đúng một lần rồi đọc lại, thành chờ kèm chứ không thành làm được (A2)", async () => {
    let ds = BA(); const goi = mo(() => ({ status: 200, body: lo(ds) }), () => { ds = [ds[0], ds[1], { ...ds[2], status: "viewed", viewed_at: "2026-12-29T02:00:00Z" }]; return { status: 200, body: lo(ds) }; });
    fireEvent.click(within(await screen.findByRole("region", { name: "Tráng bánh" })).getByRole("button", { name: /Đập trứng/ }));
    const d = await screen.findByRole("dialog"); const nut = within(d).getByRole("button", { name: "Tôi đã xem, nhờ kèm" }); fireEvent.click(nut); fireEvent.click(nut);
    expect(await within(d).findByText("Đã xem, chờ kèm")).toBeTruthy(); expect(within(d).queryByText("Làm được")).toBeNull(); expect(within(d).queryByRole("button", { name: /nhờ kèm/ })).toBeNull();
    expect(goi.filter((g) => g.method === "POST").map((g) => [g.path, g.body])).toEqual([["/training-lessons/3/view", undefined]]);
  });
  it("mất phản hồi thì báo chưa rõ, không tự gửi lại (A2)", async () => {
    const goi = mo(() => ({ status: 200, body: lo(BA()) }), () => { throw new TypeError("mất mạng"); });
    fireEvent.click(within(await screen.findByRole("region", { name: "Học tiếp" })).getByRole("button")); fireEvent.click(await screen.findByRole("button", { name: "Tôi đã xem, nhờ kèm" }));
    expect(await screen.findByText(/Chưa rõ đã báo hay chưa/)).toBeTruthy(); await waitFor(() => expect(goi.filter((g) => g.path === "/training-progress/current").length).toBeGreaterThan(1));
    expect(goi.filter((g) => g.method === "POST")).toHaveLength(1);
  });
  it("bài vừa bị ẩn: ngăn đóng theo nhưng trang vẫn nói vì sao; mở bài khác thì lời ấy hết", async () => {
    let ds = BA(); mo(() => ({ status: 200, body: lo(ds) }), () => { ds = ds.slice(0, 2); return { status: 404, body: { code: "training_lesson_not_found" } }; });
    fireEvent.click(within(await screen.findByRole("region", { name: "Học tiếp" })).getByRole("button")); fireEvent.click(await screen.findByRole("button", { name: "Tôi đã xem, nhờ kèm" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Bài này không còn trong phần học của bạn."); expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Rửa tay/ })); expect(screen.queryByRole("alert")).toBeNull();
  });
  it("bài đã ghi thì đọc được lời ghi và ngày; không gọi cửa đánh giá hay ghi chú (A3)", async () => {
    const goi = mo(() => ({ status: 200, body: lo(BA()) })); fireEvent.click(await screen.findByRole("button", { name: /Tráng mỏng/ }));
    const d = await screen.findByRole("dialog"); expect(within(d).getByText("Lời ghi ngày 28/12/2026: Đổ nhiều bột")).toBeTruthy(); expect(within(d).queryByRole("button", { name: /nhờ kèm/ })).toBeNull();
    expect(goi.some((g) => /reviews|notes|training-records|people|training-progress$/.test(g.path))).toBe(false);
  });
  it("chưa có vị trí hay chưa có bài thì nói rõ cần báo ai; lỗi đọc có nút đọc lại (A4)", async () => {
    mo(() => ({ status: 200, body: lo([], [{ section: "chung", added: false }]) })); expect(await screen.findByText(/Chưa có bài học nào cho bạn/)).toBeTruthy(); expect(screen.getByText(/chưa được chọn vị trí/)).toBeTruthy(); cleanup();
    mo(() => ({ status: 403, body: { code: "forbidden" } })); expect(await screen.findByRole("button", { name: "Đọc lại bài học" }, { timeout: 8000 })).toBeTruthy();
  }, 10000);
});
