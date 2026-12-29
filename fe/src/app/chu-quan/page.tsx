import { redirect } from "next/navigation";

type SearchParams = Promise<{ ky?: string | string[] }>;

// T-555: trang Tổng quan cũ đã bỏ. `/chu-quan` vẫn là tên khung và nơi đăng nhập xong vào, nên chuyển tiếp ở đây; link cũ của tuần, tháng tới Tổng kết (TKY-16).
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const { ky } = await searchParams;
  redirect(ky === "tuan" || ky === "thang" ? `/chu-quan/tong-ket?ky=${ky}` : "/chu-quan/hom-nay");
}
