import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NganDay } from "./ngan-day";
import { useGiuPhanDangGhi, useNutLuiDong } from "./giu-phan-dang-ghi";

afterEach(async () => { cleanup(); await new Promise((r) => setTimeout(r, 30)); });
function Man({ daDong }: { daDong: () => void }) {
  const [mo, setMo] = useState(true);
  const giu = useGiuPhanDangGhi();
  const dong = () => giu.thu(() => { setMo(false); daDong(); });
  useNutLuiDong(mo, dong);
  return <><NganDay open={mo} onOpenChange={(v) => { if (!v) dong(); }} tieuDe="Ngăn"><div {...giu.vung}>
    <input aria-label="Tên" /><button role="checkbox" aria-checked="false" aria-label="Tích">x</button><button onClick={giu.sach}>Lưu</button></div></NganDay>{giu.hoi}</>;
}
const hoi = () => screen.queryByRole("alertdialog", { name: "Bỏ phần đang ghi?" });
const lui = () => act(async () => { window.history.back(); await new Promise((r) => setTimeout(r, 30)); });

describe("SMN-06 giữ phần đang ghi", () => {
  it("chưa ghi gì, hoặc vừa lưu, thì đóng thẳng", () => {
    const xong = vi.fn();
    render(<Man daDong={xong} />);
    fireEvent.change(screen.getByLabelText("Tên"), { target: { value: "a" } });
    fireEvent.click(screen.getByText("Lưu"));
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }));
    expect(hoi()).toBeNull(); expect(xong).toHaveBeenCalledOnce();
  });
  it.each(["gõ", "tích"])("%s dở mà đóng thì hỏi; Ghi tiếp giữ chữ, Bỏ mới đóng", async (kieu) => {
    const xong = vi.fn();
    render(<Man daDong={xong} />);
    const o = screen.getByLabelText("Tên") as HTMLInputElement;
    if (kieu === "gõ") fireEvent.change(o, { target: { value: "đang gõ" } }); else fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }));
    expect(hoi()).toBeTruthy(); expect(xong).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Ghi tiếp" }));
    await waitFor(() => expect(hoi()).toBeNull());
    expect(o.isConnected).toBe(true);
    if (kieu === "gõ") expect(o.value).toBe("đang gõ");
    fireEvent.keyDown(o, { key: "Escape" });
    fireEvent.click(await screen.findByRole("button", { name: "Bỏ" }));
    expect(xong).toHaveBeenCalledOnce();
  });
  it("nút lùi: đang ghi thì hỏi, Ghi tiếp rồi lùi lần nữa vẫn hỏi; chưa ghi thì đóng", async () => {
    const xong = vi.fn();
    render(<Man daDong={xong} />);
    fireEvent.change(screen.getByLabelText("Tên"), { target: { value: "a" } });
    await lui(); expect(hoi()).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ghi tiếp" }));
    await waitFor(() => expect(hoi()).toBeNull());
    await lui(); expect(hoi()).toBeTruthy(); expect(xong).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Ghi tiếp" }));
    fireEvent.click(screen.getByText("Lưu"));
    await lui(); expect(xong).toHaveBeenCalledOnce();
  });
  it("đóng ngăn này mở ngay ngăn kia (kể cả hai lần sát nhau): một cú lùi đóng đúng ngăn đang mở", async () => {
    const dong = vi.fn();
    function Ngan({ ten }: { ten: string }) { useNutLuiDong(true, () => dong(ten)); return null; }
    const { rerender } = render(<Ngan key="a" ten="a" />);
    rerender(<Ngan key="b" ten="b" />); rerender(<Ngan key="c" ten="c" />);
    await act(async () => { await new Promise((r) => setTimeout(r, 550)); });
    expect(dong).not.toHaveBeenCalled();
    await lui();
    expect(dong.mock.calls).toEqual([["c"]]);
  });
});
