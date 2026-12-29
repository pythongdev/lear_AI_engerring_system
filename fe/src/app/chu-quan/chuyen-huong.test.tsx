// T-555, TKY-16: `/chu-quan` chuyển sang Quản lý hôm nay; `?ky=tuan|thang` cũ, ở cả hai đường, tới đúng kỳ của trang Tổng kết.
import { beforeEach, describe, expect, it, vi } from "vitest";

import HomNay from "./hom-nay/page";
import Page from "./page";

// Như `redirect` thật: ném ra để phần sau không chạy.
const redirect = vi.hoisted(() => vi.fn((duong: string) => { throw new Error(duong); }));
vi.mock("next/navigation", () => ({ redirect, useRouter: vi.fn(), useSearchParams: vi.fn(), usePathname: vi.fn() }));
beforeEach(() => { redirect.mockClear(); });

type Tham = { ky?: string | string[]; khac?: string };
const la = [undefined, "", "ngay", "nam", "THANG", "thang&x=1", ["tuan", "thang"]];

describe.each([["/chu-quan", Page], ["/chu-quan/hom-nay", HomNay]] as const)("%s", (duong, Trang) => {
  const mo = (searchParams: Tham) => Trang({ searchParams: Promise.resolve(searchParams) });
  it.each(["tuan", "thang"])("ky=%s tới đúng kỳ của Tổng kết, bỏ tham số khác", async (ky) => {
    await expect(mo({ ky, khac: "khong-giu" })).rejects.toThrow();
    expect(redirect).toHaveBeenCalledExactlyOnceWith(`/chu-quan/tong-ket?ky=${ky}`);
  });
  it.each(la)("ky=%s thì ở Quản lý hôm nay", async (ky) => {
    if (duong === "/chu-quan") { await expect(mo({ ky, khac: "khong-giu" })).rejects.toThrow(); expect(redirect).toHaveBeenCalledExactlyOnceWith("/chu-quan/hom-nay"); }
    else { expect(await mo({ ky })).toBeTruthy(); expect(redirect).not.toHaveBeenCalled(); }
  });
});
