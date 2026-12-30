"use client";
// Phần dùng chung cho mọi ngăn có biểu mẫu (SMN-06, san-pham.md §6 *Luật chung*): đang ghi dở thì hỏi trước khi bỏ, và nút lùi của
// máy đóng ngăn trước khi rời trang. Không biết gì về dữ liệu của màn.
import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from "react";
import { Button } from "@/components/ui/button";
import { NganDay } from "./ngan-day";

/**
 * `vung` gắn vào phần tử bọc các biểu mẫu: gõ, chọn hay tích là coi như đang ghi dở. Mọi đường rời đi (đóng, Esc, chạm nền, mở phần
 * khác) đi qua `thu(viec)`. Lưu xong hoặc chính người dùng bấm *Thôi* thì gọi `sach()`. Ngăn có nhiều biểu mẫu cùng mở thì mỗi cái
 * một tên: `vungCua(ten)`, `sachPhan(ten)`, để lưu phần này không quên phần kia còn dở. `hoi` là hộp hỏi, bày ngoài ngăn.
 */
export function useGiuPhanDangGhi() {
  const doDang = useRef(new Set<string>());
  const [cho, setCho] = useState<{ viec: () => void } | null>(null);
  const sach = useCallback(() => { doDang.current.clear(); }, []);
  const sachPhan = useCallback((ten: string) => { doDang.current.delete(ten); }, []);
  const ghi = useCallback((ten = "") => { doDang.current.add(ten); }, []);
  const thu = useCallback((viec: () => void) => { if (doDang.current.size > 0) setCho({ viec }); else viec(); }, []);
  const vungCua = (ten = "") => ({
    onChange: () => ghi(ten),
    // Ô tích của Radix là nút, không phát change.
    onClickCapture: (e: SyntheticEvent) => { if ((e.target as Element).closest?.("[role=checkbox], [role=radio]")) ghi(ten); },
  });
  const hoi = <NganDay open={cho !== null} onOpenChange={(v) => { if (!v) setCho(null); }} role="alertdialog" tieuDe="Bỏ phần đang ghi?" nhanChan="Bỏ hay ghi tiếp"
    moTa="Phần bạn vừa ghi chưa được lưu." chan={<>
      <Button variant="outline" onClick={() => { const viec = cho?.viec; doDang.current.clear(); setCho(null); viec?.(); }}>Bỏ</Button>
      <Button onClick={() => setCho(null)}>Ghi tiếp</Button></>} />;
  return { thu, sach, sachPhan, ghi, vung: vungCua(), vungCua, hoi };
}

// Mục lịch sử của ngăn đang mở, nếu có: lần lùi trễ của ngăn vừa đóng có thể ăn mất mục ấy, khi đó đặt lại.
let datLai: (() => void) | null = null;
let dangLui = false;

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
      // Lần lùi do chính ngăn gọi không được tới tai ngăn vừa mở lại. Hai lần lùi sát nhau trình duyệt chỉ báo một, nên khi đang chờ
      // một lần thì không gọi thêm: tai nghe thừa sẽ nuốt mất cú lùi thật của người dùng.
      if (dangLui) return;
      dangLui = true;
      const nuot = (e: PopStateEvent) => { xong(); e.stopImmediatePropagation(); datLai?.(); };
      const xong = () => { dangLui = false; window.clearTimeout(hen); window.removeEventListener("popstate", nuot); };
      // Có trình duyệt bỏ lần lùi khi ngăn kế mở ngay sau đó: hết hẹn thì thôi chờ.
      const hen = window.setTimeout(xong, 500);
      window.addEventListener("popstate", nuot);
      window.history.back();
    };
  }, [mo]);
}
