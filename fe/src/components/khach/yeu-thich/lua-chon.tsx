"use client";

import { useId } from "react";
import { Check } from "lucide-react";
import { chonNhom } from "@/components/shared/bo-soan-mon";
import { LuaChonThe } from "@/app/ban/_components/lua-chon-the";
import type { Menu } from "./du-lieu";

type Nhom = Menu["items"][number]["option_groups"][number];

// Chỉ đổi chữ hiển thị; giữ khớp nhãn của thuc-don-khach.tsx.
const nhanNhom = (groups: Nhom[]) => groups.map((g) => ({ ...g, options: g.options.map((o) => ({
  ...o, option_name: g.option_group_name === "Lượng nhân" && o.option_name === "Thường" ? "Vừa" : g.option_group_name === "Lượng nhân" && o.option_name === "Nhiều nhân" ? "Nhiều" : o.option_name,
})) }));

export function LuaChonDanhSach({ groups, ids, name, disabled, onChange }: {
  groups: Nhom[]; ids: number[]; name: string; disabled?: boolean; onChange: (ids: number[]) => void;
}) {
  // Mỗi hình món có nhóm radio riêng, kể cả khi tên món trùng nhau.
  const id = useId();
  return <fieldset className="yt-options" aria-label={`Lựa chọn ${name}`} disabled={disabled}>
    <LuaChonThe groups={nhanNhom(groups)} ids={ids} name={id} onChange={onChange} />
  </fieldset>;
}

// Màn dựng bộ món: mỗi nhóm đang áp là một hàng chip radio (input radio thật), chip đang chọn có dấu tick kèm màu.
export function LuaChonChip({ groups, ids, name, disabled, onChange }: {
  groups: Nhom[]; ids: number[]; name: string; disabled?: boolean; onChange: (ids: number[]) => void;
}) {
  const id = useId();
  const hien = nhanNhom(groups).filter((g) => !g.prerequisite_option_ids.length || g.prerequisite_option_ids.some((v) => ids.includes(v)));
  if (!hien.length) return null;
  return <div className="yt-chip-groups" aria-label={`Lựa chọn ${name}`} role="group">
    {hien.map((g) => <fieldset key={g.option_group_id} className="yt-chip-group" disabled={disabled}>
      <legend>{g.option_group_name}</legend>
      <div className="yt-chips">{g.options.map((o) => {
        const chon = ids.includes(o.menu_option_id);
        return <label key={o.menu_option_id} className="yt-chip" data-checked={chon}>
          <input type="radio" className="sr-only" name={`${id}-${g.option_group_id}`} checked={chon} onChange={() =>
            onChange(chonNhom(groups, [...ids.filter((v) => !g.options.some((x) => x.menu_option_id === v)), o.menu_option_id]))} />
          <Check aria-hidden="true" />{o.option_name}
        </label>;
      })}</div>
    </fieldset>)}
  </div>;
}
