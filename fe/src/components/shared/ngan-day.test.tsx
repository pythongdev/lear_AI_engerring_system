import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { NganDay } from "./ngan-day";

afterEach(cleanup);

function Mau() {
  const [mo, setMo] = useState(false);
  return <>
    <button type="button" onClick={() => setMo(true)}>Mở ngăn</button>
    <NganDay open={mo} onOpenChange={setMo} tieuDe="Tiêu đề ngăn" moTa="Câu mô tả" nhanChan="Hai nút"
      chan={<><button type="button" onClick={() => setMo(false)}>Huỷ</button><button type="button">Đồng ý</button></>}>
      <p>Thân ngăn</p>
    </NganDay>
  </>;
}

describe("NganDay (VH-07)", () => {
  it("mở bằng state: có tên, mô tả, thân, nhóm nút chân và nút Đóng; đóng thì gỡ khỏi trang", async () => {
    render(<Mau />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Mở ngăn" }));
    const ngan = await screen.findByRole("dialog", { name: "Tiêu đề ngăn" });
    expect(ngan.getAttribute("data-component")).toBe("NganDay");
    expect(within(ngan).getByText("Câu mô tả")).toBeTruthy();
    expect(within(ngan).getByText("Thân ngăn")).toBeTruthy();
    expect(within(within(ngan).getByRole("group", { name: "Hai nút" })).getAllByRole("button").map((b) => b.textContent)).toEqual(["Huỷ", "Đồng ý"]);
    fireEvent.click(within(ngan).getByRole("button", { name: "Đóng" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
  it("NV2-06: vai alertdialog; nút đã mở biến mất thì focus sang chỗ màn chỉ", async () => {
    function Xoa() {
      const [mo, setMo] = useState(false), [con, setCon] = useState(true);
      return <><h2 id="ve" tabIndex={-1}>Danh sách</h2>
        {con && <button type="button" onClick={() => setMo(true)}>Ẩn dòng</button>}
        <NganDay open={mo} onOpenChange={setMo} role="alertdialog" tieuDe="Ẩn dòng này?" focusThay={() => document.getElementById("ve")}>
          <button type="button" onClick={() => { setCon(false); setMo(false); }}>Xác nhận</button></NganDay></>;
    }
    render(<Xoa />);
    const nut = screen.getByRole("button", { name: "Ẩn dòng" }); nut.focus(); fireEvent.click(nut);
    fireEvent.click(within(await screen.findByRole("alertdialog", { name: "Ẩn dòng này?" })).getByRole("button", { name: "Xác nhận" }));
    await waitFor(() => expect(document.activeElement?.textContent).toBe("Danh sách"));
  });
  it.each(["Esc", "Huỷ"])("đóng bằng %s trả focus về nút đã mở, dù không có DialogTrigger", async (cach) => {
    render(<Mau />);
    const mo = screen.getByRole("button", { name: "Mở ngăn" });
    mo.focus(); fireEvent.click(mo);
    const ngan = await screen.findByRole("dialog");
    if (cach === "Esc") fireEvent.keyDown(ngan, { key: "Escape" });
    else fireEvent.click(within(ngan).getByRole("button", { name: "Huỷ" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(mo));
  });
});
