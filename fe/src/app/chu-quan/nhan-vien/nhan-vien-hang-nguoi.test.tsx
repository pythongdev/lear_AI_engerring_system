// DTN-07: hàng người hôm nay, hình và tiến độ ở trang chính Nhân viên.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { tenGoi } from "../_components/nhan-vien-hien-thi";
import { duLieuNhanVienRong } from "./nhan-vien-danh-gia-test-utils";
import Page from "./page";

const nav = vi.hoisted(() => ({ replace: vi.fn(), query: "" }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: nav.replace }), useSearchParams: () => new URLSearchParams(nav.query) }));
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-29T03:00:00Z")); });
afterEach(() => { cleanup(); vi.useRealTimers(); nav.replace.mockReset(); });

type K = components["schemas"];
const NGUOI = [[2, "Nguyễn Thị Mai"], [3, "Trần Thị Mai"], [9, "Lê Văn Tư"]].map(([person_id, display_name]) => ({ person_id, display_name, start_date: null }));
const BAI = { training_lesson_id: 5, section: "canh", name: "Múc canh", steps: "a", pass_criteria: "b", common_mistakes: null, youtube_code: null, version: 1, person_id: 1, person_name: "Lan", created_at: "2026-12-01T00:00:00Z", hidden_at: null, hidden_by_person_id: null, hidden_by_name: null };
const b = (id: number, status: K["TrainingLessonStatus"]) => ({ training_lesson_id: id, status, last_record: null, viewed_at: null });
const HOC = [
  { person_id: 2, display_name: "Nguyễn Thị Mai", role: "canh_don_ban", sections: [{ section: "canh", added: false }], lessons: [b(4, "passed"), b(5, "needs_coaching"), b(6, "viewed")], passed_count: 1, lesson_count: 3, next_training_lesson_id: 5 },
  { person_id: 9, display_name: "Lê Văn Tư", role: null, sections: [{ section: "chung", added: false }], lessons: [], passed_count: 0, lesson_count: 0, next_training_lesson_id: null }];
function mo(hong: string[] = []) {
  const o = (id: number, worker_person_id: number, arrived_at: string | null) => ({ attendance_day_id: id, worker_person_id, work_date: "2026-12-29", arrived_at, cancelled_at: null });
  const d: Record<string, unknown> = { ...duLieuNhanVienRong(), "/staff-profiles": { staff_profiles: NGUOI }, "/attendance-days": { attendance_days: [o(1, 2, "2026-12-28T22:40:00Z"), o(2, 3, null)] },
    "/training-progress": { people: HOC }, "/training-lessons": { training_lessons: [BAI] }, "/sessions/current": { person_id: 1, display_name: "Lan", role_code: "owner", is_owner: true, must_change_password: false, counter_duty_id: 0 } };
  render(<ApiProvider fetch={async (req: Request) => { const p = new URL(req.url).pathname.replace(/^\/api/, ""); const x = hong.includes(p);
    return new Response(JSON.stringify(x ? { code: "internal_error" } : d[p]), { status: x ? 500 : 200, headers: { "content-type": "application/json" } }); }}><Page /></ApiProvider>);
}
const hang = () => screen.findByRole("region", { name: "Ai đi làm hôm nay" });
const dong = (id: number) => within(document.querySelector<HTMLElement>(`[data-person="${id}"]`)!);

describe("Hàng người hôm nay (A1, A2, A3)", () => {
  it("mỗi người một nút có giờ đến, đứng trước Cần xử lý; trùng tên gọi thì đủ họ tên; bấm mở hồ sơ", async () => {
    mo(); const h = await hang(); expect(within(h).getByText("2 trên 3 người đi làm")).toBeTruthy();
    expect(within(h).getAllByRole("button").map((x) => x.textContent)).toEqual(["Nguyễn Thị Mai05:40", "Trần Thị MaiCó", "Văn TưChưa tick"]);
    const xuLy = await screen.findByRole("region", { name: "Cần xử lý" }); expect(h.compareDocumentPosition(xuLy) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(within(h).getByRole("button", { name: "Mở hồ sơ Nguyễn Thị Mai, đến 05:40" })); expect(nav.replace).toHaveBeenCalledWith("/chu-quan/nhan-vien?nguoi=2");
  });
  it("ô công chưa đọc được thì không nói ai vắng", async () => {
    mo(["/attendance-days"]); expect(within(await hang()).queryByText("Chưa tick")).toBeNull(); expect(screen.getByText("Chưa đọc được ai đi làm hôm nay.")).toBeTruthy();
  });
  it("hình là tranh sẵn suy từ mã người, cùng người luôn cùng hình", async () => {
    mo(); const h = await hang(); expect([...h.querySelectorAll("img")].map((x) => x.getAttribute("src"))).toEqual(["/images/nguoi/2.svg", "/images/nguoi/3.svg", "/images/nguoi/2.svg"]);
  });
  it("tên gọi hai tiếng cuối", () => { expect(tenGoi({ person_id: 1, display_name: "Lê Văn Tư" }, [{ person_id: 2, display_name: "Trần Mai" }])).toBe("Văn Tư"); });
});

describe("Tiến độ trong danh sách (A1, A3)", () => {
  it("vòng luôn kèm chữ ở cả ba dạng; Thẻ có bài dạy tiếp; người chưa có phần học không bịa số", async () => {
    mo(); expect(await screen.findByText("1 trên 3 bài làm được, 1 bài chờ kèm, 1 bài cần kèm thêm")).toBeTruthy(); expect(dong(3).queryByText(/bài làm được/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Gọn" })); expect(dong(2).getByText("1 trên 3 bài làm được")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Thẻ" })); fireEvent.click(dong(2).getByRole("button", { name: "Dạy tiếp Nguyễn Thị Mai: Múc canh" })); expect(nav.replace).toHaveBeenCalledWith("/chu-quan/nhan-vien?nguoi=2");
    expect(dong(2).getByRole("button", { name: /^Ô công hôm nay/ })).toBeTruthy();
  });
  it("người chưa có vị trí vào Cần xử lý; người chưa đọc được phần học thì không", async () => {
    mo(); const x = within(await screen.findByRole("region", { name: "Cần xử lý" })); expect(x.getAllByRole("button")).toHaveLength(1); fireEvent.click(x.getByRole("button", { name: /Chọn vị trí cho Lê Văn Tư/ })); expect(nav.replace).toHaveBeenCalledWith("/chu-quan/nhan-vien?nguoi=9");
  });
  it("tiến độ hỏng thì báo đúng nguồn, danh sách vẫn đủ người", async () => {
    mo(["/training-progress"]); await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Chưa đọc được tiến độ học.")); expect(screen.getAllByRole("link", { name: /^Xem hồ sơ/ })).toHaveLength(3);
  });
});
