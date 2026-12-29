import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ApiProvider } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { DaoTaoNguoi } from "../_components/nhan-vien-dao-tao";

type GhiNhan = components["schemas"]["TrainingRecord"];
const record = (id: number, rating: GhiNhan["rating"], extra: Partial<GhiNhan> = {}): GhiNhan => ({
  training_record_id: id, training_lesson_id: null, training_lesson_name: null, trainee_person_id: 3, trainee_name: "Hoa", remark: `Nhận xét ${id}`, rating,
  person_id: 1, person_name: "Lan", created_at: "2026-12-06T18:30:00Z",
  hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, ...extra,
});
const records = [record(1, "pass"), record(2, "not_yet"), record(3, "pass"), record(4, null),
  record(5, "not_yet", { hidden_at: "2026-12-07T02:00:00Z" }), record(6, "not_yet", { trainee_person_id: 9 })];
afterEach(cleanup);
function mo(response = () => ({ status: 200, body: { training_records: records } as unknown })) {
  const calls: URL[] = [];
  render(<ApiProvider fetch={async (req) => {
    calls.push(new URL(req.url)); const r = response();
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}><DaoTaoNguoi nguoi={3} /></ApiProvider>);
  return calls;
}
describe("NV-12 — đào tạo", () => {
  it("dùng lọc người sống, nhóm giữ thứ tự backend, người ghi và ngày Việt Nam; link Đào tạo đúng", async () => {
    const calls = mo();
    const pass = await screen.findByRole("region", { name: "Đã làm được" });
    expect(within(pass).getAllByRole("listitem").map((r) => r.textContent)).toEqual([
      "Nhận xét 1Người ghi: Lan · Ngày: 07/12/2026", "Nhận xét 3Người ghi: Lan · Ngày: 07/12/2026",
    ]);
    expect(within(screen.getByRole("region", { name: "Cần đào tạo" })).getByText("Nhận xét 2")).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Nhận xét gần nhất" })).getByText("Nhận xét 4")).toBeTruthy();
    expect(screen.queryByText("Nhận xét 5")).toBeNull(); expect(screen.queryByText("Nhận xét 6")).toBeNull();
    expect(screen.getByText("Trạng thái chung: —")).toBeTruthy();
    expect(Object.fromEntries(calls[0].searchParams)).toEqual({ trainee_person_id: "3" });
    expect(screen.getByRole("link", { name: "Mở trang Đào tạo" }).getAttribute("href")).toBe("/chu-quan/dao-tao?nguoi=3");
  });
  it("trạng thái chung theo canDaoTao: dòng sống cuối not_yet thì cần, pass ẩn không thay", async () => {
    mo(() => ({ status: 200, body: { training_records: [record(1, "pass"), record(2, "not_yet"),
      record(3, "pass", { hidden_at: "2026-12-07T02:00:00Z" })] } }));
    expect(await screen.findByText("Trạng thái chung: Cần đào tạo")).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Nhận xét gần nhất" })).getByText("Nhận xét 2")).toBeTruthy();
  });
  it("dòng cuối chỉ đánh giá, không nhận xét vẫn là gần nhất; không quay về nhận xét cũ", async () => {
    mo(() => ({ status: 200, body: { training_records: [record(1, "not_yet"), record(2, "pass", { remark: null })] } }));
    expect(await screen.findByText("Trạng thái chung: —")).toBeTruthy();
    const last = within(screen.getByRole("region", { name: "Nhận xét gần nhất" }));
    expect(last.getByText("Chưa có nhận xét.")).toBeTruthy(); expect(last.queryByText("Nhận xét 1")).toBeNull();
  });
  it("rỗng phân biệt với lỗi", async () => {
    mo(() => ({ status: 200, body: { training_records: [] } }));
    expect(await screen.findByText("Chưa có ghi nhận nào.")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("lỗi đầu không bày rỗng hay suy trạng thái, Đọc lại chỉ gọi khi bấm", async () => {
    let fail = true;
    const calls = mo(() => ({ status: fail ? 403 : 200, body: fail ? { code: "owner_only" } : { training_records: records } }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Chỉ chủ quán"));
    expect(screen.queryByText("Chưa có ghi nhận nào.")).toBeNull();
    expect(screen.queryByText("Trạng thái chung: —")).toBeNull(); expect(calls).toHaveLength(1);
    fail = false; fireEvent.click(screen.getByRole("button", { name: "Đọc lại" }));
    expect(await screen.findByText("Nhận xét 4")).toBeTruthy(); expect(calls).toHaveLength(2);
  });
  it("đọc lại lỗi giữ bản cũ có cảnh báo và mốc", async () => {
    let fail = false;
    mo(() => ({ status: fail ? 500 : 200, body: fail ? { code: "internal_error" } : { training_records: records } }));
    await screen.findByText("Nhận xét 4"); fail = true;
    fireEvent.click(screen.getByRole("button", { name: "Đọc lại" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("bản đọc trước, lúc"));
    expect(screen.getByText("Nhận xét 4")).toBeTruthy();
  });
});
