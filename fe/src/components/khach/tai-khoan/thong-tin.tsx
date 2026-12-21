"use client";

// Khối *Thông tin đăng nhập* (TKK-03): ba dòng Tên · Số điện thoại · Gmail, bấm dòng mở ngăn sửa riêng dòng ấy.
// Đổi tên không cần mật khẩu; đổi số và Gmail xác nhận lại (ADR-156 điểm 4–7). Gmail chờ hiện ngay dưới dòng Gmail.
import { useRef, useState, type ReactNode } from "react";
import { ChevronRight, Mail, Smartphone, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { loiTaiKhoan } from "@/lib/auth/messages";
import { useChuyenDangNhap } from "@/lib/khach/session";
import { useDocLai, useGui, type HoSo } from "./du-lieu";
import { layXacThuc, NganSua, ONhap, XacThucLai } from "./manh-form";

type Ngan = "ten" | "so" | "gmail" | null;
export function ThongTinDangNhap({ p, bao }: { p: HoSo; bao: (text: string) => void }) {
  const api = useApi();
  const docLai = useDocLai();
  const g = useGui();
  const [ngan, setNgan] = useState<Ngan>(null);
  const [o, setO] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [google, setGoogle] = useState("");
  const guiThu = useRef(false);
  const [dangGuiThu, setDangGuiThu] = useState(false);
  useChuyenDangNhap(g.hetPhienRoi);

  const mo = (n: Exclude<Ngan, null>) => { g.xoaLoi(); setMatKhau(""); setGoogle(""); setO(n === "ten" ? p.display_name : ""); setNgan(n); };
  const dong = () => setNgan(null);
  const xong = async (text: string) => {
    const loi = await docLai();
    dong(); bao(loi ? `${text} Chưa đọc lại được tài khoản — kéo xuống để đọc lại.` : text);
  };
  const gui = () => {
    const gt = o.trim();
    if (ngan === "ten") {
      if (!gt) { g.setLoiO({ display_name: "Tên không được để trống." }); return; }
      void g.gui(() => call(api.PUT("/customer-accounts/current/display-name", { body: { display_name: gt } })), ["display_name"], () => xong("Đã lưu tên."));
      return;
    }
    const truong = ngan === "so" ? "phone" : "email";
    const loi: Record<string, string> = {};
    if (!gt) loi[truong] = ngan === "so" ? "Gõ số điện thoại mới." : "Gõ Gmail mới.";
    const xt = layXacThuc(p.has_password, matKhau, google);
    if (!xt.ok) loi[xt.o] = xt.text;
    if (Object.keys(loi).length || !xt.ok) { g.setLoiO(loi); return; }
    const o2 = [truong, "current_password", "google_credential"];
    if (ngan === "so") {
      void g.gui(() => call(api.PUT("/customer-accounts/current/phone", { body: { phone: gt, ...xt.xt } })), o2,
        () => xong("Đã đổi số điện thoại. Từ giờ đăng nhập bằng số mới."));
    } else {
      void g.gui(() => call(api.PUT("/customer-accounts/current/email", { body: { email: gt, ...xt.xt } })), o2,
        (hoSo) => xong(hoSo.pending_email ? `Đã gửi thư xác nhận tới ${hoSo.pending_email}.` : "Đã huỷ lần đổi Gmail."));
    }
  };
  async function guiLaiThu() {
    if (guiThu.current) return;
    guiThu.current = true; setDangGuiThu(true);
    try {
      const r = await call(api.POST("/customer-accounts/current/email-verification"));
      bao(r.ok ? `Đã gửi thư xác nhận tới ${p.pending_email}. Mở thư và bấm link trong 24 giờ.` : loiTaiKhoan(r.failure));
    } finally { guiThu.current = false; setDangGuiThu(false); }
  }

  const dong1 = (n: Exclude<Ngan, null>, icon: ReactNode, nhan: string, giaTri: string | null, viec: string, aria: string) =>
    <button type="button" className="tk-dong" aria-label={aria} onClick={() => mo(n)}>
      <span className="tk-icon" aria-hidden="true">{icon}</span>
      <span className="tk-chu"><span className="tk-nhan">{nhan}</span>
        <span className={giaTri ? "tk-gia-tri" : "tk-gia-tri tk-trong"}>{giaTri || "Chưa có"}</span></span>
      <span className="tk-viec" aria-hidden="true">{viec}</span><ChevronRight className="tk-mui" aria-hidden="true" />
    </button>;
  const ten = p.display_name.trim();
  const tieuDe = { ten: "Đổi tên", so: p.phone ? "Đổi số điện thoại" : "Thêm số điện thoại", gmail: p.email ? "Đổi Gmail" : "Thêm Gmail" };
  return <section aria-labelledby="tk-h-thong-tin" data-component="ThongTinDangNhap">
    <h2 id="tk-h-thong-tin" className="tk-muc">Thông tin đăng nhập</h2>
    <ul className="tk-nhom">
      <li>{dong1("ten", <User />, "Tên", ten || null, "Sửa", `Sửa tên, hiện là ${ten || "chưa có"}`)}</li>
      <li>{dong1("so", <Smartphone />, "Số điện thoại", p.phone, p.phone ? "Đổi" : "Thêm",
        p.phone ? `Đổi số điện thoại, hiện là ${p.phone}` : "Thêm số điện thoại")}</li>
      <li>{dong1("gmail", <Mail />, "Gmail", p.email, p.email ? "Đổi" : "Thêm", p.email ? `Đổi Gmail, hiện là ${p.email}` : "Thêm Gmail")}
        {p.pending_email && <div className="tk-gmail-cho" role="region" aria-label="Xác nhận Gmail">
          <p>Gmail <b>{p.pending_email}</b> đang chờ xác nhận. Mở thư và bấm link trong 24 giờ{p.email ? "; tới lúc ấy vẫn đăng nhập bằng Gmail cũ" : ""}.</p>
          <Button variant="outline" disabled={dangGuiThu} onClick={() => void guiLaiThu()}>{dangGuiThu ? "Đang gửi…" : "Gửi lại thư xác nhận"}</Button>
        </div>}
      </li>
    </ul>
    <NganSua id="tk-form-thong-tin" open={ngan !== null} dong={dong} tieuDe={ngan ? tieuDe[ngan] : ""} dangGui={g.dangGui} loiChung={g.loiChung}
      nhanGui={ngan === "ten" ? "Lưu tên" : ngan === "so" ? "Lưu số mới" : "Gửi thư xác nhận"} onSubmit={gui}
      moTa={ngan === "ten" ? "Tên hiện ở thẻ tài khoản và trên đơn bạn đặt." : ngan === "so"
        ? "Số mới dùng để đăng nhập ngay sau khi lưu, không cần mã xác nhận."
        : "Chúng tôi gửi thư xác nhận tới Gmail mới. Tới khi bạn bấm link, Gmail cũ vẫn dùng để đăng nhập."}>
      {ngan === "ten" && <ONhap id="display_name" nhan="Tên của bạn" autoComplete="name" value={o} toiDa={100} goiY="Không cần mật khẩu"
        onChange={(e) => setO(e.target.value)} loi={g.loiO.display_name} />}
      {ngan === "so" && <ONhap id="phone" nhan="Số điện thoại mới" type="tel" inputMode="tel" autoComplete="tel" value={o}
        goiY={p.phone ? `Số đang dùng: ${p.phone}` : "Có thể đăng nhập bằng số này"} onChange={(e) => setO(e.target.value)} loi={g.loiO.phone} />}
      {ngan === "gmail" && <ONhap id="email" nhan="Gmail mới" type="email" inputMode="email" autoComplete="email" value={o}
        goiY={p.email ? `Gmail đang dùng: ${p.email}` : undefined} onChange={(e) => setO(e.target.value)} loi={g.loiO.email} />}
      {ngan && ngan !== "ten" && <XacThucLai coMatKhau={p.has_password} matKhau={matKhau} setMatKhau={setMatKhau}
        google={google} setGoogle={setGoogle} loi={g.loiO} />}
    </NganSua>
  </section>;
}
