// DTN-03 (ADR-189 điểm 1, 2, 3): kho bài học ở trang Đào tạo, khung chủ quán và khung quầy.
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

type Bai = components["schemas"]["TrainingLesson"];
type Goi = { method: string; path: string; body: Record<string, unknown> | undefined };
type Tra = { status: number; body: unknown } | "mat";
const bai = (id: number, section: Bai["section"], name: string, them: Partial<Bai> = {}): Bai => ({
  training_lesson_id: id, section, name, steps: "Múc bột\nXoay muôi", pass_criteria: "Mười cái không rách", common_mistakes: null, youtube_code: null, version: 1,
  person_id: 1, person_name: "Chủ Lan", created_at: "2026-12-29T02:00:00Z", hidden_at: null, hidden_by_person_id: null, hidden_by_name: null, ...them });
const BA = [bai(1, "chung", "Rửa tay"), bai(2, "trang_banh", "Tráng mỏng", { youtube_code: "dQw4w9WgXcQ", common_mistakes: "Đổ nhiều bột" }), bai(3, "trang_banh", "Đập trứng")];
function mo(o: { ds?: () => Bai[]; doc?: () => Tra; ghi?: (g: Goi) => Tra; quay?: boolean } = {}) {
  const goi: Goi[] = [];
  render(<ApiProvider fetch={async (req: Request) => {
    const u = new URL(req.url); const chu = await req.text();
    const g: Goi = { method: req.method, path: u.pathname.replace(/^\/api/, "") + u.search, body: chu ? JSON.parse(chu) : undefined };
    goi.push(g);
    const r: Tra = g.method !== "GET" ? o.ghi?.(g) ?? { status: 200, body: BA[0] }
      : g.path === "/training-lessons" ? o.doc?.() ?? { status: 200, body: { training_lessons: o.ds?.() ?? BA } }
      : g.path === "/training-progress" ? { status: 200, body: { people: [] } } : g.path.startsWith("/attendance-days") ? { status: 200, body: { attendance_days: [] } }
      : g.path.startsWith("/training-records") ? { status: 200, body: { training_records: [] } } : g.path === "/people" ? { status: 200, body: { people: [] } } : { status: 200, body: { assigned_tasks: [] } };
    if (r === "mat") throw new TypeError("mất mạng");
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}>{o.quay ? <PageQuay /> : <Page />}</ApiProvider>);
  return goi;
}
const ghi = (g: Goi[]) => g.filter((x) => x.method !== "GET");
const bam = (ten: string | RegExp) => fireEvent.click(screen.getByRole("button", { name: ten }));
const go = (f: HTMLElement, o: string | RegExp, v: string) => fireEvent.change(within(f).getByLabelText(o), { target: { value: v } });
const moBai = async (ten: RegExp) => { fireEvent.click(await screen.findByRole("button", { name: ten })); return screen.findByRole("dialog"); };

describe("Kho bài học — danh sách (A1)", () => {
  it("đầu trang đếm bài và video; bài chia theo phần, đúng thứ tự phần", async () => {
    mo(); expect(await screen.findByText("3 bài, 1 bài có video")).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["Ai cũng học1 bài", "Tráng bánh2 bài"]);
  });
  it("lọc vị trí, lọc chưa có video; rỗng thì nói rõ", async () => {
    mo(); await screen.findByText("Rửa tay");
    bam(/^Tráng bánh/); expect(screen.queryByText("Rửa tay")).toBeNull();
    bam("Chưa có video: 1 bài"); expect(screen.queryByText("Tráng mỏng")).toBeNull(); expect(screen.getByText("Đập trứng")).toBeTruthy();
    bam(/^Canh/); expect(screen.getByText("Không có bài nào ở đây.")).toBeTruthy();
  });
  it("ba dạng cùng số bài, mở sẵn Thẻ", async () => {
    mo(); await screen.findByText("Rửa tay");
    expect(screen.getByRole("button", { name: "Thẻ" }).getAttribute("aria-pressed")).toBe("true");
    for (const d of ["Thẻ", "Danh sách", "Gọn"]) { bam(d); for (const b of BA) expect(screen.getByText(b.name)).toBeTruthy(); }
  });
  it("bìa là ảnh của video; ảnh hỏng hay video đã mất thì về ảnh của phần", async () => {
    mo(); const nut = await screen.findByRole("button", { name: /Tráng mỏng/ });
    const anh = () => nut.querySelector("img")!;
    expect(anh().getAttribute("src")).toBe("https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg");
    fireEvent.error(anh()); expect(anh().getAttribute("src")).toBe("/images/dao-tao/trang-banh.webp");
  });
  it("lỗi đọc có nút đọc lại; chưa có bài thì mời thêm", async () => {
    let hong = true; mo({ doc: () => hong ? { status: 500, body: { code: "internal_error" } } : { status: 200, body: { training_lessons: [] } } });
    const nut = await screen.findByRole("button", { name: "Đọc lại bài học" }, { timeout: 8000 }); hong = false; fireEvent.click(nut);
    expect(await screen.findByText(/Chưa có bài học nào/)).toBeTruthy();
  }, 10000);
});

