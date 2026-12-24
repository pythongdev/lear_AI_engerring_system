// T-555: trang Tổng quan cũ đã bỏ, `/chu-quan` chuyển phía server sang Quản lý hôm nay và chỉ giữ kỳ tuần, tháng.
import { beforeEach, describe, expect, it, vi } from "vitest";

import Page from "./page";

const redirect = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ redirect }));
beforeEach(() => redirect.mockClear());

const mo = (searchParams: { ky?: string | string[]; khac?: string }) => Page({ searchParams: Promise.resolve(searchParams) });

describe("route Tổng quan cũ", () => {
  it.each(["tuan", "thang"])("giữ ky=%s và bỏ tham số khác", async (ky) => {
    await mo({ ky, khac: "khong-giu" });
    expect(redirect).toHaveBeenCalledExactlyOnceWith(`/chu-quan/hom-nay?ky=${ky}`);
  });

  it.each([undefined, "", "ngay", "nam", "THANG", "thang&x=1", ["tuan", "thang"]])("bỏ ky=%s và mọi tham số khác", async (ky) => {
    await mo({ ky, khac: "khong-giu" });
    expect(redirect).toHaveBeenCalledExactlyOnceWith("/chu-quan/hom-nay");
  });
});
