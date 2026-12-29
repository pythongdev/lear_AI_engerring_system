"use client";
// Vỏ chung cho khối của tuần, tháng, năm (ADR-186 điểm 2): mỗi khối một cửa đọc cùng `period` và `date`, tự báo đang đọc, lỗi, kỳ chưa bán; khối
// khác không bị ảnh hưởng. Thân chỉ dựng khi kỳ có ngày bán.

import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { cn } from "cn";

import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";

import { KhoiLon } from "./an-hien";
import { loiDocHomNay } from "./du-lieu-hom-nay";
import { laNgaySai, type DauKy, type MaKyDai } from "./du-lieu-tong-ket-dai";
import { leTrong } from "./khoi-ngay";

type Api = ReturnType<typeof useApi>;
type Goi<T> = (api: Api, query: { period: MaKyDai; date: string }) => Parameters<typeof call<T>>[0];
/** Khoá là `["owner-periods", <khối>, period, ngày]`, `<khối>` là đoạn cuối của đường gọi. */
export function useCuaKy<T>(khoi: string, period: MaKyDai, ngay: string | undefined, goi: Goi<T>) {
  const api = useApi();
  return useQuery<T, ApiFailure>({
    queryKey: ["owner-periods", khoi, period, ngay], enabled: ngay !== undefined,
    queryFn: async () => {
      const r = await call<T>(goi(api, { period, date: ngay! }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** `ten` là tên khối, `chuKhoi` là tên viết trong câu ("món khách thích"). Ngày sai trên URL thì khối *Nhìn chung* đã báo, khối này đứng im. `coSo` là lúc
 * khối có gì để bày; mặc định là kỳ có hoá đơn, khối lấy số từ khoảng rộng hơn kỳ thì khai riêng. */
export function KhoiKy<T extends { period: DauKy }>({ ma, cn: tenMa, ten, chuKhoi, q, ngay, tom, nhan, coSo = (d) => d.period.sale_days > 0, luon, children }: {
  ma: string; cn: string; ten: string; chuKhoi: string; q: UseQueryResult<T, ApiFailure>; ngay: string | undefined;
  tom: (d: T) => ReactNode; nhan?: (d: T) => ReactNode; coSo?: (d: T) => boolean; children: (d: T) => ReactNode;
  /** Phần cuối khối, có cả khi kỳ chưa có hoá đơn. */ luon?: (d: T) => ReactNode;
}) {
  if (laNgaySai(q.error)) return null;
  const d = q.data, coBan = !!d && coSo(d);
  return <KhoiLon ma={ma} cn={tenMa} ten={ten} tom={!d ? undefined : coBan ? tom(d) : "Kỳ này chưa có hoá đơn nào"} nhan={coBan && nhan?.(d)}>
    <KhoiTrangThaiDoc className={cn(leTrong, "py-3")} dangTaiLanDau={!d && !q.isError && ngay !== undefined} chuTai={`Đang đọc ${chuKhoi}…`}
      loi={q.isError ? `${d ? "Không đọc được bản mới. Đang hiện bản đọc trước." : `Chưa đọc được ${chuKhoi}.`} ${loiDocHomNay(q.error)}` : undefined}
      docLai={() => void q.refetch()} chuDocLai="Đọc lại" dangDocLai={q.isFetching} />
    {d && !coBan && <p className="p-3">Kỳ này chưa có hoá đơn nào.</p>}
    {coBan && children(d)}
    {d && luon?.(d)}
  </KhoiLon>;
}
