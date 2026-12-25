"use client";
// Khung của người đang đăng nhập, do KhungTheoVai đưa xuống (T-528). Vỏ con đọc ở đây, không đọc phiên lần hai: khi đổi phiên
// `qc.clear()` bỏ query mà cha không vẽ lại còn bám, nên hai nơi từng nói hai vai. `null` = không nằm trong KhungTheoVai.
import { createContext, useContext } from "react";

import type { Khung } from "@/lib/auth/khung";

export const KhungDau = createContext<Khung | null>(null);
export const useKhungDau = () => useContext(KhungDau);
