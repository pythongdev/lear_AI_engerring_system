import { backendUrl } from "@/lib/api/backend-url";
import { readFailure, type ApiFailure } from "@/lib/api/client";
import { ThanhTabKhach } from "@/components/khach/thanh-tab-khach";
import { TheoDoiMon } from "../../_components/theo-doi-mon";
import { GhiBua } from "../../_components/luu-bua";
import type { TienDoBan } from "@/lib/khach/tien-do-ban";

export default async function TheoDoiPage({ params }: { params: Promise<{ ma: string }> }) {
  const { ma } = await params;
  let initialData: TienDoBan | undefined;
  let initialFailure: ApiFailure | undefined;
  try {
    const response = await fetch(`${backendUrl()}/qr-codes/${encodeURIComponent(ma)}/progress`, { cache: "no-store" });
    const body = await response.json();
    if (response.ok) initialData = body;
    else initialFailure = readFailure(response, body);
  } catch {
    initialFailure = { kind: "no_response" };
  }
  // T-470: thanh tab đáy như /ban/[ma]; đệm đáy để nội dung không bị che.
  return <><div className="pb-[calc(4rem+env(safe-area-inset-bottom))]">
    <TheoDoiMon ma={ma} initialData={initialData} initialFailure={initialFailure} />
    {/* VDB-19: giữ bữa đang ăn để mời lưu thành bộ món sau khi trả tiền. Đứng sau TheoDoiMon để query mở bằng initialData. */}
    <GhiBua ma={ma} />
  </div><ThanhTabKhach /></>;
}
