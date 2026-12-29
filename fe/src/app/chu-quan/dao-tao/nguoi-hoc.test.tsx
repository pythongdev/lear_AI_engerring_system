// DTN-04 (ADR-189 điểm 4, 6): hôm nay nên làm, ghi nhận theo bài, người học và ai thay được ai.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useSyncExternalStore } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import PageQuay from "@/app/quay/dao-tao/page";
import Page from "./page";

const nav = vi.hoisted(() => ({ search: "", listeners: new Set<() => void>() }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(useSyncExternalStore((fn) => { nav.listeners.add(fn); return () => { nav.listeners.delete(fn); }; }, () => nav.search)),
  useRouter: () => ({ replace: (url: string) => { nav.search = url.split("?")[1] ?? ""; nav.listeners.forEach((fn) => fn()); } }),
  usePathname: () => "/chu-quan/dao-tao",
}));
afterEach(() => { cleanup(); nav.search = ""; });

type K = components["schemas"];
type Goi = { method: string; path: string; body: Record<string, unknown> | undefined };
type Tra = { status: number; body: unknown } | "mat";
const ok = (body: unknown): Tra => ({ status: 200, body });
const bai = (id: number, section: K["TrainingSection"], name: string, youtube_code: string | null = null): K["TrainingLesson"] => ({
  training_lesson_id: id, section, name, steps: "Múc bột", pass_criteria: "Mười cái không rách", common_mistakes: null, youtube_code, version: 1,
  person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-29T02:00:00Z", hidden_at: null, hidden_by_person_id: null, hidden_by_name: null });
const KHO = [bai(1, "chung", "Rửa tay", "dQw4w9WgXcQ"), bai(2, "trang_banh", "Tráng mỏng"), bai(3, "quay", "Thu tiền")];
const tt = (id: number, status: K["TrainingLessonStatus"], remark: string | null = null): K["TrainingLessonProgress"] => ({ training_lesson_id: id, status,
  last_record: status === "passed" || status === "needs_coaching" ? { training_record_id: id, rating: status === "passed" ? "pass" : "not_yet", remark, person_name: "Chủ Lan", created_at: "2026-12-28T02:00:00Z" } : null,
  viewed_at: status === "viewed" ? "2026-12-28T02:00:00Z" : null });
const nguoi = (person_id: number, display_name: string, role: K["TrainingProgress"]["role"], lessons: K["TrainingLessonProgress"][], tiep: number | null): K["TrainingProgress"] => ({
  person_id, display_name, role, sections: [], lessons, passed_count: lessons.filter((x) => x.status === "passed").length, lesson_count: lessons.length, next_training_lesson_id: tiep });
const MAI = nguoi(2, "Mai", "trang_banh", [tt(1, "viewed"), tt(2, "needs_coaching", "Đổ nhiều bột")], 2);
const TU = nguoi(3, "Chú Tư", "trang_banh", [tt(1, "passed"), tt(2, "not_started")], 2);
const HA = nguoi(4, "Hà", null, [tt(1, "viewed")], 1);
const cong = (worker_person_id: number, cancelled_at: string | null = null) => ({ attendance_day_id: worker_person_id, worker_person_id, cancelled_at });
const gn = (id: number, them: Partial<K["TrainingRecord"]>): K["TrainingRecord"] => ({ training_record_id: id, trainee_person_id: 2, trainee_name: "Mai", remark: "Cuốn đều", rating: "pass", training_lesson_id: null,
  training_lesson_name: null, person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-28T02:00:00Z", hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, ...them });
function mo(o: { nguoi?: () => K["TrainingProgress"][]; cong?: () => Tra; kho?: K["TrainingLesson"][]; so?: K["TrainingRecord"][]; ghi?: (g: Goi) => Tra; quay?: boolean } = {}) {
  const goi: Goi[] = [];
  render(<ApiProvider fetch={async (req: Request) => {
    const u = new URL(req.url); const chu = await req.text();
    const g: Goi = { method: req.method, path: u.pathname.replace(/^\/api/, "") + u.search, body: chu ? JSON.parse(chu) : undefined }; goi.push(g);
    const doc: [string, () => Tra][] = [["/training-lessons", () => ok({ training_lessons: o.kho ?? KHO })], ["/training-progress", () => ok({ people: o.nguoi?.() ?? [MAI, TU, HA] })],
      ["/attendance-days", () => o.cong?.() ?? ok({ attendance_days: [cong(2), cong(3), cong(4, "2026-12-29T01:00:00Z")] })], ["/training-records", () => ok({ training_records: o.so ?? [] })],
      ["/staff-stations", () => ok({ station_codes: ["quay", "trang_banh", "gap_banh", "canh", "don_ban"], staff: [{ person_id: 2, display_name: "Mai", station_codes: ["trang_banh"] }, { person_id: 3, display_name: "Chú Tư", station_codes: ["trang_banh", "gap_banh"] }] })],
      ["/people", () => ok({ people: [] })], ["/assigned-tasks", () => ok({ assigned_tasks: [] })]];
    const r = g.method !== "GET" ? o.ghi?.(g) ?? { status: 201, body: gn(9, { training_lesson_id: 2 }) } : doc.find(([p]) => g.path.startsWith(p))![1]();
    if (r === "mat") throw new TypeError("mất mạng");
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}>{o.quay ? <PageQuay /> : <Page />}</ApiProvider>);
  return goi;
}
const ghi = (g: Goi[]) => g.filter((x) => x.method !== "GET");
const bam = (goc: { getByRole: typeof screen.getByRole }, ten: string | RegExp) => fireEvent.click(goc.getByRole("button", { name: ten }));
const nenLam = () => screen.findByRole("region", { name: "Hôm nay nên làm" });

describe("Hôm nay nên làm (A1)", () => {
  it("chỉ nêu người có ô công còn sống và có bài chờ kèm; thêm một bài nên quay", async () => {
    mo(); const k = await nenLam();
    await within(k).findByText("Kèm Mai"); expect(within(k).getByText("1 bài chờ kèm, 1 bài cần kèm thêm")).toBeTruthy();
    expect(within(k).queryByText("Kèm Chú Tư")).toBeNull(); expect(within(k).queryByText("Kèm Hà")).toBeNull();
    expect(within(k).getByText("Tráng mỏng")).toBeTruthy(); expect(within(k).getByText("Quay video, 2 người đang cần")).toBeTruthy();
  });
  it("không có gì để làm thì khối không hiện; quầy không có khối và không gọi cửa của chủ quán", async () => {
    mo({ nguoi: () => [nguoi(2, "Mai", null, [tt(1, "passed")], null)] }); await screen.findByText(/1 trên 1 người làm được/);
    expect(screen.queryByText("Hôm nay nên làm")).toBeNull(); cleanup();
    const goi = mo({ quay: true }); await screen.findByText("Tráng mỏng"); bam(screen, "Người học"); await screen.findByText("Chú Tư");
    expect(screen.queryByText("Hôm nay nên làm")).toBeNull(); expect(screen.queryByText("Ai thay được ai")).toBeNull(); expect(screen.queryByRole("alert")).toBeNull();
    expect(goi.some((g) => /attendance-days|staff-stations/.test(g.path))).toBe(false); expect(screen.queryByRole("link", { name: /hồ sơ/ })).toBeNull();
  });
  it("ô công chưa đọc được thì nói rõ, không đoán ai có mặt", async () => {
    mo({ cong: () => ({ status: 403, body: { code: "owner_only" } }) });
    expect(await screen.findByText(/Chưa đọc được ô công hôm nay/, undefined, { timeout: 8000 })).toBeTruthy(); expect(screen.queryByText("Kèm Mai")).toBeNull();
  }, 10000);
});

describe("Ghi nhận theo bài (A2)", () => {
  const moGhi = async () => {
    bam(within(await nenLam()), await waitFor(() => { screen.getByText("Kèm Mai"); return /Kèm Mai/; }));
    const d = await screen.findByRole("dialog", { name: "Kèm Mai" }); expect(within(d).getByText("Lần trước chưa được: Đổ nhiều bột")).toBeTruthy();
    bam(within(d), "Ghi nhận bài Tráng mỏng"); return screen.findByRole("dialog", { name: "Ghi nhận Mai" });
  };
  it("nhắc tiêu chí; thiếu chọn hay thiếu lời thì báo ở ô, không gửi; đủ thì gửi một lần rồi đọc lại", async () => {
    const goi = mo(); const d = await moGhi(); expect(within(d).getByText("Mười cái không rách")).toBeTruthy();
    bam(within(d), "Lưu ghi nhận"); expect(await within(d).findByText("Chọn một trong hai.")).toBeTruthy();
    bam(within(d), "Cần kèm thêm"); bam(within(d), "Lưu ghi nhận");
    expect(await within(d).findByText("Ghi chỗ chưa được để lần sau kèm đúng chỗ.")).toBeTruthy(); expect(ghi(goi)).toHaveLength(0);
    fireEvent.change(within(d).getByLabelText("Chỗ nào chưa được"), { target: { value: " Còn dày " } });
    const truoc = goi.filter((g) => g.path === "/training-progress").length;
    const nut = within(d).getByRole("button", { name: "Lưu ghi nhận" }); fireEvent.click(nut); fireEvent.click(nut);
    expect(await screen.findByText("Đã ghi nhận Mai, bài Tráng mỏng.")).toBeTruthy(); expect(screen.getByRole("dialog", { name: "Kèm Mai" })).toBeTruthy();
    expect(ghi(goi)).toEqual([{ method: "POST", path: "/training-records", body: { trainee_person_id: 2, training_lesson_id: 2, rating: "not_yet", remark: "Còn dày", submission_code: expect.any(String) } }]);
    expect(goi.filter((g) => g.path === "/training-progress").length).toBeGreaterThan(truoc);
  });
  it("mất phản hồi thì báo chưa rõ, không tự gửi lại; bấm lại giữ nguyên dấu", async () => {
    let hong = true; const goi = mo({ ghi: () => hong ? "mat" : ok(gn(9, { training_lesson_id: 2 })) }); const d = await moGhi();
    bam(within(d), "Làm được"); bam(within(d), "Lưu ghi nhận"); expect(await within(d).findByText(/Chưa rõ đã ghi hay chưa/)).toBeTruthy(); expect(ghi(goi)).toHaveLength(1);
    hong = false; bam(within(d), "Lưu ghi nhận"); await screen.findByText(/Đã ghi nhận Mai/);
    expect(ghi(goi)[1].body!.submission_code).toBe(ghi(goi)[0].body!.submission_code);
  });
  it("quầy ghi được từ ngăn bài học", async () => {
    nav.search = "bai=2"; const goi = mo({ quay: true }); const d = await screen.findByRole("dialog", { name: "Tráng mỏng" });
    await within(d).findByText("0 trên 2 người làm được"); bam(within(d), "Ghi nhận Chú Tư");
    const f = await screen.findByRole("dialog", { name: "Ghi nhận Chú Tư" }); bam(within(f), "Làm được"); bam(within(f), "Lưu ghi nhận");
    await waitFor(() => expect(ghi(goi)).toHaveLength(1)); expect(ghi(goi)[0].body).toMatchObject({ trainee_person_id: 3, training_lesson_id: 2, rating: "pass" });
    expect(await screen.findByRole("dialog", { name: "Tráng mỏng" })).toBeTruthy();
  });
});

describe("Người học (A3) và sổ ghi nhận (A4)", () => {
  it("năm trạm, dưới hai người thì thiếu người thay; từng người có tiến độ, bài dạy tiếp, lối sang hồ sơ", async () => {
    mo(); await screen.findByText("Rửa tay"); bam(screen, "Người học");
    const k = await screen.findByRole("region", { name: "Ai thay được ai" });
    await within(k).findByText("Mai, Chú Tư"); expect(within(k).getAllByRole("listitem")).toHaveLength(5); expect(within(k).getAllByText("Thiếu người thay")).toHaveLength(4);
    const ds = screen.getByRole("list", { name: "Người học" }); const [mai] = within(ds).getAllByRole("listitem");
    expect(within(mai).getByText(/0 trên 2 bài làm được, 1 bài chờ kèm/)).toBeTruthy(); expect(within(mai).getByText("Tráng mỏng")).toBeTruthy();
    expect(within(mai).getByRole("link", { name: "Mở hồ sơ Mai" }).getAttribute("href")).toBe("/chu-quan/nhan-vien?nguoi=2"); expect(within(ds).getByText("Chưa chọn vị trí")).toBeTruthy();
    for (const d of ["Danh sách", "Gọn"]) { bam(screen, d); expect(within(screen.getByRole("list", { name: "Người học" })).getAllByRole("listitem")).toHaveLength(3); }
  });
  it("ghi nhận cũ không gắn bài vẫn đọc, sửa được; ghi nhận gắn bài buộc giữ đánh giá", async () => {
    nav.search = "muc=ghi-nhan"; const goi = mo({ so: [gn(5, {}), gn(6, { training_lesson_id: 2, training_lesson_name: "Tráng mỏng", rating: "not_yet", remark: "Còn dày" })], ghi: () => ok(gn(5, {})) });
    const ds = await screen.findByRole("list", { name: "Danh sách ghi nhận" }); expect(within(ds).getByText("Không gắn bài nào")).toBeTruthy(); expect(within(ds).getByText("Bài: Tráng mỏng")).toBeTruthy();
    bam(screen, "Sửa ghi nhận 5"); const f = screen.getByRole("form", { name: "Sửa ghi nhận 5" }); fireEvent.change(within(f).getByLabelText("Đánh giá"), { target: { value: "" } });
    fireEvent.change(within(f).getByLabelText("Lý do"), { target: { value: "Nhầm" } }); bam(within(f), "Lưu thay đổi");
    await waitFor(() => expect(ghi(goi)[0]?.body).toEqual({ remark: "Cuốn đều", rating: null, reason: "Nhầm" }));
    bam(screen, "Sửa ghi nhận 6"); const g = screen.getByRole("form", { name: "Sửa ghi nhận 6" }); expect(within(g).queryByRole("option", { name: "Chưa đánh giá" })).toBeNull();
    fireEvent.change(within(g).getByLabelText("Nhận xét"), { target: { value: "" } }); fireEvent.change(within(g).getByLabelText("Lý do"), { target: { value: "Nhầm" } }); bam(within(g), "Lưu thay đổi");
    expect(await within(g).findByText("Ghi chỗ chưa được để lần sau kèm đúng chỗ.")).toBeTruthy(); expect(ghi(goi)).toHaveLength(1);
  });
});
