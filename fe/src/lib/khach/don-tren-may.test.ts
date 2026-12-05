import { beforeEach, expect, it } from "vitest";
import { ghiMaTrenMay, maTrenMay, TOI_DA_MA } from "./don-tren-may";

const ma = (i: number) => `${String(i).padStart(8, "0")}-0000-4000-8000-000000000000`;
beforeEach(() => window.localStorage.clear());

it("T-403: mới nhất trước, bỏ trùng, giữ tối đa 50", () => {
  for (let i = 1; i <= TOI_DA_MA + 5; i++) ghiMaTrenMay(ma(i));
  ghiMaTrenMay(ma(30));
  const ds = maTrenMay();
  expect(ds).toHaveLength(TOI_DA_MA);
  expect(ds[0]).toBe(ma(30));
  expect(ds[1]).toBe(ma(TOI_DA_MA + 5));
  expect(new Set(ds).size).toBe(ds.length);
  expect(ds).not.toContain(ma(5));
});

it("T-403: dữ liệu hỏng hay sai hình thì coi như rỗng, không ném lỗi", () => {
  window.localStorage.setItem("don-tren-may", "{không phải json");
  expect(maTrenMay()).toEqual([]);
  window.localStorage.setItem("don-tren-may", JSON.stringify(["abc", 3, ma(1)]));
  expect(maTrenMay()).toEqual([ma(1)]);
});