describe("Kho bài học — xem một bài (A2)", () => {
  it("đủ bước, tiêu chí, lỗi; chỉ nối YouTube khi bấm phát; luôn còn nút mở YouTube", async () => {
    mo(); const d = await moBai(/Tráng mỏng/);
    for (const x of ["Múc bột", "Xoay muôi", "Mười cái không rách", "Đổ nhiều bột"]) expect(within(d).getByText(x)).toBeTruthy();
    expect(d.querySelector("iframe")).toBeNull();
    fireEvent.click(within(d).getByRole("button", { name: "Xem video Tráng mỏng" }));
    expect(d.querySelector("iframe")!.getAttribute("src")).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ\?/);
    expect(within(d).getByRole("link", { name: "Mở trên YouTube" }).getAttribute("href")).toBe("https://youtu.be/dQw4w9WgXcQ");
    expect(within(d).getByText("Múc bột")).toBeTruthy();
  });
  it("?bai= mở thẳng bài; bài không còn thì nói rõ", async () => {
    nav.search = "bai=3"; mo(); expect(within(await screen.findByRole("dialog")).getByText("Đập trứng")).toBeTruthy(); cleanup();
    nav.search = "bai=99"; mo(); expect(await screen.findByText(/Không tìm thấy bài này/)).toBeTruthy();
  });
});

