"use client";

// Khối *Bảo mật* và *Xoá tài khoản* (TKK-03). Chủ repo 2026-12-21: tài khoản không mật khẩu ẩn *Đổi mật khẩu*;
// *Đăng xuất* hỏi lại. Xoá tài khoản: lời hệ quả, ô *Tôi hiểu*, xác nhận lại (ADR-156 điểm 3, 7), hộp hỏi lại.
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Lock, LogOut, Trash2 } from "lucide-react";
import { Bao } from "@/components/tai-khoan/khung-form";
import { Checkbox } from "@/components/ui/checkbox";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { loiTaiKhoan } from "@/lib/auth/messages";
import { hetPhien, useChuyenDangNhap, useDonPhienKhach } from "@/lib/khach/session";
import { useDocLai, useGui, type HoSo } from "./du-lieu";
import { HopHoiLai, layXacThuc, NganSua, OMatKhau, XacThucLai, type XacThuc } from "./manh-form";

export function BaoMat({ p, bao }: { p: HoSo; bao: (text: string) => void }) {
  const api = useApi();
  const router = useRouter();
  const don = useDonPhienKhach();
  const docLai = useDocLai();
  const g = useGui();
  const [ngan, setNgan] = useState<"mat-khau" | "xoa" | null>(null);
  const [matKhau, setMatKhau] = useState("");
  const [moi, setMoi] = useState("");
  const [google, setGoogle] = useState("");
  const [hieu, setHieu] = useState(false);
  const [hoi, setHoi] = useState<"thoat" | "xoa" | null>(null);
  const [xacThuc, setXacThuc] = useState<XacThuc | null>(null);
  const khoaThoat = useRef(false);
  const [dangThoat, setDangThoat] = useState(false);
  const [loiThoat, setLoiThoat] = useState<string | null>(null);
  useChuyenDangNhap(g.hetPhienRoi);

  const mo = (n: "mat-khau" | "xoa") => { g.xoaLoi(); setMatKhau(""); setMoi(""); setGoogle(""); setHieu(false); setNgan(n); };
  const dong = () => setNgan(null);
  const veDangNhap = async () => { await don(); router.replace("/khach/dang-nhap"); };

  const doiMatKhau = () => {
    const loi: Record<string, string> = {};
    if (!matKhau) loi.current_password = "Gõ mật khẩu hiện tại.";
    if (moi.length < 8) loi.new_password = "Mật khẩu mới cần ít nhất 8 ký tự.";
    if (Object.keys(loi).length) { g.setLoiO(loi); return; }
    void g.gui(() => call(api.PUT("/customer-accounts/current/password", { body: { current_password: matKhau, new_password: moi } })),
      ["current_password", "new_password"], async () => {
        const loiDoc = await docLai();
        dong(); bao(loiDoc ? "Đã đổi mật khẩu nhưng chưa đọc lại được tài khoản." : "Đã đổi mật khẩu. Các máy khác đã được đăng xuất; máy này vẫn đăng nhập.");
      });
  };
  const xinXoa = () => {
    const loi: Record<string, string> = {};
    if (!hieu) loi.hieu = "Đánh dấu ô Tôi hiểu trước khi xoá.";
    const xt = layXacThuc(p.has_password, matKhau, google);
    if (!xt.ok) loi[xt.o] = xt.text;
    if (Object.keys(loi).length || !xt.ok) { g.setLoiO(loi); return; }
    setXacThuc(xt.xt); setNgan(null); setHoi("xoa");
  };
  const xoa = () => {
    const xt = xacThuc; if (!xt) return;
    setHoi(null); setNgan("xoa");
    void g.gui(() => call(api.POST("/customer-accounts/current/deletion", { body: xt })), ["current_password", "google_credential"], veDangNhap);
  };
  async function thoat() {
    if (khoaThoat.current) return;
    khoaThoat.current = true; setDangThoat(true); setLoiThoat(null);
    try {
      const r = await call(api.POST("/customer-sessions/current/end"));
      if (!r.ok && !hetPhien(r.failure)) { setLoiThoat(loiTaiKhoan(r.failure)); setHoi(null); return; }
      await veDangNhap();
    } finally { khoaThoat.current = false; setDangThoat(false); }
  }

  return <>
    <section aria-labelledby="tk-h-bao-mat" data-component="BaoMat">
      <h2 id="tk-h-bao-mat" className="tk-muc">Bảo mật</h2>
      <ul className="tk-nhom">
        {p.has_password && <li><button type="button" className="tk-dong" onClick={() => mo("mat-khau")}>
          <span className="tk-icon" aria-hidden="true"><Lock /></span>
          <span className="tk-chu"><span className="tk-gia-tri">Đổi mật khẩu</span><span className="tk-nhan">Các máy khác sẽ phải đăng nhập lại</span></span>
          <ChevronRight className="tk-mui" aria-hidden="true" /></button></li>}
        <li><button type="button" className="tk-dong" disabled={dangThoat} onClick={() => { setLoiThoat(null); setHoi("thoat"); }}>
          <span className="tk-icon" aria-hidden="true"><LogOut /></span>
          <span className="tk-chu"><span className="tk-gia-tri">{dangThoat ? "Đang đăng xuất…" : "Đăng xuất"}</span></span></button></li>
      </ul>
      {loiThoat && <Bao loai="loi">{loiThoat}</Bao>}
    </section>
    <section aria-labelledby="tk-h-xoa" data-component="XoaTaiKhoan">
      <h2 id="tk-h-xoa" className="tk-muc">Vùng cần cẩn thận</h2>
      <ul className="tk-nhom"><li><button type="button" className="tk-dong tk-nguy-hiem" onClick={() => mo("xoa")}>
        <span className="tk-icon" aria-hidden="true"><Trash2 /></span>
        <span className="tk-chu"><span className="tk-gia-tri">Xoá tài khoản</span><span className="tk-nhan">Không mở lại được sau khi xoá</span></span>
        <ChevronRight className="tk-mui" aria-hidden="true" /></button></li></ul>
    </section>

    <NganSua id="tk-form-mat-khau" open={ngan === "mat-khau"} dong={dong} tieuDe="Đổi mật khẩu" nhanGui="Đổi mật khẩu" dangGui={g.dangGui}
      loiChung={g.loiChung} onSubmit={doiMatKhau} moTa="Máy này vẫn đăng nhập; các máy khác sẽ phải đăng nhập lại.">
      <OMatKhau id="current_password" nhan="Mật khẩu hiện tại" autoComplete="current-password" value={matKhau}
        onChange={(e) => setMatKhau(e.target.value)} loi={g.loiO.current_password} />
      <OMatKhau id="new_password" nhan="Mật khẩu mới" autoComplete="new-password" goiY="Ít nhất 8 ký tự" value={moi}
        onChange={(e) => setMoi(e.target.value)} loi={g.loiO.new_password} />
    </NganSua>

    <NganSua id="tk-form-xoa" open={ngan === "xoa"} dong={dong} tieuDe="Xoá tài khoản" nhanGui="Xoá tài khoản" nguyHiem dangGui={g.dangGui}
      loiChung={g.loiChung} onSubmit={xinXoa} moTa="Việc này không hoàn tác được. Trước khi xoá, hãy đọc kỹ:">
      <ul className="tk-he-qua">
        <li>Bạn không đăng nhập lại được tài khoản này, trên mọi máy.</li>
        <li>Đơn đã đặt, địa chỉ và món yêu thích không còn xem được.</li>
        <li>Số điện thoại và Gmail này có thể dùng để tạo tài khoản mới — tài khoản mới bắt đầu trống.</li>
      </ul>
      <div className="tk-hieu">
        <Checkbox id="tk-hieu" checked={hieu} aria-invalid={g.loiO.hieu ? true : undefined} aria-describedby={g.loiO.hieu ? "tk-hieu-loi" : undefined}
          onCheckedChange={(v) => { setHieu(v === true); if (g.loiO.hieu) g.setLoiO({ ...g.loiO, hieu: "" }); }} />
        <label htmlFor="tk-hieu">Tôi hiểu và muốn xoá tài khoản {p.display_name.trim() || "này"}</label>
      </div>
      {g.loiO.hieu && <p id="tk-hieu-loi" className="tk-loi" role="alert">{g.loiO.hieu}</p>}
      <XacThucLai coMatKhau={p.has_password} matKhau={matKhau} setMatKhau={setMatKhau} google={google} setGoogle={setGoogle} loi={g.loiO} />
    </NganSua>

    <HopHoiLai open={hoi === "thoat"} tieuDe="Đăng xuất khỏi máy này?" moTa="Lần sau bạn cần đăng nhập lại để đặt món bằng tài khoản."
      giu="Ở lại" lam="Đăng xuất" dangGui={dangThoat} onGiu={() => setHoi(null)} onLam={() => void thoat()} />
    <HopHoiLai open={hoi === "xoa"} tieuDe="Xoá hẳn tài khoản?" moTa={`Tài khoản ${p.display_name.trim() || "này"} sẽ bị xoá và mọi máy đăng xuất ngay.`}
      giu="Giữ tài khoản" lam="Xoá tài khoản" onGiu={() => { setHoi(null); setNgan("xoa"); }} onLam={xoa} />
  </>;
}
