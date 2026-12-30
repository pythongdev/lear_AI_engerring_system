"use client";
// Phần dùng chung cho mọi ngăn có biểu mẫu (SMN-06, san-pham.md §6 *Luật chung*): đang ghi dở thì hỏi trước khi bỏ, và nút lùi của
// máy đóng ngăn trước khi rời trang. Không biết gì về dữ liệu của màn.
import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from "react";
import { Button } from "@/components/ui/button";
import { NganDay } from "./ngan-day";

/**
 * `vung` gắn vào phần tử bọc các biểu mẫu: gõ, chọn hay tích là coi như đang ghi dở. Mọi đường rời đi (đóng, Esc, chạm nền, mở phần
 * khác) đi qua `thu(viec)`. Lưu xong hoặc chính người dùng bấm *Thôi* thì gọi `sach()`. `hoi` là hộp hỏi, bày ngoài ngăn.
 */
export function useGiuPhanDangGhi() {
  const doDang = useRef(false);
  const [cho, setCho] = useState<{ viec: () => void } | null>(null);
  const sach = useCallback(() => { doDang.current = false; }, []);
  const thu = useCallback((viec: () => void) => { if (doDang.current) setCho({ viec }); else viec(); }, []);
  const vung = {
    onChange: () => { doDang.current = true; },
    // Ô tích của Radix là nút, không phát change.
    onClickCapture: (e: SyntheticEvent) => { if ((e.target as Element).closest?.("[role=checkbox], [role=radio]")) doDang.current = true; },
  };
  const hoi = <NganDay open={cho !== null} onOpenChange={(v) => { if (!v) setCho(null); }} role="alertdialog" tieuDe="Bỏ phần đang ghi?" nhanChan="Bỏ hay ghi tiếp"
    moTa="Phần bạn vừa ghi chưa được lưu." chan={<>
      <Button variant="outline" onClick={() => { const viec = cho?.viec; doDang.current = false; setCho(null); viec?.(); }}>Bỏ</Button>
      <Button onClick={() => setCho(null)}>Ghi tiếp</Button></>} />;
  return { thu, sach, vung, hoi };
}

// Mục lịch sử của ngăn đang mở, nếu có: lần lùi trễ của ngăn vừa đóng có thể ăn mất mục ấy, khi đó đặt lại.
let datLai: (() => void) | null = null;

/** Đang mở thì nút lùi của máy gọi `dong` thay vì rời trang. `dong` được phép từ chối đóng, lần lùi sau lại gọi nữa. */
export function useNutLuiDong(mo: boolean, dong: () => void) {
  const goi = useRef(dong);
  useEffect(() => { goi.current = dong; });
  useEffect(() => {
    if (!mo) return;
    const dat = () => window.history.pushState({ ...window.history.state, nganMo: true }, "");
    // Lùi là mất mục lịch sử của ngăn; đặt lại ngay để ngăn còn mở (người dùng chọn Ghi tiếp) vẫn có mục của nó.
    const nghe = () => { dat(); goi.current(); };
    dat();
    datLai = dat;
    window.addEventListener("popstate", nghe);
    return () => {
      window.removeEventListener("popstate", nghe);
      if (datLai === dat) datLai = null;
      // Đã sang trang khác bằng liên kết thì mục trên cùng không phải của ngăn: không lùi.
      if (!window.history.state?.nganMo) return;
      // Lần lùi do chính ngăn gọi không được tới tai ngăn vừa mở lại.
      window.addEventListener("popstate", (e) => { e.stopImmediatePropagation(); datLai?.(); }, { once: true });
      window.history.back();
    };
  }, [mo]);
}
