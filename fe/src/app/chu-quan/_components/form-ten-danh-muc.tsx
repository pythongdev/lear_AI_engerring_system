"use client";
import { useId, useState } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useChuyenDanhMuc, useDoiTenMon, type DanhSachMon, type Mon } from "./du-lieu-san-pham";
import { FormPhan, hongTu, OChu, type Hong, type LoiO } from "./form-phan";

/** Tên và danh mục là hai cửa ghi. Tên lưu xong mà danh mục hỏng thì nói rõ; lưu lại chỉ gửi vế còn thiếu. */
export function FormTenDanhMuc({ mon, categories, danhMucId, xong, thoi }: {
  mon: Mon; categories: DanhSachMon["categories"]; danhMucId?: number; xong: (chu: string) => void; thoi: () => void;
}) {
  const id = useId();
  const doiTen = useDoiTenMon(mon.menu_item_id), chuyen = useChuyenDanhMuc(mon.menu_item_id);
  const [ten, setTen] = useState(mon.item_name);
  const [dm, setDm] = useState(String(danhMucId ?? ""));
  const chonDuoc = categories.filter((c) => c.hidden_at === null || c.menu_category_id === danhMucId);
  const khacTen = ten.trim() !== mon.item_name, khacDm = dm !== "" && Number(dm) !== danhMucId;
  // Xếp danh mục lần đầu thì không cần lý do; món từng ở danh mục đã ẩn thì backend đòi, mà phản hồi đọc không cho biết là ca nào.
  const lyDoTuyY = !khacTen && danhMucId === undefined ? "Chỉ cần lý do nếu món từng thuộc một danh mục đã ẩn." : undefined;
  const xet = () => {
    const l: LoiO = {};
    if (!ten.trim()) l.name = "Nhập tên món."; else if (!khacTen && !khacDm) l.chung = "Chưa đổi gì.";
    return l;
  };
  async function gui(reason: string): Promise<Hong | void> {
    const da: string[] = [];
    if (khacTen) {
      const r = await doiTen.mutateAsync({ name: ten.trim(), reason });
      if (!r.ok) return hongTu(r.failure);
      da.push(`Đã đổi tên thành ${r.data.name}.`);
    }
    if (khacDm) {
      const r = await chuyen.mutateAsync(reason ? { menu_category_id: Number(dm), reason } : { menu_category_id: Number(dm) });
      if (!r.ok) { const h = hongTu(r.failure); return { o: h.o, loi: [...da, da.length ? "Danh mục chưa chuyển." : "", h.loi].filter(Boolean).join(" ") }; }
      da.push(`Đã chuyển sang ${r.data.name}.`);
    }
    xong(da.join(" "));
  }
  return <FormPhan ten={`Sửa tên và danh mục ${mon.item_name}`} nut="Lưu" cacO={["name", "menu_category_id"]} xet={xet} gui={gui} thoi={thoi} lyDoTuyY={lyDoTuyY}>{(loi) => <>
    <OChu nhan="Tên món" o="name" loi={loi} value={ten} onChange={(e) => setTen(e.target.value)} />
    {(chonDuoc.length > 1 || danhMucId === undefined) && <Field data-invalid={!!loi.menu_category_id}><FieldLabel htmlFor={id}>Danh mục</FieldLabel>
      <select id={id} className="h-11 w-full rounded-md border border-input bg-background px-3 text-base" value={dm} aria-invalid={!!loi.menu_category_id}
        aria-describedby={loi.menu_category_id ? `${id}-loi` : undefined} onChange={(e) => setDm(e.target.value)}>
        {danhMucId === undefined && <option value="">Chưa xếp</option>}
        {chonDuoc.map((c) => <option key={c.menu_category_id} value={c.menu_category_id}>{c.name}</option>)}</select>
      {loi.menu_category_id && <FieldError id={`${id}-loi`}>{loi.menu_category_id}</FieldError>}</Field>}
  </>}</FormPhan>;
}
