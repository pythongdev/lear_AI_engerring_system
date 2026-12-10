import type { Metadata } from "next";

export const SITE_NAME = "Bánh cuốn Bà Thanh";
// Hotline, Zalo, wifi cho khách: master_plan/shop-facts.md §1 (2026-12-09, chủ repo) — chép đúng một chỗ ở đây (ADR-153 điểm 3).
// Ngăn Giới thiệu quán ở /ban/[ma], trang /gioi-thieu, SEO và câu báo lỗi của khách đọc từ đây.
export const SHOP_HOTLINE = "0382688666";
export const SHOP_ZALO_URL = `https://zalo.me/${SHOP_HOTLINE}`;
export const SHOP_WIFI = { ten: "banhcuonbathanh5g", matKhau: "0282688666" } as const;
// "0382688666" → "0382 688 666" để đọc; số gọi (tel:) vẫn là chuỗi liền.
export const hienSoDienThoai = (so: string) => `${so.slice(0, 4)} ${so.slice(4, 7)} ${so.slice(7)}`;
// bản nháp chờ chủ quán duyệt — U-094
export const SITE_DESCRIPTION =
  `Bánh cuốn Bà Thanh — đặt món giao tận nơi miễn phí ship hoặc mang đi. Bán 6h–11h sáng. Hotline ${SHOP_HOTLINE}.`;

export const PUBLIC_ROUTES: readonly string[] = ["/", "/dat-mon"];

// Biến phía server, được đọc lúc build; không dùng tiền tố NEXT_PUBLIC_.
export function siteUrl(): string | undefined {
  return process.env.BANHCUON_SITE_URL?.replace(/\/+$/, "") || undefined;
}

export function publicPageMetadata(path: string): Metadata {
  if (!PUBLIC_ROUTES.includes(path)) {
    throw new Error(`Route chưa được công khai: ${path}`);
  }
  return {
    robots: { index: true, follow: true },
    ...(siteUrl() ? { alternates: { canonical: path } } : {}),
  };
}

// Địa chỉ và giờ mở: master_plan/shop-facts.md §1 (2026-10-19, T-205). Ngày nghỉ Tết âm lịch chủ quán báo mỗi năm,
// nên không ghi cứng vào đây.
export const SHOP_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "Số 14B6, ngõ 332 Hoàng Công Chất",
  addressLocality: "Phú Diễn, Bắc Từ Liêm",
  addressRegion: "Hà Nội",
  addressCountry: "VN",
} as const;
export const SHOP_OPENING_HOURS = {
  "@type": "OpeningHoursSpecification",
  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  opens: "06:00",
  closes: "11:00",
} as const;

// Giờ nhận ship: master_plan/shop-facts.md §1, dòng Giờ nhận ship (ADR-153 điểm 3).
export const SHOP_DELIVERY_HOURS = { truoc: "07:00", sau: "09:00" } as const;
// Một dòng địa chỉ để hiện cho khách, ghép từ SHOP_ADDRESS (không chép lần hai).
export const SHOP_DIA_CHI = [SHOP_ADDRESS.streetAddress, SHOP_ADDRESS.addressLocality, SHOP_ADDRESS.addressRegion].join(", ");
// "06:00" → "6:00"; "07:00" → "7h" cho nhãn ngắn.
export const gioNgan = (hhmm: string) => hhmm.replace(/^0/, "");
export const gioTron = (hhmm: string) => `${Number(hhmm.slice(0, 2))}h`;

export function restaurantJsonLd(baseUrl: string | undefined): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: SITE_NAME,
    telephone: `+84${SHOP_HOTLINE.slice(1)}`,
    address: SHOP_ADDRESS,
    openingHoursSpecification: [SHOP_OPENING_HOURS],
    ...(baseUrl ? { url: baseUrl } : {}),
  }).replace(/</g, "\\u003c");
}
