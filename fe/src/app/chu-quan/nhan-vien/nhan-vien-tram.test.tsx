// TKY-22 (ADR-187 điểm 8): chủ quán tick người này làm được trạm nào.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ApiProvider } from "@/lib/api/provider";

import { TomTatTram, TramNhanVien } from "../_components/nhan-vien-tram";

afterEach(cleanup);
const NAM = ["quay", "trang_banh", "gap_banh", "canh", "don_ban"];
type Tra = { status: number; body: unknown };
function mo(o: { doc?: () => Tra; ghi?: () => Tra | Promise<Tra> } = {}) {
  let co = ["gap_banh"]; const goi: { method: string; path: string; body: unknown }[] = [];
  render(<ApiProvider fetch={async (req: Request) => {
    const raw = await req.text(), path = new URL(req.url).pathname, body = raw ? JSON.parse(raw) : undefined; goi.push({ method: req.method, path, body });
    let r: Tra;
    if (req.method === "GET") r = o.doc?.() ?? { status: 200, body: { station_codes: NAM, staff: [{ person_id: 3, display_name: "Hoa", station_codes: co }, { person_id: 4, display_name: "Tuấn", station_codes: ["canh"] }] } };
    else { r = await o.ghi?.() ?? { status: 200, body: { person_id: 3, display_name: "Hoa", station_codes: co } }; if (r.status === 200) { const t = path.split("/").pop()!; co = body.can_do ? [...co, t] : co.filter((x) => x !== t); } }
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json" } });
  }}><p data-testid="tom"><TomTatTram nguoi={3} /></p><TramNhanVien nguoi={{ person_id: 3, display_name: "Hoa", start_date: null }} /></ApiProvider>);
  return goi;
}
const nhom = async () => within(await screen.findByRole("group", { name: "Việc Hoa làm được" }));
const dangTick = (g: Awaited<ReturnType<typeof nhom>>) => g.getAllByRole("checkbox").filter((x) => x.getAttribute("aria-checked") === "true").map((x) => x.closest("label")!.textContent);

describe("TKY-22 — làm được việc gì", () => {
  it("bày năm việc và dấu của đúng người; tick gửi một trạm, rồi đọc lại", async () => {
    const goi = mo(); const g = await nhom();
    expect(g.getAllByRole("checkbox")).toHaveLength(5); expect(dangTick(g)).toEqual(["Gấp bánh"]); expect(screen.getByTestId("tom").textContent).toBe("Gấp bánh");
    fireEvent.click(g.getByRole("checkbox", { name: "Tráng bánh" })); await screen.findByText("Đã tick Tráng bánh.");
    expect(goi.filter((x) => x.method === "PUT")).toEqual([{ method: "PUT", path: "/api/people/3/stations/trang_banh", body: { can_do: true } }]);
    expect(goi.filter((x) => x.method === "GET")).toHaveLength(2); expect(dangTick(g)).toEqual(["Tráng bánh", "Gấp bánh"]);
    fireEvent.click(g.getByRole("checkbox", { name: "Gấp bánh" })); await screen.findByText("Đã bỏ tick Gấp bánh."); expect(dangTick(g)).toEqual(["Tráng bánh"]);
  });
  it("đang gửi thì khoá; bấm lặp chỉ một lời gọi; dấu không đổi trước khi đọc lại", async () => {
    let xong: (r: Tra) => void = () => {}; const goi = mo({ ghi: () => new Promise<Tra>((ok) => { xong = ok; }) }); const g = await nhom(), o = g.getByRole("checkbox", { name: "Canh, nước chấm" });
    fireEvent.click(o); await waitFor(() => expect(goi.filter((x) => x.method === "PUT")).toHaveLength(1)); fireEvent.click(o); fireEvent.click(g.getByRole("checkbox", { name: "Đứng quầy" }));
    expect(goi.filter((x) => x.method === "PUT")).toHaveLength(1); expect(dangTick(g)).toEqual(["Gấp bánh"]); xong({ status: 200, body: {} }); await screen.findByText("Đã tick Canh, nước chấm.");
  });
  it("ghi hỏng thì báo và giữ dấu cũ; đọc hỏng thì không nói là chưa tick", async () => {
    mo({ ghi: () => ({ status: 404, body: { code: "person_not_found" } }) }); let g = await nhom(); fireEvent.click(g.getByRole("checkbox", { name: "Dọn bàn" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Không tìm thấy người này"); g = await nhom(); expect(dangTick(g)).toEqual(["Gấp bánh"]);
    cleanup(); mo({ doc: () => ({ status: 500, body: { code: "internal_error" } }) }); expect(await screen.findByText(/^Chưa đọc được\. /)).toBeTruthy(); expect(screen.queryByRole("group")).toBeNull(); expect(screen.getByTestId("tom").textContent).toBe("Chưa đọc được");
  });
});
