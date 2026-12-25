// HNG-01 (ADR-184 điểm 1, 3): sáu khối của Quản lý hôm nay, phần nào nằm trong khối nào, và khối, phần mở sẵn theo lúc của ngày
// (hằng `MO_SAN` của bản mẫu docs/product/4-fe/thiet_ke/styke/quan-ly-hom-nay-ui-ux-pro-max.html). Khối chưa tới bước của nó thì mỗi phần tạm là một khối cũ của v3.

import type { Pha } from "./du-lieu-hom-nay";

export type MaKhoiLon = "nl" | "ng" | "ban" | "lai" | "cuoi" | "ky";
export const SAU_KHOI: readonly MaKhoiLon[] = ["nl", "ng", "ban", "lai", "cuoi", "ky"];

/** Phần của từng khối, theo id trên trang. *Lời lãi* và *Tuần này, tháng này* chỉ có một khối cũ nên bày thẳng, không gập hai lần. */
export const PHAN_CUA_KHOI: Record<MaKhoiLon, readonly string[]> = {
  nl: ["nl-gap", "nl-them", "nl-du", "nl-tien"],
  ng: ["con-nguoi", "s-viec", "hieu-qua"],
  ban: ["luc-nay", "tien-ngay", "gio-co-khach"],
  lai: [],
  cuoi: ["s-cuoi", "chuan-bi-ngay-mai", "thoi-tiet", "s-ghi"],
  ky: [],
};
/** Neo nằm trong thân một phần: thân chưa dựng thì chưa có neo trên trang, nên phải biết trước nó thuộc phần nào. */
export const PHAN_CUA_NEO: Record<string, string> = { "tra-luong": "s-cuoi", "ln-con-thieu": "luc-nay", "ln-so-toi-thieu": "luc-nay" };

/** Mở sẵn, đặt một lần lúc biết `read_at`. */
export const MO_SAN: Record<Pha, readonly string[]> = {
  truoc: ["nl", "ng", "ky", "nl-gap", "con-nguoi", "gio-co-khach", "chuan-bi-ngay-mai"],
  dang: ["nl", "ban", "ky", "nl-gap", "s-viec", "luc-nay", "chuan-bi-ngay-mai"],
  cuoi: ["lai", "cuoi", "ky", "nl-gap", "con-nguoi", "tien-ngay", "s-cuoi"],
};
