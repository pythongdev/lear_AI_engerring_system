import { useEffect, useRef } from "react";

/** Phần dính trên đầu trang: chỗ cuộn tới, và ô nhận focus bằng bàn phím, không được nằm sau nó, nên báo cho trình duyệt chiều cao thật (HNG-02). */
export function useDinhDau() {
  const dinh = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = dinh.current, goc = document.documentElement;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => { goc.style.scrollPaddingTop = `${el.offsetHeight}px`; });
    ro.observe(el);
    return () => { ro.disconnect(); goc.style.scrollPaddingTop = ""; };
  }, []);
  return dinh;
}
