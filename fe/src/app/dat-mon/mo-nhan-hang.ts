// T-604: đường đi của khách trên /dat-mon trong test — thêm món, mở ngăn Xem lại, sang bước Nhận hàng.
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { expect } from "vitest";

export async function moNhanHang(mon: string | null = "Thêm Canh") {
  if (mon) fireEvent.click(await screen.findByRole("button", { name: mon }));
  fireEvent.click(screen.getByRole("button", { name: "Xem lại" }));
  const tiep = screen.getByRole("button", { name: /iếp tục$/ }) as HTMLButtonElement;
  await waitFor(() => expect(tiep.disabled).toBe(false));
  fireEvent.click(tiep);
  expect(screen.getByRole("dialog", { name: "Nhận hàng" })).toBeTruthy();
}
