// HNG-01 (ADR-184 điểm 1, 3): sáu khối của Quản lý hôm nay, phần nào nằm trong khối nào, và khối, phần mở sẵn theo lúc của ngày
// (hằng `MO_SAN` của bản mẫu docs/product/4-fe/thiet_ke/styke/quan-ly-hom-nay-ui-ux-pro-max.html).

import type { Pha } from "./du-lieu-hom-nay";

export type MaKhoiLon = "nl" | "ng" | "ban" | "lai" | "cuoi" | "ky";
export const SAU_KHOI: readonly MaKhoiLon[] = ["nl", "ng", "ban", "lai", "cuoi", "ky"];

/** Phần của từng khối, theo id trên trang. *Lời lãi* bày thẳng, không gập hai lần; *Tuần này, tháng này* có số chính luôn hiện rồi sáu phần gập (HNG-09). */
export const PHAN_CUA_KHOI: Record<MaKhoiLon, readonly string[]> = {
  nl: ["nl-gap", "nl-them", "nl-du", "nl-tien"],
  ng: ["ng-mat", "ng-viec", "ng-cong", "ng-nhac", "ng-hq"],
  ban: ["ban-ban", "ban-thu", "ban-gio"],
  lai: [],
  cuoi: ["cuoi-dong", "cuoi-mai", "cuoi-dinhky", "cuoi-ghi"],
  ky: ["ky-kenh", "ky-mon", "ky-nguoi", "ky-nl", "ky-ds", "ky-dx"],
};
/** Mở sẵn, đặt một lần lúc biết `read_at`. */
export const MO_SAN: Record<Pha, readonly string[]> = {
  truoc: ["nl", "ng", "ky", "nl-gap", "ng-mat", "ban-gio", "cuoi-mai"],
  dang: ["nl", "ban", "ky", "nl-gap", "ng-viec", "ban-ban", "cuoi-mai"],
  cuoi: ["lai", "cuoi", "ky", "nl-gap", "ng-cong", "ban-thu", "cuoi-dong"],
};
