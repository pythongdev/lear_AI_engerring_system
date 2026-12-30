// DTN-06 (ADR-189 điểm 4, 6): thẻ *Đào tạo* và nhật ký của hồ sơ. Bảng chín mục ở nhan-vien-viec.test.tsx.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { TheDaoTao } from "../_components/nhan-vien-bai-hoc";
import { NhatKyNhanVien } from "../_components/nhan-vien-nhat-ky";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), useSearchParams: () => new URLSearchParams() }));
afterEach(cleanup);

type K = components["schemas"];
type Goi = { method: string; path: string; body: unknown };
type Tra = { status: number; body: unknown } | "mat";
const ok = (body: unknown): Tra => ({ status: 200, body });
const bai = (id: number, section: K["TrainingSection"], name: string): K["TrainingLesson"] => ({ training_lesson_id: id, section, name, steps: "Múc bột", pass_criteria: "Mười cái không rách", common_mistakes: null,
  youtube_code: null, version: 1, person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-01T02:00:00Z", hidden_at: null, hidden_by_person_id: null, hidden_by_name: null });
const KHO = [bai(1, "chung", "Rửa tay"), bai(2, "trang_banh", "Tráng mỏng"), bai(3, "trang_banh", "Tráng đều"), bai(4, "canh", "Múc canh")];
const tt = (id: number, status: K["TrainingLessonStatus"], remark: string | null = null): K["TrainingLessonProgress"] => ({ training_lesson_id: id, status,
  last_record: status === "passed" || status === "needs_coaching" ? { training_record_id: id, rating: status === "passed" ? "pass" : "not_yet", remark, person_name: "Chủ Lan", created_at: "2026-12-28T02:00:00Z" } : null,
  viewed_at: status === "viewed" ? "2026-12-27T02:00:00Z" : null });
const MAI: K["TrainingProgress"] = { person_id: 2, display_name: "Mai", role: "trang_banh", sections: [{ section: "chung", added: false }, { section: "trang_banh", added: false }],
  lessons: [tt(1, "passed"), tt(2, "needs_coaching", "Đổ nhiều bột"), tt(3, "not_started")], passed_count: 1, lesson_count: 3, next_training_lesson_id: 2 };
const gn = (id: number, them: Partial<K["TrainingRecord"]>): K["TrainingRecord"] => ({ training_record_id: id, trainee_person_id: 2, trainee_name: "Mai", remark: "Đổ nhiều bột", rating: "not_yet", training_lesson_id: 2,
  training_lesson_name: "Tráng mỏng", person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-28T02:00:00Z", hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, ...them });
const SO = [gn(1, {}), gn(2, { rating: "pass", remark: "Lần này được", created_at: "2026-12-29T02:00:00Z" }), gn(3, { training_lesson_id: 1, training_lesson_name: "Rửa tay", remark: "Bài khác" }), gn(4, { remark: "Đã ẩn", hidden_at: "2026-12-29T02:00:00Z" })];
const DANH_GIA = { staff_review_id: 7, worker_person_id: 2, period_code: "month", period_start_date: "2026-12-01", rating_code: "good", remark: "Chăm", person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-28T05:00:00Z", hidden_at: null, hidden_by_person_id: null, hidden_by_name: null };
const GHI_CHU = { staff_note_id: 8, worker_person_id: 2, body: "Muốn học canh", person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-29T05:00:00Z", hidden_at: null, hidden_by_person_id: null, hidden_by_name: null };
const viec = (id: number, content: string, them: object) => ({ assigned_task_id: id, content, assignee_person_id: 2, assignee_name: "Mai", person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-20T02:00:00Z", due_at: null, done: true, marks: [{ created_at: "2026-12-29T06:00:00Z" }], hidden_at: null, ...them });
const VIEC = [viec(1, "Lau bếp", {}), viec(2, "Chưa lau", { done: false, marks: [] }), viec(3, "Của người khác", { assignee_person_id: 3 })];

function mo(ui: React.ReactElement, o: { p?: () => K["TrainingProgress"]; tram?: string[]; ghi?: (g: Goi) => Tra; hong?: string } = {}) {
  const goi: Goi[] = [];
  render(<ApiProvider fetch={async (req: Request) => {
    const chu = await req.text(); const g: Goi = { method: req.method, path: new URL(req.url).pathname.replace(/^\/api/, ""), body: chu ? JSON.parse(chu) : undefined }; goi.push(g);
    const doc: Record<string, Tra> = { "/training-lessons": ok({ training_lessons: KHO }), "/training-progress": ok({ people: [o.p?.() ?? MAI] }), "/training-records": ok({ training_records: SO }),
      "/staff-stations": ok({ station_codes: ["quay", "trang_banh", "gap_banh", "canh", "don_ban"], staff: [{ person_id: 2, display_name: "Mai", station_codes: o.tram ?? [] }] }),
      "/staff-reviews": ok({ staff_reviews: [DANH_GIA] }), "/staff-notes": ok({ staff_notes: [GHI_CHU] }), "/assigned-tasks": ok({ assigned_tasks: VIEC }) };
    const r = g.method !== "GET" ? o.ghi?.(g) ?? ok(MAI) : g.path === o.hong ? { status: 500, body: { code: "internal_error" } } : doc[g.path];
    if (r === "mat") throw new TypeError("mất mạng");
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}>{ui}</ApiProvider>);
  return goi;
}
const hoc = (o: Parameters<typeof mo>[1] = {}) => mo(<TheDaoTao nguoi={{ person_id: 2, display_name: "Mai", start_date: null }} />, o);
const ghi = (g: Goi[]) => g.filter((x) => x.method !== "GET");
const bam = (ten: string | RegExp, goc: { getByRole: typeof screen.getByRole } = screen) => fireEvent.click(goc.getByRole("button", { name: ten }));
const ngan = () => within(screen.getByRole("dialog"));

describe("Thẻ Đào tạo (A2)", () => {
  it("bài dạy tiếp kèm lý do; bốn số lọc đúng bài theo phần", async () => {
    hoc(); const tiep = within(await screen.findByRole("region", { name: "Dạy tiếp" }));
    expect(tiep.getByText("Tráng mỏng")).toBeTruthy(); expect(tiep.getByText("Lần trước chưa được: Đổ nhiều bột")).toBeTruthy();
    expect(screen.getByText("1 trên 3 bài làm được")).toBeTruthy();
    const loc = within(screen.getByRole("group", { name: "Lọc bài theo trạng thái" }));
    expect(loc.getAllByRole("button").map((b) => b.textContent)).toEqual(["1Làm được", "1Kèm thêm", "0Chờ kèm", "1Chưa học"]);
    expect(screen.getByRole("region", { name: "Ai cũng học" })).toBeTruthy();
    bam("1Kèm thêm", loc); expect(screen.queryByRole("region", { name: "Ai cũng học" })).toBeNull();
    const phan = within(screen.getByRole("region", { name: "Tráng bánh" })); expect(phan.getAllByRole("button")).toHaveLength(1); expect(phan.getByText("0 trên 2")).toBeTruthy();
    bam("0Chờ kèm", loc); expect(screen.getByText("Không có bài nào ở trạng thái này.")).toBeTruthy();
  });
  it("mở một bài: lịch sử của đúng bài, mới nhất trước, bỏ lời đã ẩn; lối sang đúng bài; ghi nhận ngay", async () => {
    const goi = hoc(); await screen.findByRole("region", { name: "Dạy tiếp" }); bam("Xem bài");
    const so = await ngan().findByRole("list", { name: "Lịch sử ghi" });
    expect(within(so).getAllByRole("listitem").map((x) => x.textContent)).toEqual([expect.stringContaining("Lần này được"), expect.stringContaining("Đổ nhiều bột")]);
    expect(ngan().getByRole("link", { name: "Mở ở trang Đào tạo" }).getAttribute("href")).toBe("/chu-quan/dao-tao?bai=2");
    bam("Ghi nhận", ngan()); await screen.findByText("Bạn thấy thế nào?"); expect(ghi(goi)).toHaveLength(0);
  });
  it("chưa đọc được thì nói rõ và đọc lại được", async () => {
    hoc({ hong: "/training-progress" }); expect((await screen.findByRole("alert")).textContent).toContain("Chưa đọc được bài phải học.");
    expect(screen.getByRole("button", { name: "Đọc lại bài phải học" })).toBeTruthy();
  });
});

describe("Nhắc tick, thêm vị trí, đánh dấu nhanh (A3)", () => {
  const DU = { ...MAI, lessons: [tt(1, "not_started"), tt(2, "passed"), tt(3, "passed")], next_training_lesson_id: 1 };
  it("làm được hết bài một trạm thì nhắc, không tự tick; bấm mới gửi", async () => {
    const goi = hoc({ p: () => DU }); const nhac = within(await screen.findByRole("region", { name: "Làm được hết bài Tráng bánh" }));
    expect(ghi(goi)).toHaveLength(0); bam("Tick tự làm được", nhac);
    await waitFor(() => expect(ghi(goi)).toEqual([{ method: "PUT", path: "/people/2/stations/trang_banh", body: { can_do: true } }]));
  });
  it("đã tick rồi, hay còn bài chưa được, thì không nhắc", async () => {
    hoc({ p: () => DU, tram: ["trang_banh"] }); await screen.findByRole("region", { name: "Dạy tiếp" }); expect(screen.queryByText(/Đã làm được hết bài/)).toBeNull(); cleanup();
    hoc(); await screen.findByRole("region", { name: "Dạy tiếp" }); expect(screen.queryByText(/Đã làm được hết bài/)).toBeNull();
  });
  it("dạy thêm vị trí: không bày vị trí theo vai; tick gửi một lời; mất phản hồi báo chưa rõ", async () => {
    let mat = false; const goi = hoc({ ghi: () => mat ? "mat" : ok(MAI) }); await screen.findByRole("region", { name: "Dạy tiếp" }); bam("Dạy thêm vị trí");
    expect(ngan().queryByRole("checkbox", { name: /Tráng bánh/ })).toBeNull(); fireEvent.click(ngan().getByRole("checkbox", { name: /^Canh/ }));
    await waitFor(() => expect(ghi(goi)).toEqual([{ method: "PUT", path: "/people/2/training-sections/canh", body: { added: true } }]));
    await waitFor(() => expect(ngan().queryByText("Đang lưu…")).toBeNull()); mat = true; fireEvent.click(ngan().getByRole("checkbox", { name: /^Canh/ }));
    expect((await ngan().findByRole("alert")).textContent).toContain("Chưa rõ đã lưu hay chưa."); expect(ghi(goi)).toHaveLength(2);
  });
  it("người chưa có vị trí được mời chọn", async () => {
    hoc({ p: () => ({ ...MAI, role: null, sections: [{ section: "chung", added: false }], lessons: [tt(1, "not_started")], lesson_count: 1, passed_count: 0, next_training_lesson_id: 1 }) });
    bam("Chọn vị trí", within(await screen.findByRole("region", { name: "Chưa chọn vị trí" }))); expect(ngan().getAllByRole("checkbox")).toHaveLength(5);
  });
  it("đánh dấu nhanh: phải chọn phần; bấm lặp vẫn một lời mỗi phần; phần không còn bài thì tắt", async () => {
    const goi = hoc(); await screen.findByRole("region", { name: "Dạy tiếp" }); bam("Đánh dấu nhanh"); bam("Đánh dấu làm được", ngan());
    expect(ngan().getByRole("alert").textContent).toBe("Chọn ít nhất một phần."); expect(ghi(goi)).toHaveLength(0);
    expect(ngan().getByRole<HTMLButtonElement>("checkbox", { name: /Ai cũng học/ }).disabled).toBe(true);
    fireEvent.click(ngan().getByRole("checkbox", { name: /Tráng bánh/ })); const nut = ngan().getByRole("button", { name: "Đánh dấu làm được" }); fireEvent.click(nut); fireEvent.click(nut);
    expect(await screen.findByText("Đã đánh dấu làm được: Tráng bánh.")).toBeTruthy(); expect(ghi(goi).map((g) => g.path)).toEqual(["/people/2/training-sections/trang_banh/quick-pass"]);
  });
});

describe("Nhật ký (A4)", () => {
  it("gộp bốn sổ theo ngày, mới trước; bỏ dòng ẩn, việc chưa xong, người khác; lọc theo loại", async () => {
    mo(<NhatKyNhanVien nguoi={2} />); await screen.findByText("Ghi chú riêng"); await screen.findByText("Đánh giá: Tốt"); await screen.findByText("Xong việc"); await screen.findByText("Làm được: Tráng mỏng");
    expect(screen.getAllByRole("region", { name: /^Ngày/ }).map((x) => x.getAttribute("aria-label"))).toEqual(["Ngày 29/12/2026", "Ngày 28/12/2026"]);
    expect(within(screen.getByRole("region", { name: "Ngày 29/12/2026" })).getAllByRole("listitem").map((x) => x.textContent)).toEqual(["Xong việcLau bếp", "Ghi chú riêngMuốn học canh", "Làm được: Tráng mỏngLần này được"]);
    for (const x of ["Đã ẩn", "Chưa lau", "Của người khác"]) expect(screen.queryByText(x)).toBeNull();
    bam("Đánh giá", within(screen.getByRole("group", { name: "Lọc nhật ký" }))); expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });
  it("một sổ hỏng thì nói rõ nhật ký có thể thiếu, vẫn bày các sổ khác", async () => {
    mo(<NhatKyNhanVien nguoi={2} />, { hong: "/staff-notes" }); expect((await screen.findByRole("alert")).textContent).toContain("Chưa đọc được ghi chú"); expect(await screen.findByText("Xong việc")).toBeTruthy();
  });
});