describe("Kho bài học — chủ quán sửa (A3)", () => {
  const moThem = async () => { await screen.findByText("Rửa tay"); bam("Thêm bài"); return screen.findByRole("form", { name: "Thêm bài" }); };
  const dien = (f: HTMLElement) => { go(f, "Tên bài", " Gói mang về "); go(f, /^Các bước/, "Lau hộp"); go(f, "Thế nào là làm được", "Hộp khô"); };
  it("thiếu ô thì không gửi; đủ thì gửi một lần, có dấu, rồi đọc lại", async () => {
    const g = mo({ ghi: () => ({ status: 201, body: bai(9, "gap_banh", "Gói mang về") }) }); const f = await moThem();
    fireEvent.submit(f); expect(await within(f).findByText("Đặt tên cho bài.")).toBeTruthy(); expect(ghi(g)).toHaveLength(0);
    dien(f); go(f, "Ai phải học", "gap_banh"); fireEvent.submit(f); fireEvent.submit(f);
    expect(await screen.findByText("Đã thêm vào phần Gấp bánh.")).toBeTruthy();
    expect(ghi(g)).toEqual([{ method: "POST", path: "/training-lessons", body: { name: "Gói mang về", section: "gap_banh", youtube_link: null, steps: "Lau hộp", pass_criteria: "Hộp khô", common_mistakes: null, submission_code: expect.stringMatching(/^[0-9a-f-]{36}$/) } }]);
    expect(g.filter((x) => x.path === "/training-lessons" && x.method === "GET")).toHaveLength(2);
  });
  it("link sai báo ở ô, chữ đã gõ còn nguyên; ngăn nhắc Không công khai và tỉ lệ", async () => {
    mo({ ghi: () => ({ status: 400, body: { code: "invalid_request", field: "youtube_link" } }) }); const f = await moThem();
    dien(f); go(f, /^Link YouTube/, "https://youtube.com/@quan"); fireEvent.submit(f);
    await waitFor(() => expect(within(f).getByLabelText(/^Link YouTube/).getAttribute("aria-invalid")).toBe("true"));
    expect(within(f).getByText(/không phải một video YouTube/)).toBeTruthy();
    expect((within(f).getByLabelText(/^Các bước/) as HTMLTextAreaElement).value).toBe("Lau hộp");
    expect(within(f).getByText("Không công khai")).toBeTruthy(); expect(within(f).getByText(/tỉ lệ bột, canh và nước chấm/)).toBeTruthy();
  });
  it("mất phản hồi lúc thêm thì báo chưa rõ, bấm lại giữ nguyên dấu", async () => {
    let lan = 0; const g = mo({ ghi: () => ++lan === 1 ? "mat" : { status: 200, body: bai(9, "chung", "Gói mang về") } }); const f = await moThem();
    dien(f); fireEvent.submit(f); expect(await within(f).findByText(/Chưa rõ đã lưu hay chưa/)).toBeTruthy(); expect(ghi(g)).toHaveLength(1);
    fireEvent.submit(f); await screen.findByText("Đã thêm vào phần Ai cũng học.");
    expect(ghi(g)[0].body!.submission_code).toBe(ghi(g)[1].body!.submission_code);
  });
  it("sửa bài giữ video đang có và gửi số bản đã đọc", async () => {
    const g = mo(); await moBai(/Tráng mỏng/); bam("Sửa bài"); const f = await screen.findByRole("form", { name: "Sửa bài" });
    go(f, "Tên bài", "Tráng thật mỏng"); fireEvent.submit(f); await screen.findAllByText("Đã lưu bài.");
    expect(ghi(g)).toEqual([{ method: "PUT", path: "/training-lessons/2", body: { name: "Tráng thật mỏng", section: "trang_banh", steps: "Múc bột\nXoay muôi", pass_criteria: "Mười cái không rách", common_mistakes: "Đổ nhiều bột", youtube_link: "https://youtu.be/dQw4w9WgXcQ", version: 1 } }]);
  });
  it("người khác vừa sửa thì báo, chữ đã gõ còn; lần lưu của chính mình đã vào thì coi là xong", async () => {
    let ds = BA; mo({ ds: () => ds, ghi: () => { ds = [bai(1, "chung", "Người khác đổi", { version: 2 })]; return { status: 409, body: { code: "training_lesson_changed" } }; } });
    await moBai(/Rửa tay/); bam("Sửa bài"); let f = await screen.findByRole("form", { name: "Sửa bài" });
    go(f, "Tên bài", "Rửa tay kỹ"); fireEvent.submit(f); expect(await within(f).findByText(/vừa được sửa ở nơi khác/)).toBeTruthy();
    expect((within(f).getByLabelText("Tên bài") as HTMLInputElement).value).toBe("Rửa tay kỹ"); cleanup(); nav.search = "";
    ds = BA; mo({ ds: () => ds, ghi: () => { ds = [bai(1, "chung", "Rửa tay kỹ", { version: 2 })]; return "mat"; } });
    await moBai(/Rửa tay/); bam("Sửa bài"); f = await screen.findByRole("form", { name: "Sửa bài" });
    go(f, "Tên bài", "Rửa tay kỹ"); fireEvent.submit(f); expect((await screen.findAllByText("Đã lưu bài.")).length).toBeGreaterThan(0);
  });
  it("dán link, gỡ video, ẩn có lý do", async () => {
    const g = mo(); await moBai(/Đập trứng/); bam("Dán link YouTube"); let f = await screen.findByRole("form", { name: "Dán link YouTube" });
    fireEvent.submit(f); expect(await within(f).findByText("Dán link video vào đây.")).toBeTruthy(); expect(ghi(g)).toHaveLength(0);
    go(f, "Link video", "https://youtu.be/aaaaaaaaaaa"); fireEvent.submit(f); await screen.findAllByText("Đã lưu video.");
    expect(ghi(g)[0].body).toMatchObject({ youtube_link: "https://youtu.be/aaaaaaaaaaa", name: "Đập trứng", version: 1 }); cleanup(); nav.search = "";
    const g2 = mo(); await moBai(/Tráng mỏng/); bam("Gỡ video"); fireEvent.submit(await screen.findByRole("form", { name: "Gỡ video" })); await screen.findAllByText(/Đã gỡ video/);
    expect(ghi(g2)[0].body).toMatchObject({ youtube_link: null, steps: "Múc bột\nXoay muôi" });
    bam("Ẩn bài"); f = await screen.findByRole("form", { name: "Ẩn bài" }); fireEvent.submit(f); expect(await within(f).findByText(/Ghi lý do/)).toBeTruthy();
    go(f, "Lý do", "Trùng bài"); fireEvent.submit(f); await screen.findAllByText("Đã ẩn bài.");
    expect(ghi(g2)[1]).toEqual({ method: "POST", path: "/training-lessons/2/hiding", body: { reason: "Trùng bài" } });
  });
  it("ẩn xong thì đóng hết ngăn, nói đã ẩn, không báo như bài bị mất", async () => {
    let ds = BA; const g = mo({ ds: () => ds, ghi: () => { ds = BA.filter((b) => b.training_lesson_id !== 1); return { status: 200, body: BA[0] }; } });
    await moBai(/Rửa tay/); bam("Ẩn bài"); const f = await screen.findByRole("form", { name: "Ẩn bài" }); go(f, "Lý do", "Trùng bài"); fireEvent.submit(f);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByText("Đã ẩn bài.").getAttribute("role")).toBe("status"); expect(screen.queryByText(/Không tìm thấy bài này/)).toBeNull();
    expect(nav.search).toBe(""); expect(screen.queryByText("Rửa tay")).toBeNull(); expect(ghi(g)).toHaveLength(1);
  });
});

it("quầy đọc cùng danh sách, không có nút thêm, sửa, ẩn hay đổi video (A4)", async () => {
  mo({ quay: true }); const d = await moBai(/Tráng mỏng/); expect(within(d).getByText("Múc bột")).toBeTruthy();
  for (const ten of ["Thêm bài", "Sửa bài", "Ẩn bài", "Đổi video", "Gỡ video"]) expect(screen.queryByRole("button", { name: ten, hidden: true })).toBeNull();
});
