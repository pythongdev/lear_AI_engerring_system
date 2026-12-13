import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SHOP_DIA_CHI, SHOP_HOTLINE, SHOP_OPENING_HOURS, hienSoDienThoai } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Giới thiệu quán",
  description: `Bánh cuốn Bà Thanh Cao Bằng tại Phú Diễn, Bắc Từ Liêm, Hà Nội. Giờ bán ${SHOP_OPENING_HOURS.opens}–${SHOP_OPENING_HOURS.closes}.`,
};

export default async function GioiThieuPage({ searchParams }: {
  searchParams: Promise<{ ban?: string }>;
}) {
  const { ban } = await searchParams;
  const veMenu = ban ? `/ban/${encodeURIComponent(ban)}` : "/dat-mon";

  return <main className="min-h-dvh bg-background text-foreground">
    <div className="mx-auto max-w-3xl px-5 pb-16 pt-6 sm:px-8">
      <Link href={veMenu} className="inline-flex min-h-11 items-center text-sm font-medium text-brand-soft-foreground underline underline-offset-4">← Về thực đơn</Link>
      <div className="mt-5 overflow-hidden rounded-3xl bg-card text-card-foreground shadow-[0_16px_50px_color-mix(in_oklab,var(--overlay)_15%,transparent)]">
        <Image src="/images/gioi-thieu/banh-cuon-ba-thanh.png" alt="Minh họa bánh cuốn cùng bát canh, rau ăn kèm và quất" width={1264} height={841} priority className="aspect-[3/2] w-full object-cover" />
        <div className="px-6 pb-9 pt-7 sm:px-10">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-brand-soft-foreground">Chào mừng bạn đến quán</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">Bánh cuốn Bà Thanh Cao Bằng</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">Ghé quán vào buổi sáng để thưởng thức bánh cuốn. Bạn có thể xem thực đơn và gọi món ngay tại bàn.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <section className="rounded-2xl bg-muted p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-soft-foreground">Địa chỉ</h2>
              <p className="mt-2 leading-6">{SHOP_DIA_CHI}.</p>
            </section>
            <section className="rounded-2xl bg-muted p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-soft-foreground">Giờ bán</h2>
              <p className="mt-2 leading-6">{SHOP_OPENING_HOURS.opens}–{SHOP_OPENING_HOURS.closes} hằng ngày, trừ dịp Tết âm lịch. Quán sẽ thông báo ngày nghỉ Tết từng năm.</p>
            </section>
          </div>
          <p className="mt-7 text-sm text-muted-foreground">Liên hệ quán: <a href={`tel:${SHOP_HOTLINE}`} className="font-semibold text-brand-soft-foreground underline underline-offset-4">{hienSoDienThoai(SHOP_HOTLINE)}</a></p>
          <p className="mt-4 text-xs text-muted-foreground">Ảnh minh họa món ăn.</p>
          <Link href={veMenu} className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-brand px-6 font-semibold text-brand-foreground hover:bg-brand/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">Xem thực đơn</Link>
        </div>
      </div>
    </div>
  </main>;
}
