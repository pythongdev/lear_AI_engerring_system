"use strict";
/* BẢN THỬ (T-591). Số trong máy là số mẫu theo §4.3; hàm giá ở đây đóng vai máy chủ, trang thật chỉ hiện số máy chủ trả. */

/* ---------- Tiện ích ---------- */
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const sach = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const so = (n) => n.toLocaleString("vi-VN"), dong = (n) => `${so(n)}đ`;
const docSo = (v) => { const t = String(v ?? "").replace(/\D/g, ""); return t === "" ? null : Number(t); };
const khongDau = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim();
const gonTen = (s) => s.normalize("NFC").toLowerCase().trim().replace(/\s+/g, " "), trung = (a, b) => gonTen(a) === gonTen(b);
const ke = (x) => x.length < 2 ? x.join("") : `${x.slice(0, -1).join(", ")} và ${x.at(-1)}`;
const datDuong = (o, d, v) => { const k = d.split("."), c = k.pop(); k.reduce((x, y) => (x[y] ??= {}), o)[c] = v; };
const layDuong = (o, d) => d.split(".").reduce((x, y) => x?.[y], o);
const hinh = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  them: hinh('<path d="M12 5v14M5 12h14"/>'), bot: hinh('<path d="M5 12h14"/>'), dong: hinh('<path d="M18 6 6 18M6 6l12 12"/>'), mui: hinh('<path d="m9 6 6 6-6 6"/>'), lui: hinh('<path d="m15 6-6 6 6 6"/>'),
  len: hinh('<path d="m6 15 6-6 6 6"/>'), xuong: hinh('<path d="m6 9 6 6 6-6"/>'), tick: hinh('<path d="m5 13 4 4L19 7"/>'), mat: hinh('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  anMat: hinh('<path d="m3 3 18 18M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a18 18 0 0 1-3.2 3.9M6.6 6.6A17 17 0 0 0 2 12s4 7 10 7a10 10 0 0 0 5.4-1.6"/>'), bao: hinh('<path d="M12 3 2 20h20L12 3ZM12 10v4M12 17v.01"/>'),
  khoa: hinh('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), tim: hinh('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'), ba: hinh('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>'),
  the: hinh('<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>'), ds: hinh('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'), gon: hinh('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  anh: hinh('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 8"/>'), giam: hinh('<path d="M12 5v14M6 13l6 6 6-6"/>'), tang: hinh('<path d="M12 19V5M6 11l6-6 6 6"/>'), lap: hinh('<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>'),
};

/* ---------- Dữ liệu mẫu ---------- */
const TRAM = [["trang_banh", "Tráng bánh"], ["gap_banh", "Gấp bánh"], ["canh", "Canh"], ["quay", "Quầy"]];
const tenTram = (ma) => TRAM.find((x) => x[0] === ma)[1];
const MUC = { 1: 0, 2: 1000, 3: 1000, 4: 1000, 5: 0, 6: 1000 };
const duLieuDau = () => ({
  gio: "nghi", dem: 100, xem: [], ls: [],
  tp: [[1, "Bánh cuốn", 3000, 1, "trang_banh gap_banh"], [2, "Trứng chín", 8000, 1, "trang_banh gap_banh"], [3, "Trứng tái", 8000, 1, "trang_banh gap_banh"], [4, "Trứng vàng", 8000, 1, "trang_banh gap_banh"], [5, "Giò", 9000, 0, "gap_banh"], [6, "Canh bánh cuốn", 0, 0, "canh"]]
    .map(([id, ten, gia, nhan, tram]) => ({ id, ten, gia, nhan: !!nhan, tram: tram.split(" ") })),
  dm: [{ id: 1, ten: "Món lẻ", an: false }],
  mon: [[1, "Bánh cuốn", 1, "banhcuon"], [2, "Bánh trứng chín", 2, "trungchin"], [3, "Bánh trứng tái", 3, "trungtai"], [4, "Bánh trứng vàng", 4, "trungvang"], [5, "Giò bán rời", 5, "gio"], [6, "Canh bánh cuốn", 6, "canh"]]
    .map(([id, ten, tp, anh]) => ({ id, ten, dm: 1, tp: [{ id: tp, sl: 1 }], rau: id === 6, tt: "ban", anh })),
  lc: [[1, "nhan", "Chay", 0, 0, 0], [2, "nhan", "Thịt", 1000, 1, 1], [3, "nhan", "Thịt + mộc nhĩ", 1000, 0, 1], [4, "nhan", "Mộc nhĩ", 1000, 0, 1], [5, "luong", "Thường", 0, 1], [6, "luong", "Nhiều nhân", 1000, 0], [7, "rau", "Không rau", 0, 0], [8, "rau", "Ít rau", 0, 1], [9, "rau", "Nhiều rau", 0, 0]]
    .map(([id, nhom, ten, pt, md, luong]) => ({ id, nhom, ten, pt, md: !!md, luong: !!luong, an: false })),
  cb: [["Đầy đủ trứng chín", 26000, [[1, 3], [2, 1], [5, 1]], "ddchin"], ["Đầy đủ trứng tái", 26000, [[1, 3], [3, 1], [5, 1]], "ddtai"], ["Đầy đủ trứng vàng", 26000, [[1, 3], [4, 1], [5, 1]], "ddvang"], ["Suất giò", 21000, [[5, 1], [1, 4]], "suatgio"], ["Suất trứng chín", 20000, [[2, 1], [1, 4]], "stchin"], ["Suất trứng tái", 20000, [[3, 1], [1, 4]], "sttai"], ["Suất trứng vàng", 20000, [[4, 1], [1, 4]], "stvang"]]
    .map(([ten, gia, mon, anh], i) => ({ id: i + 1, ten, gia, an: false, tt: "ban", anh, mon: mon.map(([id, sl]) => ({ id, sl, muc: id === 5 ? {} : { ...MUC } })) })),
});
let S = duLieuDau();
const maMoi = () => ++S.dem;
const luc = () => (S.gio === "ban" ? "09:05" : "14:05");
const dangBan = () => S.gio === "ban";

/* ---------- Đọc dữ liệu, tính giá (đóng vai máy chủ) ---------- */
const timMon = (id) => S.mon.find((x) => x.id === +id), timTp = (id) => S.tp.find((x) => x.id === +id), timCb = (id) => S.cb.find((x) => x.id === +id), timLc = (id) => S.lc.find((x) => x.id === +id), timDm = (id) => S.dm.find((x) => x.id === +id);
const lcCua = (nhom, ca = false) => S.lc.filter((x) => x.nhom === nhom && (ca || !x.an));
const phanNhan = (m) => m.tp.reduce((n, x) => n + (timTp(x.id).nhan ? x.sl : 0), 0);
const giaMon = (m, ids) => m.tp.reduce((n, x) => n + timTp(x.id).gia * x.sl, 0) + phanNhan(m) * ids.reduce((n, i) => n + timLc(i).pt, 0);
const giaCb = (c, ids) => c.gia + c.mon.reduce((n, x) => n + (phanNhan(timMon(x.id)) ? x.sl * ids.reduce((a, i) => a + (x.muc[i] || 0), 0) : 0), 0);
/* Ba mức như bảng giá của quán. Loại nào có giá riêng thì ra dòng `them`, để không giấu giá nào. */
function bangMuc(gia, coNhan) {
  if (!coNhan) return { mot: gia([]), them: [] };
  const nhan = lcCua("nhan"), luong = lcCua("luong"), md = nhan.find((x) => x.md), thuong = luong.find((x) => x.md), khac = luong.filter((x) => !x.md), nhieu = khac[0];
  const cap = (f) => (f.luong ? [gia([f.id, thuong.id]), ...khac.map((k) => gia([f.id, k.id]))] : [gia([f.id])]);
  const chay = nhan.find((x) => x.id === 1), goc = cap(md), them = [], nhom = {};
  for (const f of nhan) if (f !== md && f !== chay) { const c = cap(f); if (String(c) !== String(goc) && !(c.length === 1 && chay && c[0] === gia([chay.id]))) (nhom[String(c)] ??= { ten: [], gia: c }).ten.push(f.ten); }
  for (const x of Object.values(nhom)) them.push({ ten: x.ten.join(", "), thit: x.gia[0], nhieu: x.gia[1] });
  khac.slice(1).forEach((k, i) => them.push({ ten: k.ten, thit: goc[i + 2] }));
  return { chay: chay ? gia([chay.id]) : null, thit: goc[0], nhieu: nhieu ? goc[1] : null, them };
}
const mucMon = (m) => bangMuc((ids) => giaMon(m, ids), phanNhan(m) > 0);
const mucCb = (c) => bangMuc((ids) => giaCb(c, ids), c.mon.some((x) => phanNhan(timMon(x.id))));
const macDinh = (b) => b.mot ?? b.thit;
const cbCoMon = (id) => S.cb.filter((c) => !c.an && c.mon.some((x) => x.id === +id));
const ttCb = (c) => (c.an ? "an" : c.tt === "nhap" ? "nhap" : c.mon.some((x) => timMon(x.id).tt !== "ban") ? "khuat" : "ban");
const viSaoKhuat = (c) => c.mon.map((x) => timMon(x.id)).filter((m) => m.tt !== "ban");
const lcTinhTien = () => S.lc.filter((x) => x.nhom !== "rau" && !x.an);
const thieuMuc = (c) => lcTinhTien().filter((o) => c.mon.some((x) => phanNhan(timMon(x.id)) && x.muc[o.id] === undefined));
const nhomMon = () => [...S.dm.filter((d) => !d.an), { id: 0, ten: "Món khác" }].map((d) => ({ ...d, mon: S.mon.filter((m) => (d.id ? m.dm === d.id : !timDm(m.dm) || timDm(m.dm).an)) }));
const trongCb = (c) => c.mon.map((x) => `${x.sl} ${timMon(x.id).ten.toLowerCase()}`).join(", ");
const canXem = (c) => S.xem.filter((x) => x.cb === c.id);

/* ---------- Trạng thái màn ---------- */
const TRANG = { "san-pham": ["Sản phẩm", trangSP], combo: ["Combo", trangCB], topping: ["Topping", trangTP], "menu-gia": ["Menu & giá", trangGia] };
const V = { trang: "san-pham", loc: { sp: "ban", cb: "ban" }, tim: { sp: "", cb: "" }, dang: { sp: "the", cb: "the", tp: "ds", gia: "ds" }, cuon: {}, ngan: [], khach: false, kb: null, anTp: false };
const N = () => V.ngan.at(-1)?.n;
const HD = {};
const mo = (ham, n = {}) => { moc(n); V.ngan.push({ ham, n, nut: V.nut, moi: true }); };

/* Không mất phần đang ghi: chụp ô nhập lúc mở, lúc đóng mà khác thì hỏi. Riêng ô lý do không tính, vì gõ lại rất nhanh. */
const KHONG_TINH = new Set(["loi", "da", "goc", "xn", "b", "kieu", "daMuc", "mo", "an", "v", "lydo"]);
const chup = (n) => JSON.stringify(n, (k, v) => { if (KHONG_TINH.has(k) || v === "" || v === null || v === false || (Array.isArray(v) && !v.length)) return undefined; return typeof v === "string" && /^[\d.]+$/.test(v) ? docSo(v) : v; });
const moc = (n) => { n.goc = chup(n); };
const DE_MAT = new Set(["dong1", "dongHet", "dongPhu", "moMuc", "viecNhom", "moXep", "xinAn", "chonTp", "sangGia", "sangCb"]);
function chay(h, ...a) {
  if (DE_MAT.has(h) && !V.khach) {
    if (V.ngan.at(-1)?.ham === nganBo) return HD.dong1();
    if (V.ngan.some((x) => chup(x.n) !== x.n.goc)) return mo(nganBo, { viec: [h, ...a] });
  }
  HD[h](...a);
}
function nganBo() {
  const d = V.ngan.at(-2);
  return { hoi: true, dau: "Bỏ phần đang ghi?", than: `<p>Bạn đang ghi dở ở <b>${sach(d.ham(d.n).dau)}</b>. Bỏ thì mất phần vừa ghi, phần đã lưu vẫn còn.</p>`, chan: nut("boLuon", "Bỏ phần này", "do") + nut("dong1", "Ghi tiếp", "cam") }; // nút giữ nằm đúng chỗ tay quen bấm Lưu
}
HD.boLuon = () => { const [h, ...a] = N().viec; V.ngan.pop(); V.ngan.forEach((x) => moc(x.n)); HD[h](...a); };

/* ---------- Mảnh dùng chung ---------- */
const nut = (a, chu, lop = "", o = {}) => `<button type="button" class="nut ${lop}" data-a="${a}"${o.nhan ? ` aria-label="${sach(o.nhan)}"` : ""}${o.khoa ? " disabled" : ""}${o.bam !== undefined ? ` aria-pressed="${o.bam}"` : ""}>${o.i || ""}${chu}</button>`;
const nhan = (chu, lop = "", i = "") => `<span class="nhan ${lop}">${i}${chu}</span>`;
const anhMon = (x, lop = "") => `<span class="anh ${lop}">${x.anh ? `<img src="${ANH[x.anh] || x.anh}" alt="" loading="lazy">` : I.anh}</span>`;
/* Tìm không ra ở ô lọc đang xem thì chỉ sang ô có, không nói là quán không có. */
const khongRa = (k, loai, ds, tt) => { const c = tt.map(([v, t]) => [v, t, ds.filter((x) => x[1] === v).length]).filter((x) => x[2]); return `<div class="trong">${c.length ? `<p>Không có ${loai} nào tên như vậy ở ô này. Có ở:</p><div class="goi-y">${c.map(([v, t, n]) => nut(`loc|${k}|${v}`, `${t} <span>${n}</span>`, "nho")).join("")}</div>` : `<p>Quán không có ${loai} nào tên như vậy.</p>`}</div>`; };
const chonDang = (k, ten) => `<div class="chon" role="group" aria-label="Dạng hiển thị ${ten}">${[["the", "Thẻ"], ["ds", "Danh sách"], ["gon", "Gọn"]].map(([v, t]) => `<button type="button" data-a="dang|${k}|${v}" aria-pressed="${V.dang[k] === v}">${I[v]}${t}</button>`).join("")}</div>`;
const oTim = (k, ten) => `<label class="tim">${I.tim}<span class="an">Tìm ${ten}</span><input type="search" data-tim="${k}" value="${sach(V.tim[k])}" placeholder="Tìm ${ten}" autocomplete="off"></label>`;
const oSo = (n) => (n === null || n === undefined ? "–" : so(n));
const baGia = (b, lop = "") => (b.mot !== undefined ? `<dl class="ba-gia mot ${lop}"><div><dt>Một giá</dt><dd>${b.mot ? so(b.mot) : "Không tính tiền"}</dd></div></dl>` : `<dl class="ba-gia ${lop}"><div><dt>Chay</dt><dd>${oSo(b.chay)}</dd></div><div class="chinh"><dt>Thịt</dt><dd>${oSo(b.thit)}</dd></div><div><dt>Nhiều</dt><dd>${oSo(b.nhieu)}</dd></div></dl>`)
  + (lop.includes("du") ? b.them.map((t) => `<p class="nhe">${sach(t.ten)}: ${so(t.thit)}${t.nhieu !== undefined ? `, nhiều nhân ${so(t.nhieu)}` : ""}</p>`).join("") : "");
const loi = (n, k) => `<span class="loi" tabindex="-1" id="loi-${k.replace(/\./g, "-")}" data-loi="${k}"${n.loi?.[k] ? "" : " hidden"}>${sach(n.loi?.[k] || "")}</span>`;
const baoSai = (n, k) => (n.loi?.[k] ? ` aria-invalid="true" aria-describedby="loi-${k.replace(/\./g, "-")}"` : "");
function oNhap(n, k, ten, o = {}) {
  const gt = layDuong(n, k) ?? "", tt = `data-n="${k}" id="o-${k.replace(/\./g, "-")}"${baoSai(n, k)}`;
  const o2 = o.chon ? `<select ${tt}>${o.chon.map(([v, t]) => `<option value="${v}"${String(gt) === String(v) ? " selected" : ""}>${sach(t)}</option>`).join("")}</select>`
    : o.so ? `<span class="o-so"><input ${tt} data-so inputmode="numeric" value="${gt === "" ? "" : so(docSo(gt))}" placeholder="${o.goiY || ""}" autocomplete="off"><i>đ</i></span>` : `<input ${tt} value="${sach(gt)}" placeholder="${sach(o.goiY || "")}" autocomplete="off">`;
  return `<div class="o-nhap"><label for="o-${k.replace(/\./g, "-")}">${ten}</label>${o2}${loi(n, k)}</div>`;
}
const oLyDo = (n, goiY = []) => `<div class="ly-do">${oNhap(n, "lydo", "Lý do")}${goiY.length ? `<div class="goi-y" role="group" aria-label="Lý do hay dùng">${goiY.map((g) => nut(`lyDo|${g}`, g, "nho", { bam: n.lydo === g })).join("")}</div>` : ""}</div>`;
const chanForm = (a, chu) => `<div class="hang-nut">${nut("huyMuc", "Huỷ")}${nut(a, chu, "cam")}</div>`;
const muc = (n, k, ten, xem, form, o = {}) => `<section class="muc${n.mo === k ? " mo" : ""}"><div class="muc-dau"><h4>${ten}</h4>${n.da?.[k] ? nhan(`Đã lưu ${n.da[k]}`, "xanh", I.tick) : ""}${n.mo === k ? "" : o.phai ?? nut(`moMuc|${k}`, "Sửa", "nho", { nhan: `Sửa ${ten.toLowerCase()}`, khoa: o.khoa })}</div>${n.mo === k ? form() : xem}</section>`;
const buocSo = (a, v, ten) => `<div class="buoc">${nut(`${a}|-1`, "", "vuong", { i: I.bot, nhan: `Bớt ${ten}`, khoa: v <= 1 })}<output aria-label="Số lượng ${sach(ten)}">${v}</output>${nut(`${a}|1`, "", "vuong", { i: I.them, nhan: `Thêm ${ten}` })}</div>`;
const tich = (a, co, chu, phu = "", khoa = false) => `<label class="tich${khoa ? " khoa" : ""}"><input type="checkbox" data-doi="${a}"${co ? " checked" : ""}${khoa ? " disabled" : ""}><span><b>${chu}</b>${phu ? `<small>${phu}</small>` : ""}</span></label>`;
const bia = (anh, ten, phu, viec) => `<header class="bia"><img src="${ANH[anh]}" alt=""><div class="bia-hang"><div><h1 tabindex="-1">${ten}</h1><p>${phu}</p></div>${viec}</div></header>`;
const hop = (chu, lop = "", i = "", nutHop = "") => `<div class="hop ${lop}">${i}<p>${chu}</p>${nutHop}</div>`;
const dsNho = (ds) => `<ul class="ds-nho">${ds.join("")}</ul>`;
const dongCb = (c, phu) => `<li>${anhMon(c, "nho")}<span><b>${sach(c.ten)}</b><small>${phu}</small></span></li>`;
const thieu = (n, dk) => { n.loi = Object.fromEntries(dk.filter(([, sai]) => sai).map(([k, , t]) => [k, t])); if (!Object.keys(n.loi).length) { n.loi = null; return false; } V.toiLoi = true; return true; };
const canLyDo = (n) => ["lydo", !n.lydo?.trim(), "Ghi một lý do ngắn."];
const bao = (chu, hoan) => { V.bao = chu; V.hoan = hoan; };
HD.hoanTac = () => { const h = V.hoan; V.hoan = null; h?.(); };

/* ---------- Trang Sản phẩm ---------- */
const NHAN_MON = { nhap: () => nhan("Chưa bán", "cam"), ngung: () => nhan("Ngừng bán", "toi") };
const LOC_SP = [["ban", "Đang bán"], ["ngung", "Ngừng bán"], ["nhap", "Chưa bán"]], LOC_CB = [["ban", "Đang bán"], ["khuat", "Khách không thấy"], ["an", "Đã ẩn"], ["nhap", "Chưa bán"]];
const phuGia = (m) => (phanNhan(m) ? `nhân ${lcCua("nhan").find((x) => x.md).ten.toLowerCase()}` : "");
const giaMau = (m) => { const g = macDinh(mucMon(m)); return g ? dong(g) : "Không tính tiền"; };
function trangSP() {
  const dem = (k) => S.mon.filter((m) => m.tt === k).length, q = khongDau(V.tim.sp), l = V.loc.sp, d = V.dang.sp;
  const nhom = nhomMon().map((g) => ({ ...g, tong: g.mon.length, mon: g.mon.filter((m) => m.tt === l && khongDau(m.ten).includes(q)) })), co = nhom.some((g) => g.mon.length), an = S.dm.filter((x) => x.an);
  const the = (m) => {
    const cb = cbCoMon(m.id).length, phu = cb ? `Trong ${cb} combo` : "Chưa có trong combo nào";
    if (d === "the") return `<li><button type="button" class="the-mon${m.tt === "ban" ? "" : " mo-di"}" data-a="moMon|${m.id}">${anhMon(m)}${NHAN_MON[m.tt]?.() || ""}<b>${sach(m.ten)}</b><span class="gia${macDinh(mucMon(m)) ? "" : " khong"}">${giaMau(m)} <small>${phuGia(m)}</small></span><small>${phu}</small></button></li>`;
    if (d === "ds") return `<li><button type="button" class="dong" data-a="moMon|${m.id}">${anhMon(m, "vua")}<span class="giua"><b>${sach(m.ten)}</b><small>${m.tp.map((x) => `${x.sl} ${timTp(x.id).ten.toLowerCase()}`).join(", ")}. ${phu}</small>${NHAN_MON[m.tt]?.() || ""}</span><span class="cuoi"><b>${giaMau(m)}</b><small>${phuGia(m)}</small></span>${I.mui}</button></li>`;
    return `<li><button type="button" class="dong gon" data-a="moMon|${m.id}"><span class="giua"><b>${sach(m.ten)}</b></span>${NHAN_MON[m.tt]?.() || ""}<span class="cuoi"><b>${giaMau(m)}</b></span>${I.mui}</button></li>`;
  };
  return `${bia("bia-sp", "Sản phẩm", `${dem("ban")} món đang bán`, nut("themMon", "Thêm món", "cam", { i: I.them }))}
${dem("nhap") && l !== "nhap" ? `<div class="viec">${hop(`<b>${dem("nhap")} món chưa bán.</b> Khách chưa thấy.`, "cam", I.anMat, nut("loc|sp|nhap", "Xem", "nho"))}</div>` : ""}
<div class="cong-cu"><div class="loc" role="group" aria-label="Lọc món">${LOC_SP.map(([k, t]) => nut(`loc|sp|${k}`, `${t} <span>${dem(k)}</span>`, "nho", { bam: l === k })).join("")}</div>${oTim("sp", "tên món")}${chonDang("sp", "món")}</div>
<div data-song="sp">${nhom.map((g) => {
    if (!g.mon.length && (q || l !== "ban" || !g.id)) return "";
    return `<section class="nhom"><div class="nhom-dau"><h2>${sach(g.ten)}</h2><small>${g.mon.length} món</small>${g.id ? nut(`moNhom|${g.id}`, "", "vuong chu", { i: I.ba, nhan: `Sửa nhóm ${g.ten}` }) : ""}</div>${g.mon.length ? `<ul class="${d === "the" ? "luoi" : "ds"}">${g.mon.map(the).join("")}</ul>` : `<p class="trong">${g.tong ? "Không có món đang bán" : "Chưa có món"}, nên khách chưa thấy nhóm này.</p>`}</section>`;
  }).join("")}${co ? "" : q ? khongRa("sp", "món", S.mon.filter((m) => khongDau(m.ten).includes(q)).map((m) => [m, m.tt]), LOC_SP) : l === "ban" ? "" : `<p class="trong">Không có món nào ${l === "ngung" ? "ngừng bán" : "chưa bán"}.</p>`}</div>
<div class="cuoi-trang">${nut("themNhom", "Thêm danh mục", "", { i: I.them })}${an.map((x) => nut(`hienNhom|${x.id}`, `Hiện lại nhóm ${sach(x.ten)}`, "", { i: I.mat })).join("")}</div>`;
}
HD.themMon = () => mo(nganThemMon, { b: 1, dm: S.dm.find((x) => !x.an)?.id ?? "", tp: [], rau: false, kieu: "co" });
HD.moMon = (id) => mo(nganMon, { id: +id });

/* Ngăn một món */
function nganMon(n) {
  const m = timMon(n.id), cb = cbCoMon(m.id), b = mucMon(m), coNhan = phanNhan(m) > 0;
  const nhomLc = [...(coNhan ? ["Nhân", "Lượng nhân"] : []), ...(m.rau ? ["Rau"] : [])];
  return {
    dau: m.ten, bia: anhMon(m), nhan: m.tt === "ban" ? nhan("Đang bán", "tren-anh") : NHAN_MON[m.tt](),
    than: `${m.tt === "nhap" ? hop("<b>Khách chưa thấy món này.</b> Soát giá và trạm bếp rồi bắt đầu bán.", "cam", I.anMat) : ""}
${muc(n, "ten", "Tên và danh mục", `<p>${sach(m.ten)}</p><p class="nhe">${sach(timDm(m.dm)?.ten || "Món khác")}</p>`, () => `${oNhap(n, "ten", "Tên món")}${oNhap(n, "dm", "Danh mục", { chon: S.dm.filter((x) => !x.an || x.id === m.dm).map((x) => [x.id, x.ten]) })}${oLyDo(n, ["Đổi cách gọi"])}${chanForm("luuTen", "Lưu tên")}`)}
${muc(n, "bep", "Bếp làm", `<ul class="phan">${m.tp.map((x) => { const t = timTp(x.id); return `<li><b>${x.sl} × ${sach(t.ten)}</b><small>${t.tram.map(tenTram).join(", ")}${t.nhan ? ", nhận nhân" : ""}</small></li>`; }).join("")}</ul>`, () => `${dangBan() ? hop("Đang giờ bán. Lượt gọi sau khi lưu mới làm theo số mới.", "cam", I.bao) : ""}${suaTp(n)}${loi(n, "tp")}${oLyDo(n, ["Đổi suất"])}${chanForm("luuBep", "Lưu phần bếp")}`)}
${muc(n, "chon", "Khách chọn", nhomLc.length ? `<div class="cac-nhan">${nhomLc.map((x) => nhan(x)).join("")}</div>` : `<p class="nhe">Không có gì để chọn thêm.</p>`, () => `${tich("", coNhan, "Nhân và Lượng nhân", coNhan ? "Món có phần nhận nhân nên luôn hiện" : "Món không nhận nhân nên không hiện", true)}${tich("rau", n.rau, "Rau", "Không tính tiền. Hôm nay chỉ canh bánh cuốn có")}${oLyDo(n)}${chanForm("luuChon", "Lưu")}`)}
${muc(n, "gia", "Giá", baGia(b, "to du"), null, { phai: m.tp.length ? nut(`sangGia|${m.tp[0].id}`, `Đổi ở Menu &amp; giá`, "nho", { i: "" }) : "" })}
${muc(n, "cb", cb.length ? `Trong ${cb.length} combo` : "Combo", cb.length ? `<div class="cac-nhan">${cb.map((c) => nut(`sangCb|${c.id}`, sach(c.ten), "nho")).join("")}</div>` : `<p class="nhe">Chưa có trong combo nào.</p>`, null, { phai: "" })}
${muc(n, "anh", "Ảnh", `<p class="nhe">${m.anh ? "Khách đang thấy ảnh ở trên." : "Chưa có ảnh."}</p>`, () => formAnh(n))}`,
    chan: n.mo ? "" : m.tt === "ban" ? nut(`hoiNgung|${m.id}`, "Ngừng bán", "do") : m.tt === "nhap" ? nut(`batDau|${m.id}`, "Bắt đầu bán", "cam") : nut(`hoiLai|${m.id}`, "Bán lại", "cam"),
  };
}
const suaTp = (n) => `<ul class="sua-tp">${n.tp.map((x, i) => `<li><span><b>${sach(timTp(x.id)?.ten || x.moi.ten)}</b><small>${(timTp(x.id) || x.moi).tram.map(tenTram).join(", ")}</small></span>${buocSo(`slTp|${i}`, x.sl, timTp(x.id)?.ten || x.moi.ten)}${n.tp.length > 1 ? nut(`goTp|${i}`, "", "vuong chu", { i: I.dong, nhan: `Gỡ ${timTp(x.id)?.ten || x.moi.ten}` }) : ""}</li>`).join("")}</ul>${n.b ? "" : themTpCo(n)}`;
const themTpCo = (n) => { const c = S.tp.filter((t) => !n.tp.some((x) => x.id === t.id)); return c.length ? `<div class="o-nhap"><label for="them-tp">Thêm thứ bếp đang làm</label><select id="them-tp" data-doi="themTp"${baoSai(n, "tp")}><option value="">Chọn</option>${c.map((t) => `<option value="${t.id}">${sach(t.ten)}, ${dong(t.gia)}</option>`).join("")}</select></div>` : ""; };
const formAnh = (n) => `<div class="chon-anh">${n.anhMoi ? `<span class="anh"><img src="${n.anhMoi}" alt="Ảnh mới"></span>` : ""}<label class="nut">${I.anh}Chọn ảnh từ máy<input type="file" class="an" accept="image/jpeg,image/png,image/webp" data-tep></label>${loi(n, "anhMoi")}</div>${oLyDo(n, ["Ảnh đẹp hơn"])}${chanForm("luuAnh", "Lưu ảnh")}`;
HD.moMuc = (k) => {
  const n = N(), m = n.cbId ? timCb(n.cbId) : timMon(n.id);
  Object.assign(n, { mo: k, lydo: "", loi: null, anhMoi: null, ten: m.ten });
  if (n.cbId) Object.assign(n, { gia: m.gia, mon: m.mon.map((x) => ({ id: x.id, sl: x.sl })), muc: Object.fromEntries(m.mon.map((x) => [x.id, { ...x.muc }])) });
  else Object.assign(n, { dm: m.dm, tp: m.tp.map((x) => ({ ...x })), rau: m.rau });
  moc(n); V.toiMuc = true;
};
HD.huyMuc = () => { const n = N(); n.mo = null; n.loi = null; moc(n); };
HD.lyDo = (g) => { const n = N(); n.lydo = g; if (n.loi) delete n.loi.lydo; };
HD.slTp = (i, d) => { N().tp[i].sl += +d; };
HD.goTp = (i) => { N().tp.splice(i, 1); };
HD.themTp = (v) => { if (v) { const n = N(); n.tp.push({ id: +v, sl: 1 }); if (n.loi) delete n.loi.tp; } };
HD.rau = (v) => { N().rau = v; };
const xongMuc = (n, k, chu) => { n.da = { ...n.da, [k]: luc() }; n.mo = null; n.loi = null; moc(n); bao(chu); };
HD.luuTen = () => { const n = N(), m = timMon(n.id); if (thieu(n, [["ten", !n.ten.trim(), "Món phải có tên."], ["ten", n.ten.trim() && S.mon.some((x) => x !== m && trung(x.ten, n.ten)), "Đã có món tên này."], canLyDo(n)])) return; m.ten = n.ten.trim(); m.dm = +n.dm; xongMuc(n, "ten", "Đã lưu. Đơn cũ vẫn giữ tên cũ."); };
HD.luuBep = () => { const n = N(), m = timMon(n.id); if (thieu(n, [canLyDo(n)])) return; m.tp = n.tp; xongMuc(n, "bep", "Đã lưu phần bếp."); };
HD.luuChon = () => { const n = N(), m = timMon(n.id); if (thieu(n, [canLyDo(n)])) return; m.rau = n.rau; xongMuc(n, "chon", "Đã lưu."); };
HD.luuAnh = () => { const n = N(), m = n.cbId ? timCb(n.cbId) : timMon(n.id); if (thieu(n, [["anhMoi", !n.anhMoi, "Chưa chọn ảnh."], canLyDo(n)])) return; m.anh = n.anhMoi; xongMuc(n, "anh", "Đã đổi ảnh. Khách thấy ảnh mới."); };
HD.batDau = (id) => { timMon(id).tt = "ban"; V.loc.sp = "ban"; dongNgan(); bao(`Khách đã thấy ${timMon(id).ten} trên menu.`); };
HD.hoiNgung = (id) => mo(nganNgung, { id: +id });
HD.hoiLai = (id) => mo(nganLai, { id: +id });
function nganNgung(n) {
  const m = timMon(n.id), cb = cbCoMon(m.id).filter((c) => ttCb(c) === "ban");
  return { dau: `Ngừng bán ${m.ten}`, than: `${cb.length ? `<h4>${cb.length} combo cũng ngừng theo</h4>${dsNho(cb.map((c) => dongCb(c, trongCb(c))))}` : `<p>Không combo nào ngừng theo.</p>`}<p class="nhe">Lượt khách đã gọi vẫn làm bình thường.</p>${oLyDo(n, ["Hết hàng hôm nay", "Nghỉ bán món này"])}`, chan: nut("thoi", "Thôi") + nut("ngung", cb.length ? `Ngừng món và ${cb.length} combo` : "Ngừng bán", "do day") };
}
HD.ngung = () => { const n = N(), m = timMon(n.id), k = cbCoMon(m.id).filter((c) => ttCb(c) === "ban").length; if (thieu(n, [canLyDo(n)])) return; m.tt = "ngung"; dongNgan(); bao(`Đã ngừng ${m.ten}${k ? ` và ${k} combo có món này` : ""}.`); };
function nganLai(n) {
  const m = timMon(n.id), cb = cbCoMon(m.id), lai = cb.filter((c) => c.tt === "ban" && viSaoKhuat(c).every((x) => x === m)), con = cb.filter((c) => c.tt === "ban" && !lai.includes(c));
  return { dau: `Bán lại ${m.ten}`, than: `<p>Trở lại menu với giá đang ghi:</p>${baGia(mucMon(m), "to du")}${lai.length ? `<h4>${lai.length} combo trở lại theo</h4>${dsNho(lai.map((c) => dongCb(c, `${dong(c.gia)}`)))}` : ""}${con.length ? `<p class="nhe">${con.length} combo vẫn chưa bán được vì còn món khác đang ngừng.</p>` : ""}${oLyDo(n, ["Có hàng lại"])}`, chan: nut("thoi", "Thôi") + nut("banLai", "Bán lại", "cam") };
}
HD.banLai = () => { const n = N(), m = timMon(n.id); if (thieu(n, [canLyDo(n)])) return; m.tt = "ban"; V.loc.sp = "ban"; dongNgan(); bao(`${m.ten} đã trở lại menu.`); };

/* Thêm món, ba bước */
const thanhBuoc = (b, ten) => `<ol class="buoc-thanh">${ten.map((t, i) => `<li${i + 1 === b ? ' class="dang" aria-current="step"' : i + 1 < b ? ' class="xong"' : ""}><i>${i + 1 < b ? I.tick : i + 1}</i>${t}</li>`).join("")}</ol>`;
const monTam = (n) => { const tam = n.tp.map((x) => ({ sl: x.sl, t: timTp(x.id) || x.moi })), pn = tam.reduce((a, x) => a + (x.t.nhan ? x.sl : 0), 0); return { pn, b: bangMuc((ids) => tam.reduce((a, x) => a + x.t.gia * x.sl, 0) + pn * ids.reduce((a, i) => a + timLc(i).pt, 0), pn > 0) }; };
function nganThemMon(n) {
  const b1 = () => `${oNhap(n, "ten", "Tên món", { goiY: "Ví dụ: Bánh cuốn tôm" })}${oNhap(n, "dm", "Danh mục", { chon: S.dm.filter((x) => !x.an).map((x) => [x.id, x.ten]) })}`;
  const b2 = () => `${n.tp.length ? suaTp(n) : ""}${loi(n, "tp")}<div class="chon hai" role="group" aria-label="Thêm vào món">${[["co", "Thứ bếp đang làm"], ["moi", "Thứ mới"]].map(([k, t]) => `<button type="button" data-a="kieu|${k}" aria-pressed="${n.kieu === k}">${t}</button>`).join("")}</div>
${n.kieu === "co" ? themTpCo(n) : `<div class="khung">${oNhap(n, "tpTen", "Tên thứ mới", { goiY: "Ví dụ: Bánh cuốn tôm" })}${oNhap(n, "tpGia", "Giá gốc, chưa có nhân", { so: true })}
<fieldset aria-describedby="loi-tram"><legend>Trạm nào làm? Chọn một hoặc nhiều</legend><div class="luoi-tich">${TRAM.map(([k, t]) => tich(`tram|${k}`, n.tram?.includes(k), t)).join("")}</div>${loi(n, "tram")}</fieldset>${tich("tpNhan", n.tpNhan, "Nhận nhân", "Khách chọn được loại nhân và lượng nhân")}${nut("gopTp", "Cho vào món", "", { i: I.them })}</div>`}`;
  const t = monTam(n);
  const b3 = () => `${hop(t.pn ? "Món có phần nhận nhân, nên khách chọn được <b>Nhân</b> và <b>Lượng nhân</b>." : "Món không nhận nhân, nên khách không phải chọn nhân.", "", I.tick)}${tich("rau", n.rau, "Cho chọn rau", "Không tính tiền. Hôm nay chỉ canh bánh cuốn có")}<h4>Khách sẽ trả</h4>${baGia(t.b, "to du")}<h4>Bếp sẽ thấy việc ở</h4><div class="cac-nhan">${[...new Set(n.tp.flatMap((x) => (timTp(x.id) || x.moi).tram))].map((k) => nhan(tenTram(k))).join("")}</div>`;
  return { dau: "Thêm món", than: `${thanhBuoc(n.b, ["Món", "Bếp làm", "Soát lại"])}${[b1, b2, b3][n.b - 1]()}`, chan: `${n.b > 1 ? nut("buoc|-1", "Quay lại") : nut("thoi", "Thôi")}${n.b < 3 ? nut("buoc|1", "Tiếp", "cam") : nut("luuMon", "Lưu, chưa bán", "cam")}` };
}
HD.kieu = (k) => { N().kieu = k; };
HD.tram = (k, co) => { const n = N(); n.tram = (n.tram || []).filter((x) => x !== k).concat(co ? [k] : []); if (n.loi) delete n.loi.tram; };
HD.tpNhan = (co) => { N().tpNhan = co; };
HD.gopTp = () => {
  const n = N(), g = docSo(n.tpGia);
  if (thieu(n, [["tpTen", !n.tpTen?.trim(), "Phải có tên."], ["tpTen", n.tpTen?.trim() && (S.tp.some((x) => trung(x.ten, n.tpTen)) || n.tp.some((x) => x.moi && trung(x.moi.ten, n.tpTen))), "Bếp đang làm thứ này rồi, chọn ở ô bên cạnh."], ["tpGia", g === null, "Ghi giá gốc, không tính tiền thì ghi 0."], ["tram", !n.tram?.length, "Chọn ít nhất một trạm, không thì bếp không thấy việc."]])) return false;
  n.tp.push({ sl: 1, moi: { ten: n.tpTen.trim(), gia: g, nhan: !!n.tpNhan, tram: TRAM.map((x) => x[0]).filter((x) => n.tram.includes(x)) } });
  Object.assign(n, { tpTen: "", tpGia: "", tram: [], tpNhan: false, kieu: "co" }); return true;
};
HD.buoc = (d) => {
  const n = N();
  if (+d > 0 && n.b === 1 && thieu(n, n.cb ? [["ten", !n.ten?.trim(), "Combo phải có tên."], ["ten", n.ten?.trim() && S.cb.some((x) => trung(x.ten, n.ten)), "Đã có combo tên này."], ["mon", !n.mon.length, "Chọn ít nhất một món."]] : [["ten", !n.ten?.trim(), "Món phải có tên."], ["ten", n.ten?.trim() && S.mon.some((x) => trung(x.ten, n.ten)), "Đã có món tên này. Món đã ngừng thì bấm Bán lại."], ["dm", !n.dm, "Thêm một danh mục trước."]])) return;
  if (+d > 0 && n.b === 2 && n.cb && thieu(n, [["gia", !docSo(n.gia), "Ghi giá combo."]])) return;
  if (+d > 0 && n.b === 2 && !n.cb) { if (n.kieu === "moi" && (n.tpTen?.trim() || docSo(n.tpGia) !== null || !n.tp.length) && !HD.gopTp()) return; if (thieu(n, [["tp", !n.tp.length, "Chọn ít nhất một thứ bếp phải làm."]])) return; }
  n.b += +d; n.loi = null; V.dauNgan = true;
};
HD.luuMon = () => {
  const n = N(), id = maMoi();
  const tp = n.tp.map((x) => { if (x.id) return { id: x.id, sl: x.sl }; const t = { id: maMoi(), ...x.moi }; S.tp.push(t); return { id: t.id, sl: x.sl }; });
  S.mon.push({ id, ten: n.ten.trim(), dm: +n.dm, tp, rau: n.rau, tt: "nhap", anh: null }); V.loc.sp = "nhap"; V.ngan.pop(); mo(nganMon, { id }); bao("Đã lưu. Khách chưa thấy món này.");
};

/* Danh mục, nằm trong Sản phẩm */
HD.themNhom = () => mo(nganThemNhom, {});
function nganThemNhom(n) { return { dau: "Thêm danh mục", than: `${oNhap(n, "ten", "Tên danh mục", { goiY: "Ví dụ: Đặc sản" })}<p class="nhe">Khách thấy nhóm này khi có ít nhất một món đang bán.</p>`, chan: nut("thoi", "Thôi") + nut("luuNhom", "Thêm danh mục", "cam") }; }
HD.luuNhom = () => { const n = N(); if (thieu(n, [["ten", !n.ten?.trim(), "Danh mục phải có tên."], ["ten", n.ten?.trim() && S.dm.some((x) => trung(x.ten, n.ten)), "Đã có danh mục tên này."]])) return; S.dm.push({ id: maMoi(), ten: n.ten.trim(), an: false }); V.loc.sp = "ban"; dongNgan(); bao(`Đã thêm nhóm ${n.ten.trim()}.`); };
HD.moNhom = (id) => mo(nganNhom, { id: +id, ten: timDm(id).ten });
function nganNhom(n) {
  const d = timDm(n.id), k = S.mon.filter((m) => m.dm === d.id && m.tt === "ban").length;
  const dongViec = (v, ten, form) => `<section class="muc${n.v === v ? " mo" : ""}"><div class="muc-dau"><h4>${ten}</h4>${n.v === v ? "" : nut(`viecNhom|${v}`, "Mở", "nho", { nhan: `Mở ${ten.toLowerCase()}` })}</div>${n.v === v ? form() : ""}</section>`;
  return { dau: `Nhóm ${d.ten}`, than: `${dongViec("ten", "Đổi tên", () => `${oNhap(n, "ten", "Tên danh mục")}${oLyDo(n)}<div class="hang-nut">${nut("luuTenNhom", "Lưu tên", "cam")}</div>`)}
<section class="muc"><div class="muc-dau"><h4>Xếp thứ tự menu</h4>${nut("moXep", "Mở", "nho", { nhan: "Mở xếp thứ tự menu" })}</div></section>
${dongViec("an", "Ẩn nhóm này", () => `<p>${k ? `${k} món của nhóm <b>vẫn bán</b>, khách thấy ở nhóm <b>Món khác</b>.` : "Nhóm không có món đang bán."} Hiện lại nhóm thì món về chỗ cũ.</p>${oLyDo(n)}<div class="hang-nut">${nut("anNhom", "Ẩn nhóm", "do")}</div>`)}` };
}
HD.viecNhom = (v) => { const n = N(); Object.assign(n, { v, lydo: "", loi: null, ten: timDm(n.id).ten }); moc(n); };
HD.luuTenNhom = () => { const n = N(), d = timDm(n.id); if (thieu(n, [["ten", !n.ten?.trim(), "Danh mục phải có tên."], ["ten", n.ten?.trim() && S.dm.some((x) => x !== d && trung(x.ten, n.ten)), "Đã có danh mục tên này."], canLyDo(n)])) return; d.ten = n.ten.trim(); dongNgan(); bao("Đã đổi tên nhóm."); };
HD.anNhom = () => { const n = N(), d = timDm(n.id); if (thieu(n, [canLyDo(n)])) return; d.an = true; dongNgan(); bao(`Đã ẩn nhóm ${d.ten}. Các món vẫn bán.`); };
HD.hienNhom = (id) => mo(nganHienNhom, { id: +id });
function nganHienNhom(n) { const d = timDm(n.id); return { dau: `Hiện lại nhóm ${d.ten}`, than: `<p>${S.mon.filter((m) => m.dm === d.id).length} món trở về nhóm này, đúng chỗ cũ.</p>${oLyDo(n, ["Ẩn nhầm"])}`, chan: nut("thoi", "Thôi") + nut("xongHienNhom", "Hiện lại", "cam") }; }
HD.xongHienNhom = () => { const n = N(), d = timDm(n.id); if (thieu(n, [canLyDo(n)])) return; d.an = false; dongNgan(); bao(`Nhóm ${d.ten} đã hiện lại.`); };
HD.moXep = () => { V.ngan.pop(); mo(nganXep, { dm: S.dm.map((x) => x.id), mon: S.mon.map((x) => x.id) }); };
function nganXep(n) {
  const nutDoi = (l, id, ten, dau, cuoi) => `<span class="len-xuong">${nut(`xep|${l}|${id}|-1`, "", "vuong", { i: I.len, nhan: `Đưa ${ten} lên`, khoa: dau })}${nut(`xep|${l}|${id}|1`, "", "vuong", { i: I.xuong, nhan: `Đưa ${ten} xuống`, khoa: cuoi })}</span>`;
  const hien = n.dm.filter((x) => !timDm(x).an);
  return { dau: "Xếp thứ tự menu", than: `<p class="nhe">Khách thấy đúng thứ tự này. Combo luôn ở dưới cùng.</p>${hien.map((d, i) => { const m = n.mon.filter((x) => timMon(x).dm === d); return `<section class="xep"><div class="xep-dau"><h4>${sach(timDm(d).ten)}</h4>${hien.length > 1 ? nutDoi("dm", d, `nhóm ${timDm(d).ten}`, i === 0, i === hien.length - 1) : ""}</div><ul>${m.map((x, j) => `<li>${anhMon(timMon(x), "nho")}<b>${sach(timMon(x).ten)}</b>${nutDoi("mon", x, timMon(x).ten, j === 0, j === m.length - 1)}</li>`).join("") || `<li class="nhe">Chưa có món</li>`}</ul></section>`; }).join("")}`, chan: nut("thoi", "Thôi") + nut("luuXep", "Lưu thứ tự", "cam") };
}
HD.xep = (l, id, d) => { const n = N(), a = n[l], cung = l === "dm" ? a.filter((x) => !timDm(x).an) : a.filter((x) => timMon(x).dm === timMon(id).dm), kia = cung[cung.indexOf(+id) + +d], i = a.indexOf(+id), j = a.indexOf(kia); [a[i], a[j]] = [a[j], a[i]]; };
HD.luuXep = () => { const n = N(); S.dm.sort((a, b) => n.dm.indexOf(a.id) - n.dm.indexOf(b.id)); S.mon.sort((a, b) => n.mon.indexOf(a.id) - n.mon.indexOf(b.id)); dongNgan(); bao("Đã lưu. Khách thấy thứ tự mới."); };

/* ---------- Trang Combo ---------- */
const nhanCb = (c, day) => {
  const t = ttCb(c), th = t === "ban" || t === "khuat" ? thieuMuc(c) : [];
  return (t === "khuat" ? nhan(`${day ? "Khách không thấy: " : ""}${ke(viSaoKhuat(c).map((m) => sach(m.ten)))} đang ngừng`, "cam", I.anMat) : t === "an" ? nhan("Đã ẩn", "toi") : t === "nhap" ? nhan("Chưa bán", "cam") : "") + (th.length ? nhan(`Chưa đặt mức: ${ke(th.map((x) => sach(x.ten)))}`, "cam", I.bao) : "");
};
const viXem = (x) => `${sach(x.ten)} đã ${x.moi > x.cu ? "tăng" : "giảm"} ${dong(x.cu)} → ${dong(x.moi)}`;
const canXemHet = () => S.cb.filter((c) => canXem(c).length);
const khoiXem = () => (S.xem.length ? `<section class="viec"><h2>${new Set(S.xem.map((x) => x.cb)).size} combo cần xem lại giá</h2><ul class="ds bo">${canXemHet().slice(0, V.xemHet ? 99 : 3).map((c) => `<li><span class="dong tinh">${anhMon(c, "vua")}<span class="giua"><b>${sach(c.ten)}, ${dong(c.gia)}</b><small>${canXem(c).map((x) => (x.loai === "hien" ? "Vừa hiện lại, giá có thể đã cũ" : viXem(x))).join(". ")}</small></span></span><span class="hai-nut">${nut(`giuGia|${c.id}`, "Giữ giá cũ", "nho", { nhan: `Giữ giá cũ ${c.ten}` })}${nut(`sangCb|${c.id}|${canXem(c).every((x) => x.loai === "pt") ? "muc" : "chinh"}`, dangBan() ? "Sửa sau 11 giờ" : canXem(c).every((x) => x.loai === "pt") ? "Sửa mức" : "Sửa giá", "nho", { khoa: dangBan(), nhan: `Sửa ${c.ten}` })}</span></li>`).join("")}</ul>${canXemHet().length > 3 ? nut("xemHet", V.xemHet ? "Thu gọn" : `Xem thêm ${canXemHet().length - 3} combo`) : ""}</section>` : "");
HD.xemHet = () => { V.xemHet = !V.xemHet; };
HD.giuGia = (id) => { const bo = S.xem.filter((x) => x.cb === +id); S.xem = S.xem.filter((x) => x.cb !== +id); bao(`${timCb(id).ten} giữ giá ${dong(timCb(id).gia)}.`, () => { S.xem.push(...bo); bao(`${timCb(id).ten} lại nằm trong việc cần xem.`); }); };
function trangCB() {
  const l = V.loc.cb, d = V.dang.cb, q = khongDau(V.tim.cb), dem = (k) => S.cb.filter((c) => ttCb(c) === k).length, ds = S.cb.filter((c) => ttCb(c) === l && khongDau(c.ten).includes(q));
  const the = (c) => {
    const b = mucCb(c), g = macDinh(b);
    if (d === "the") return `<li><button type="button" class="the-mon combo${ttCb(c) === "ban" ? "" : " mo-di"}" data-a="moCb|${c.id}">${anhMon(c)}<b>${sach(c.ten)}</b><small>${sach(trongCb(c))}</small>${nhanCb(c)}${baGia(b)}</button></li>`;
    if (d === "ds") return `<li><button type="button" class="dong" data-a="moCb|${c.id}">${anhMon(c, "vua")}<span class="giua"><b>${sach(c.ten)}</b><small>${sach(trongCb(c))}</small>${nhanCb(c)}</span><span class="cuoi"><b>${dong(g)}</b>${b.mot === undefined ? `<small>chay ${oSo(b.chay)}</small>` : ""}</span>${I.mui}</button></li>`;
    return `<li><button type="button" class="dong gon" data-a="moCb|${c.id}"><span class="giua"><b>${sach(c.ten)}</b>${nhanCb(c)}</span><span class="cuoi"><b>${dong(g)}</b></span>${I.mui}</button></li>`;
  };
  return `${bia("bia-cb", "Combo", `${dem("ban")} combo khách đang thấy`, nut("themCb", "Lập combo", "cam", { i: I.them }))}
${dangBan() ? `<div class="viec">${hop("<b>Đang giờ bán.</b> Món, giá và phụ thu của combo sửa được sau 11 giờ.", "", I.khoa)}</div>` : ""}${dem("khuat") && l !== "khuat" ? `<div class="viec">${hop(`<b>Khách không thấy ${dem("khuat")} combo</b> vì có món đang ngừng.`, "cam", I.anMat, nut("loc|cb|khuat", "Xem", "nho"))}</div>` : ""}${khoiXem()}
<div class="cong-cu"><div class="loc" role="group" aria-label="Lọc combo">${LOC_CB.filter(([k]) => k !== "nhap" || dem("nhap") || l === "nhap").map(([k, t]) => nut(`loc|cb|${k}`, `${t} <span>${dem(k)}</span>`, "nho", { bam: l === k })).join("")}</div>${oTim("cb", "tên combo")}${chonDang("cb", "combo")}</div>
<div data-song="cb">${ds.length ? `<ul class="${d === "the" ? "luoi rong" : "ds"}">${ds.map(the).join("")}</ul>` : q ? khongRa("cb", "combo", S.cb.filter((c) => khongDau(c.ten).includes(q)).map((c) => [c, ttCb(c)]), LOC_CB) : `<p class="trong">${{ ban: "Không có combo nào đang bán.", khuat: "Khách thấy đủ mọi combo đang bán.", an: "Chưa ẩn combo nào.", nhap: "Không có combo nào chờ bán." }[l]}</p>`}</div>`;
}
HD.moCb = (id, k) => { mo(nganCb, { cbId: +id }); if (k && !dangBan()) HD.moMuc(k); };
HD.sangCb = (id, k) => { doiTrang("combo"); HD.moCb(id, k); };
const muaRoi = (mon) => bangMuc((ids) => mon.reduce((a, x) => a + x.sl * giaMon(timMon(x.id), phanNhan(timMon(x.id)) ? ids : []), 0), mon.some((x) => phanNhan(timMon(x.id))));
const giaChay = (m) => { const b = mucMon(m); return b.mot !== undefined ? giaMau(m) : `chay ${dong(b.chay ?? b.thit)}`; };
const suaMonCb = (n) => { const con = S.mon.filter((m) => m.tt !== "nhap" && !n.mon.some((x) => x.id === m.id)); return `<ul class="sua-tp">${n.mon.map((x, i) => `<li><span><b>${sach(timMon(x.id).ten)}</b><small>${giaChay(timMon(x.id))}</small></span>${buocSo(`slMon|${i}`, x.sl, timMon(x.id).ten)}${n.mon.length > 1 ? nut(`goMon|${i}`, "", "vuong chu", { i: I.dong, nhan: `Bỏ ${timMon(x.id).ten}` }) : ""}</li>`).join("")}</ul>${con.length ? `<div class="o-nhap"><label for="them-mon-cb">Thêm món vào combo</label><select id="them-mon-cb" data-doi="themMonCb"${baoSai(n, "mon")}><option value="">Chọn món</option>${con.map((m) => `<option value="${m.id}">${sach(m.ten)}</option>`).join("")}</select>${loi(n, "mon")}</div>` : ""}`; };
const bangPt = (n, mon) => {
  const cot = mon.filter((x) => phanNhan(timMon(x.id))), hang = lcTinhTien().filter((o) => ![1, 5].includes(o.id) || cot.some((x) => n.muc[x.id]?.[o.id])), khong = lcTinhTien().filter((o) => !hang.includes(o));
  return cot.length ? `<div class="bang-pt" style="--cot:${cot.length}"><div class="dau"><span>Mỗi suất cộng</span>${cot.map((x) => `<b>${sach(timMon(x.id).ten)}<small>${x.sl} suất</small></b>`).join("")}</div>${hang.map((o) => `<div><span>${sach(o.ten)}${o.nhom === "luong" ? "<small>cộng thêm</small>" : ""}</span>${cot.map((x) => { const v = n.muc[x.id]?.[o.id]; return `<input data-so data-n="muc.${x.id}.${o.id}" inputmode="numeric" autocomplete="off" value="${v === undefined || v === "" ? "" : so(docSo(v))}" placeholder="chưa đặt" aria-label="${sach(`${o.ten} cho ${timMon(x.id).ten}`)}">`; }).join("")}</div>`).join("")}</div>${khong.length ? `<p class="nhe">${ke(khong.map((o) => sach(o.ten)))}: cộng 0đ.</p>` : ""}${nut("layMuc", "Lấy mức của món lẻ", "nho", { i: I.giam })}` : `<p class="nhe">Combo này không có món nhận nhân.</p>`;
};
function nganCb(n) {
  const c = timCb(n.cbId), t = ttCb(c), khoa = dangBan(), b = mucCb(c), x = canXem(c), th = thieuMuc(c), coNhan = c.mon.filter((y) => phanNhan(timMon(y.id)));
  return {
    dau: c.ten, bia: anhMon(c), nhan: t === "ban" ? nhan("Khách đang thấy", "tren-anh") : nhanCb(c, true),
    than: `${khoa ? hop("<b>Đang giờ bán.</b> Món, giá và phụ thu sửa được sau 11 giờ.", "", I.khoa) : ""}${t === "nhap" ? hop("<b>Khách chưa thấy combo này.</b> Soát giá rồi bắt đầu bán.", "cam", I.anMat) : ""}
${x.length ? hop(`${x.map((y) => (y.loai === "hien" ? "Combo vừa hiện lại" : viXem(y))).join(". ")}. <b>Giá combo vẫn ${dong(c.gia)}.</b>`, "cam", I.bao, nut(`giuGia|${c.id}`, "Giữ giá cũ", "nho")) : ""}${th.length && t !== "an" ? hop(`<b>${ke(th.map((o) => sach(o.ten)))}</b> đang cộng 0đ trong combo này.`, "cam", I.bao) : ""}
<section class="muc"><div class="muc-dau"><h4>Khách trả</h4></div>${baGia(b, "to du")}</section>
${muc(n, "chinh", "Tên, giá và món", `<p><b>${dong(c.gia)}</b> khi chọn chay</p><p class="nhe">${sach(trongCb(c))}</p>`, () => `${oNhap(n, "ten", "Tên combo")}${suaMonCb(n)}${oNhap(n, "gia", "Giá combo, khi chọn chay", { so: true })}<div data-song="roi">${soRoi(n)}</div>${oLyDo(n, ["Đổi giá theo món", "Đổi suất"])}${chanForm("luuChinh", "Lưu tên, giá và món")}`, { khoa })}
${muc(n, "muc", "Phụ thu trong combo", coNhan.length ? `<ul class="phan">${coNhan.map((y) => `<li><b>${sach(timMon(y.id).ten)}</b><small>${lcTinhTien().filter((o) => y.muc[o.id] || y.muc[o.id] === undefined).map((o) => `${sach(o.ten)} ${y.muc[o.id] === undefined ? "chưa đặt" : `+${so(y.muc[o.id])}`}`).join(", ") || "không cộng gì"}</small></li>`).join("")}</ul>` : `<p class="nhe">Không có món nhận nhân.</p>`, () => `${bangPt(n, c.mon)}${oLyDo(n, ["Đổi mức nhân"])}${chanForm("luuMuc", "Lưu phụ thu")}`, { khoa: khoa || !coNhan.length })}
${muc(n, "anh", "Ảnh", `<p class="nhe">${c.anh ? "Khách đang thấy ảnh ở trên." : "Chưa có ảnh."}</p>`, () => formAnh(n))}`,
    chan: n.mo ? "" : c.an ? nut(`hoiHien|${c.id}`, "Hiện lại", "cam") : t === "nhap" ? nut(`batDauCb|${c.id}`, "Bắt đầu bán", "cam") : nut(`hoiAn|${c.id}`, "Ẩn combo", "do"),
  };
}
const soRoi = (n) => { const r = muaRoi(n.mon), g = docSo(n.gia), l = r.mot ?? r.chay; return `<p class="nhe">Mua rời từng món: <b>${dong(l ?? 0)}</b>${r.mot === undefined ? " khi chọn chay" : ""}.${g ? (g < l ? ` Combo rẻ hơn ${dong(l - g)}.` : g > l ? ` Combo đắt hơn ${dong(g - l)}.` : " Bằng giá combo.") : ""}</p>`; };
HD.slMon = (i, d) => { N().mon[i].sl += +d; };
HD.goMon = (i) => { N().mon.splice(i, 1); };
HD.themMonCb = (v) => { if (v) { const n = N(); n.mon.push({ id: +v, sl: 1 }); if (n.loi) delete n.loi.mon; } };
HD.layMuc = () => { const n = N(), c = n.cbId ? timCb(n.cbId).mon : n.mon; n.muc = Object.fromEntries(c.map((x) => [x.id, phanNhan(timMon(x.id)) ? Object.fromEntries(lcTinhTien().map((o) => [o.id, o.pt * phanNhan(timMon(x.id))])) : {}])); bao("Đã điền theo mức món lẻ. Soát rồi bấm lưu."); };
const donMuc = (m) => Object.fromEntries(Object.entries(m || {}).map(([k, v]) => [k, docSo(v)]).filter(([, v]) => v !== null));
HD.luuChinh = () => {
  const n = N(), c = timCb(n.cbId), g = docSo(n.gia);
  if (thieu(n, [["ten", !n.ten.trim(), "Combo phải có tên."], ["ten", n.ten.trim() && S.cb.some((x) => x !== c && trung(x.ten, n.ten)), "Đã có combo tên này."], ["gia", !g, "Ghi giá combo."], canLyDo(n)])) return;
  const doi = c.gia !== g; c.ten = n.ten.trim(); c.gia = g; c.mon = n.mon.map((x) => ({ ...x, muc: c.mon.find((y) => y.id === x.id)?.muc || {} }));
  if (doi) S.xem = S.xem.filter((x) => x.cb !== c.id || x.loai === "pt"); xongMuc(n, "chinh", "Đã lưu tên, giá và món.");
};
HD.luuMuc = () => { const n = N(), c = timCb(n.cbId); if (thieu(n, [canLyDo(n)])) return; c.mon.forEach((x) => { if (phanNhan(timMon(x.id))) x.muc = donMuc(n.muc[x.id]); }); S.xem = S.xem.filter((x) => x.cb !== c.id || x.loai !== "pt"); xongMuc(n, "muc", "Đã lưu phụ thu của combo."); };
HD.hoiAn = (id) => mo(nganAnCb, { id: +id });
function nganAnCb(n) { const c = timCb(n.id); return { dau: `Ẩn ${c.ten}`, than: `<p>Khách không thấy combo này nữa. Từng món vẫn bán lẻ. Hiện lại được lúc nào cũng được.</p>${oLyDo(n, ["Không bán nữa", "Nghỉ một thời gian"])}`, chan: nut("thoi", "Thôi") + nut("anCb", "Ẩn combo", "do day") }; }
HD.anCb = () => { const n = N(), c = timCb(n.id); if (thieu(n, [canLyDo(n)])) return; c.an = true; S.xem = S.xem.filter((x) => x.cb !== c.id); dongNgan(); bao(`Đã ẩn ${c.ten}.`); };
HD.hoiHien = (id) => mo(nganHienCb, { id: +id });
function nganHienCb(n) { const c = timCb(n.id), k = viSaoKhuat(c); return { dau: `Hiện lại ${c.ten}`, than: `<p>Đúng combo cũ, với giá đang ghi:</p>${baGia(mucCb(c), "to du")}${k.length ? hop(`Khách vẫn chưa thấy, vì ${ke(k.map((m) => sach(m.ten)))} đang ngừng bán.`, "cam", I.anMat) : ""}${oLyDo(n, ["Bán lại combo", "Ẩn nhầm"])}`, chan: nut("thoi", "Thôi") + nut("hienCb", "Hiện lại", "cam") }; }
HD.hienCb = () => { const n = N(), c = timCb(n.id); if (thieu(n, [canLyDo(n)])) return; c.an = false; S.xem.push({ cb: c.id, loai: "hien" }); V.loc.cb = ttCb(c); dongNgan(); bao(`${c.ten} đã hiện lại. Xem lại giá giúp quán.`); };
HD.batDauCb = (id) => { const c = timCb(id); c.tt = "ban"; V.loc.cb = ttCb(c); dongNgan(); bao(ttCb(c) === "ban" ? `Khách đã thấy ${c.ten} trên menu.` : `${c.ten} chưa hiện vì có món đang ngừng.`); };
HD.themCb = () => mo(nganThemCb, { cb: true, b: 1, ten: "", mon: [], muc: {}, gia: "" });
function nganThemCb(n) {
  const tam = { gia: docSo(n.gia) || 0, mon: n.mon.map((x) => ({ ...x, muc: donMuc(n.muc[x.id]) })) };
  const b = [() => `${oNhap(n, "ten", "Tên combo", { goiY: "Ví dụ: Suất hai trứng" })}${suaMonCb(n)}`, () => `<p>${n.mon.map((x) => `${x.sl} ${sach(timMon(x.id).ten.toLowerCase())}`).join(", ")}</p>${oNhap(n, "gia", "Giá combo, khi chọn chay", { so: true })}<div data-song="roi">${soRoi(n)}</div>`, () => `<p class="nhe">Đã điền sẵn theo mức của món lẻ.</p>${bangPt(n, n.mon)}<h4>Khách sẽ trả</h4><div data-song="tam">${baGia(bangMuc((ids) => giaCb(tam, ids), n.mon.some((x) => phanNhan(timMon(x.id)))), "to du")}</div>`][n.b - 1];
  return { dau: "Lập combo", than: `${thanhBuoc(n.b, ["Món", "Giá", "Phụ thu"])}${b()}`, chan: `${n.b > 1 ? nut("buoc|-1", "Quay lại") : nut("thoi", "Thôi")}${n.b < 3 ? nut(n.b === 2 ? "buocMuc" : "buoc|1", "Tiếp", "cam") : nut("luuCb", "Lưu, chưa bán", "cam")}` };
}
HD.buocMuc = () => { const n = N(); if (!n.daMuc) { HD.layMuc(); V.bao = null; } HD.buoc(1); n.daMuc = n.b === 3; };
HD.luuCb = () => { const n = N(), id = maMoi(); S.cb.push({ id, ten: n.ten.trim(), gia: docSo(n.gia), an: false, tt: "nhap", anh: null, mon: n.mon.map((x) => ({ ...x, muc: donMuc(n.muc[x.id]) })) }); V.loc.cb = "nhap"; V.ngan.pop(); mo(nganCb, { cbId: id }); bao("Đã lưu. Khách chưa thấy combo này."); };

/* ---------- Trang Topping ---------- */
const NHOM_LC = [["nhan", "Nhân", () => `${S.mon.filter((m) => m.tt === "ban" && phanNhan(m)).length} món lẻ dùng`], ["luong", "Lượng nhân", () => { const k = lcCua("nhan").filter((x) => !x.luong); return k.length ? `Hiện khi chọn nhân khác ${ke(k.map((x) => sach(x.ten)))}` : "Hiện khi chọn nhân"; }], ["rau", "Rau", () => "Không tính tiền"]];
const cong = (o) => (o.nhom === "rau" ? "" : o.pt ? `+${dong(o.pt)}` : "0đ");
const cbThieu = (o) => S.cb.filter((c) => !c.an && thieuMuc(c).includes(o));
function trangTP() {
  const d = V.dang.tp, an = S.lc.filter((x) => x.an), chua = lcTinhTien().filter((o) => cbThieu(o).length);
  const the = (o) => {
    const phu = [o.md ? nhan("Chọn sẵn", "") : "", cbThieu(o).length ? nhan(`0đ trong ${cbThieu(o).length} combo`, "cam", I.bao) : ""].join("");
    if (d === "the") return `<li><button type="button" class="o-lc" data-a="moLc|${o.id}"><b>${sach(o.ten)}</b>${cong(o) ? `<span class="gia">${cong(o)}</span>` : ""}${phu}</button></li>`;
    return `<li><button type="button" class="dong${d === "gon" ? " gon" : ""}" data-a="moLc|${o.id}"><span class="giua"><b>${sach(o.ten)}</b>${d === "ds" && o.nhom === "nhan" ? `<small>${o.luong ? "Chọn được lượng nhân" : "Không chọn lượng nhân"}</small>` : ""}</span>${phu}<span class="cuoi"><b>${cong(o)}</b></span>${I.mui}</button></li>`;
  };
  return `${bia("bia-tp", "Topping", "Cộng cho mỗi phần nhận nhân. Combo có mức riêng.", "")}
${chua.length ? `<div class="viec">${chua.map((o) => hop(`<b>${sach(o.ten)} đang cộng 0đ trong ${cbThieu(o).length} combo.</b> Đặt mức ở trang Combo.`, "cam", I.bao, nut("sangTrang|combo", "Mở Combo", "nho"))).join("")}</div>` : ""}
<div class="cong-cu">${chonDang("tp", "lựa chọn")}</div>
<div class="ba-nhom">${NHOM_LC.map(([k, ten, phu]) => `<section class="nhom"><div class="nhom-dau"><h2>${ten}</h2><small>${phu()}</small>${nut(`themLc|${k}`, "Thêm", "nho", { i: I.them, nhan: `Thêm lựa chọn vào nhóm ${ten}` })}</div><ul class="${d === "the" ? "luoi-lc" : "ds"}">${lcCua(k).map(the).join("")}</ul></section>`).join("")}</div>
${an.length ? `<section class="nhom"><div class="nhom-dau"><h2>Đã ẩn</h2><small>${an.length} lựa chọn</small></div><ul class="ds">${an.map((o) => `<li><button type="button" class="dong" data-a="moLc|${o.id}"><span class="giua"><b>${sach(o.ten)}</b><small>Nhóm ${NHOM_LC.find((x) => x[0] === o.nhom)[1]}</small></span>${I.mui}</button></li>`).join("")}</ul></section>` : ""}`;
}
HD.moLc = (id) => mo(nganLc, { id: +id, gia: timLc(id).pt });
const cbCuaLc = () => S.cb.filter((c) => !c.an && c.mon.some((x) => phanNhan(timMon(x.id))));
function nganLc(n) {
  const o = timLc(n.id), tien = o.nhom !== "rau", mon = S.mon.filter((m) => m.tt === "ban" && phanNhan(m)), cb = cbCuaLc();
  const mucTrong = (c) => [...new Set(c.mon.filter((x) => phanNhan(timMon(x.id))).map((x) => (x.muc[o.id] === undefined ? "chưa đặt, đang cộng 0đ" : `đang để ${dong(x.muc[o.id])}`)))].join(", ");
  if (o.an) return { dau: o.ten, phu: "Đã ẩn, khách không chọn được", than: `<p>Hiện lại với mức ${cong(o) || "không tính tiền"}. Đơn cũ không đổi.</p>${oLyDo(n, ["Có hàng lại"])}`, chan: nut("thoi", "Thôi") + nut("batLc", "Bật lại", "cam") };
  return {
    dau: o.ten, phu: `Nhóm ${NHOM_LC.find((x) => x[0] === o.nhom)[1]}`,
    than: n.an ? `<p>Khách không chọn được ${sach(o.ten)} nữa. Đơn cũ giữ nguyên.</p>${oLyDo(n, ["Hết hàng hôm nay", "Không bán nữa"])}`
      : `${tien ? `${oNhap(n, "gia", "Cộng cho mỗi phần nhận nhân", { so: true })}<p class="nhe" data-song="chenh">${chenh(o.pt, docSo(n.gia))}</p><h4>Đổi ngay</h4><div class="cac-nhan">${mon.map((m) => nhan(sach(m.ten))).join("")}</div><h4>Không đổi theo</h4>${dsNho(cb.map((c) => dongCb(c, mucTrong(c))))}<p class="nhe">Sửa ở trang Combo, ngoài giờ bán.</p>${oLyDo(n, ["Nguyên liệu tăng giá"])}` : `<p>Rau không tính tiền, nên không có mức để đặt.</p>`}
<section class="muc"><div class="muc-dau"><h4>${o.md ? "Không ẩn được" : "Hết hàng, hay không bán nữa?"}</h4>${o.md ? "" : nut("xinAn", "Ẩn", "nho do", { nhan: `Ẩn ${o.ten}` })}</div>${o.md ? `<p class="nhe">${sach(o.ten)} đang được chọn sẵn cho khách.</p>` : ""}</section>`,
    chan: n.an ? nut("thoiAn", "Thôi") + nut("anLc", "Ẩn lựa chọn", "do day") : tien ? nut("thoi", "Thôi") + nut("luuLc", "Lưu mức", "cam") : "",
  };
}
const chenh = (cu, moi) => (moi === null ? "Chưa ghi mức mới." : moi === cu ? `Đang là ${dong(cu)}.` : `Đang là ${dong(cu)}, ${moi > cu ? "tăng" : "giảm"} ${dong(Math.abs(moi - cu))}.`);
const nhayXa = (cu, moi) => cu > 0 && moi !== null && (moi >= cu * 2 || moi * 2 <= cu);
const hoiLai = (n, cu, moi) => { if (!nhayXa(cu, moi) || n.xn === moi) return false; n.xn = moi; n.loi = { gia: moi > cu ? `Gấp ${so(Math.round(moi / cu * 10) / 10)} lần mức cũ. Đúng thì bấm Lưu lần nữa.` : "Chưa tới một nửa mức cũ. Đúng thì bấm Lưu lần nữa." }; V.toiLoi = true; return true; };
const ghiXem = (cb, loai, ten, cu, moi) => cb.forEach((c) => { const x = S.xem.find((y) => y.cb === c.id && y.ten === ten && y.loai === loai); if (x) { x.moi = moi; if (x.cu === moi) S.xem.splice(S.xem.indexOf(x), 1); } else S.xem.push({ cb: c.id, loai, ten, cu, moi }); });
HD.xinAn = () => { const n = N(); Object.assign(n, { an: true, gia: timLc(n.id).pt, lydo: "", loi: null }); moc(n); };
HD.thoiAn = () => { Object.assign(N(), { an: false, lydo: "", loi: null }); };
HD.anLc = () => { const n = N(), o = timLc(n.id); if (thieu(n, [canLyDo(n)])) return; o.an = true; dongNgan(); bao(`Đã ẩn ${o.ten}. Khách không chọn được nữa.`); };
HD.batLc = () => { const n = N(), o = timLc(n.id); if (thieu(n, [canLyDo(n)])) return; o.an = false; dongNgan(); bao(`Đã bật lại ${o.ten}.`); };
HD.luuLc = () => {
  const n = N(), o = timLc(n.id), g = docSo(n.gia), cu = o.pt;
  if (thieu(n, [["gia", g === null, "Ghi mức cộng, không cộng thì ghi 0."], ["gia", g === cu, "Mức này đang dùng rồi."], canLyDo(n)]) || hoiLai(n, cu, g)) return;
  o.pt = g; const cb = cbCuaLc().filter((c) => c.mon.some((x) => phanNhan(timMon(x.id)) && x.muc[o.id] !== undefined)); ghiXem(cb, "pt", `Phụ thu ${o.ten}`, cu, g); S.ls.unshift({ k: `lc${o.id}`, cu, moi: g, lyDo: n.lydo, luc: luc() });
  dongNgan(); bao(`Món lẻ đã đổi. ${cb.length} combo giữ mức cũ.`);
};
HD.themLc = (k) => mo(nganThemLc, { k, luong: true, gia: k === "rau" ? 0 : "" });
function nganThemLc(n) {
  const ten = NHOM_LC.find((x) => x[0] === n.k)[1];
  return { dau: `Thêm vào nhóm ${ten}`, than: `${oNhap(n, "ten", "Tên lựa chọn", { goiY: { nhan: "Ví dụ: Tôm", luong: "Ví dụ: Rất nhiều nhân", rau: "Ví dụ: Chỉ hành" }[n.k] })}${n.k === "rau" ? `<p class="nhe">Rau không tính tiền.</p>` : oNhap(n, "gia", "Cộng cho mỗi phần nhận nhân", { so: true })}
${n.k === "nhan" ? `<fieldset><legend>Chọn nhân này thì có được chọn lượng nhân không?</legend><div class="chon hai" role="group" aria-label="Cho chọn lượng nhân">${[[true, "Có"], [false, "Không"]].map(([v, t]) => `<button type="button" data-a="coLuong|${v}" aria-pressed="${n.luong === v}">${t}</button>`).join("")}</div></fieldset>` : ""}`, chan: nut("thoi", "Thôi") + nut("luuThemLc", "Thêm", "cam") };
}
HD.coLuong = (v) => { N().luong = v === "true"; };
HD.luuThemLc = () => {
  const n = N(), g = docSo(n.gia);
  if (thieu(n, [["ten", !n.ten?.trim(), "Lựa chọn phải có tên."], ["ten", n.ten?.trim() && S.lc.some((x) => x.nhom === n.k && trung(x.ten, n.ten)), "Nhóm này đã có tên ấy."], ["gia", g === null, "Ghi mức cộng, không cộng thì ghi 0."]])) return;
  S.lc.push({ id: maMoi(), nhom: n.k, ten: n.ten.trim(), pt: n.k === "rau" ? 0 : g, md: false, luong: n.k === "nhan" && n.luong, an: false }); dongNgan(); bao(n.k === "rau" ? "Đã thêm." : `Đã thêm. Các combo đang cộng 0đ cho ${n.ten.trim()}.`);
};

/* ---------- Trang Menu & giá ---------- */
function trangGia() {
  const d = V.dang.gia, mon = nhomMon().flatMap((g) => g.mon).filter((m) => m.tt === "ban"), cb = S.cb.filter((c) => ttCb(c) === "ban");
  const doc = (ten, b) => `${ten}: ${b.mot !== undefined ? (b.mot ? dong(b.mot) : "không tính tiền") : `chay ${oSo(b.chay)}, thịt ${so(b.thit)}, nhiều nhân ${oSo(b.nhieu)}`}`;
  const hang = (x, b, a, viec) => {
    const nh = `aria-label="${sach(`${doc(x.ten, b)}. ${viec}`)}"`;
    if (d === "the") return `<li><button type="button" class="the-mon combo" data-a="${a}" ${nh}>${anhMon(x)}<b>${sach(x.ten)}</b>${baGia(b, "du")}</button></li>`;
    if (d === "gon") return `<li><button type="button" class="dong gon" data-a="${a}" ${nh}><span class="giua"><b>${sach(x.ten)}</b></span><span class="cuoi"><b>${macDinh(b) ? dong(macDinh(b)) : "0đ"}</b></span>${I.mui}</button></li>`;
    return `<li><button type="button" class="hang-gia" data-a="${a}" ${nh}><b>${sach(x.ten)}</b>${b.mot !== undefined ? `<span class="mot">${b.mot ? `${so(b.mot)}<small>một giá</small>` : "<small>không tính tiền</small>"}</span>` : `<span>${oSo(b.chay)}</span><span class="chinh">${so(b.thit)}</span><span>${oSo(b.nhieu)}</span>`}${b.them.map((t) => `<em>${sach(t.ten)}</em><span></span><span class="chinh">${so(t.thit)}</span><span>${t.nhieu === undefined ? "" : so(t.nhieu)}</span>`).join("")}</button></li>`;
  };
  const bang = (ten, phu, ds) => `<section class="bang-gia ${d}"><div class="nhom-dau"><h2>${ten}</h2><small>${phu}</small></div>${d === "ds" ? `<div class="cot" aria-hidden="true"><span></span><span>Chay</span><span class="chinh">Thịt</span><span>Nhiều</span></div>` : ""}<ul class="${{ the: "luoi rong", ds: "cac-hang", gon: "ds" }[d]}">${ds}</ul></section>`;
  return `${bia("bia-gia", "Menu &amp; giá", "Đúng những gì khách phải trả", "")}${khoiXem()}
<div class="cong-cu">${chonDang("gia", "bảng giá")}</div>
<div class="hai-bang">${bang("Món lẻ", "bấm vào món để đổi giá gốc", mon.map((m) => hang(m, mucMon(m), `moGia|${m.tp[0].id}|${m.id}`, "Đổi giá gốc")).join(""))}${bang("Combo", "giá đặt riêng", cb.map((c) => hang(c, mucCb(c), `sangCb|${c.id}`, "Mở combo")).join("") || `<li class="trong">Khách không thấy combo nào.</li>`)}</div>
<section class="nhom phu-thu"><div class="nhom-dau"><h2>Phụ thu món lẻ</h2><small>mỗi phần nhận nhân</small>${nut("sangTrang|topping", "Sửa ở Topping", "nho")}</div><ul class="ds">${lcTinhTien().filter((o) => o.pt).map((o) => `<li><span class="dong gon tinh"><span class="giua"><b>${sach(o.ten)}</b></span><span class="cuoi"><b>+${dong(o.pt)}</b></span></span></li>`).join("")}</ul></section>`;
}
HD.sangGia = (tp) => { const m = N()?.id; doiTrang("menu-gia"); HD.moGia(tp, m); };
HD.moGia = (tp, m) => mo(nganGia, { tp: +tp, m: +m, gia: timTp(tp).gia });
function nganGia(n) {
  const t = timTp(n.tp), cua = timMon(n.m), mon = S.mon.filter((m) => m.tt !== "ngung" && m.tp.some((x) => x.id === t.id)), cb = S.cb.filter((c) => !c.an && c.mon.some((x) => mon.some((m) => m.id === x.id))), ls = S.ls.filter((x) => x.k === `tp${t.id}`);
  return {
    dau: `Đổi giá gốc ${t.ten}`,
    than: `${cua?.tp.length > 1 ? `<div class="chon" role="group" aria-label="Thứ cần đổi giá">${cua.tp.map((x) => `<button type="button" data-a="chonTp|${x.id}" aria-pressed="${x.id === t.id}">${sach(timTp(x.id).ten)}</button>`).join("")}</div>` : ""}${oNhap(n, "gia", "Giá gốc, chưa có nhân", { so: true })}<div data-song="gia">${soGia(n, t, mon)}</div>
<h4>Không đổi theo</h4>${cb.length ? `${dsNho(cb.map((c) => dongCb(c, `vẫn ${dong(c.gia)}`)))}<p class="nhe">Giá combo đặt riêng. Lưu xong, máy nhắc bạn xem lại ${cb.length} combo này.</p>` : `<p class="nhe">Không combo nào dùng món này.</p>`}
${oLyDo(n, ["Nguyên liệu tăng giá", "Đổi giá đầu năm"])}${dangBan() ? `<p class="nhe">Đang giờ bán: lượt gọi sau khi lưu mới tính giá mới.</p>` : ""}
<section class="muc"><div class="muc-dau"><h4>Các lần đổi trước</h4></div>${ls.length ? `<ul class="phan">${ls.map((x) => `<li><b>${dong(x.cu)} → ${dong(x.moi)}</b><small>Hôm nay ${x.luc}, ${sach(x.lyDo)}</small></li>`).join("")}</ul>` : `<p class="nhe">Chưa đổi lần nào.</p>`}</section>`,
    chan: nut("thoi", "Thôi") + nut("luuGia", "Lưu giá mới", "cam"),
  };
}
const soGia = (n, t, mon) => { const g = docSo(n.gia), cu = t.gia; let dl = ""; if (g !== null) { t.gia = g; dl = mon.map((m) => `<li><b>${sach(m.ten)}</b>${baGia(mucMon(m), "du")}</li>`).join(""); t.gia = cu; } return `<p class="nhe">${chenh(cu, g)}</p><h4>${g === null || g === cu ? "Đang dùng cho" : "Đổi ngay thành"}</h4><ul class="xem-gia">${dl || mon.map((m) => `<li><b>${sach(m.ten)}</b></li>`).join("")}</ul>`; };
HD.chonTp = (id) => { const n = N(); Object.assign(n, { tp: +id, gia: timTp(id).gia, loi: null, xn: null }); moc(n); };
HD.luuGia = () => {
  const n = N(), t = timTp(n.tp), g = docSo(n.gia), cu = t.gia;
  if (thieu(n, [["gia", g === null, "Ghi giá mới."], ["gia", g === cu, "Giá này đang dùng rồi."], canLyDo(n)]) || hoiLai(n, cu, g)) return;
  const mon = S.mon.filter((m) => m.tp.some((x) => x.id === t.id)), cb = S.cb.filter((c) => !c.an && c.mon.some((x) => mon.some((m) => m.id === x.id)));
  t.gia = g; S.ls.unshift({ k: `tp${t.id}`, cu, moi: g, lyDo: n.lydo, luc: luc() }); ghiXem(cb, "tp", t.ten, cu, g); dongNgan(); bao(`Đã đổi giá ${t.ten}.${cb.length ? ` ${cb.length} combo cần xem lại.` : ""}`);
};

/* ---------- Xem như khách ---------- */
function manKhach() {
  const gr = nhomMon().map((g) => ({ ...g, mon: g.mon.filter((m) => m.tt === "ban") })).filter((g) => g.mon.length), cb = S.cb.filter((c) => ttCb(c) === "ban"), ten = (k) => lcCua(k).map((x) => sach(x.ten)).join(" · ");
  const dongK = (x, b, phu) => `<li>${anhMon(x, "vua")}<span><b>${sach(x.ten)}</b>${phu ? `<small>${phu}</small>` : ""}</span><b>${macDinh(b) ? dong(macDinh(b)) : "0đ"}</b></li>`;
  return `<div class="khach-dau"><div><h2 tabindex="-1">Khách đang thấy</h2><p class="nhe">${gr.reduce((n, g) => n + g.mon.length, 0)} món, ${cb.length} combo</p></div>${nut("dongKhach", "", "vuong chu", { i: I.dong, nhan: "Đóng menu khách" })}</div><div class="khach-than">${gr.map((g) => `<section><h3>${sach(g.ten)}</h3><ul>${g.mon.map((m) => dongK(m, mucMon(m), phanNhan(m) ? ten("nhan") : m.rau ? ten("rau") : "")).join("")}</ul></section>`).join("")}${cb.length ? `<section><h3>Combo</h3><ul>${cb.map((c) => dongK(c, mucCb(c), sach(trongCb(c)))).join("")}</ul></section>` : ""}</div>`;
}
HD.moKhach = () => { V.khach = true; V.nutKhach = V.nut; V.toiKhach = true; };
HD.dongKhach = () => { V.khach = false; V.tra = V.nutKhach; };

/* ---------- Bốn chuyện để thử ---------- */
const CHUYEN = [
  { ten: "Hết giò giữa buổi", gio: "ban", trang: "san-pham", buoc: [["Mở Giò bán rời, bấm Ngừng bán", () => timMon(5).tt === "ngung"], ["Sang Combo, xem combo khách không thấy", () => V.trang === "combo" && V.loc.cb === "khuat"], ["Quay lại Sản phẩm, bán lại Giò", () => timMon(5).tt === "ban"]] },
  { ten: "Trứng tăng giá", gio: "ban", trang: "menu-gia", buoc: [["Chạm Bánh trứng chín, đổi giá gốc thành 9.000", () => timTp(2).gia !== 8000], ["Bấm ⋯ ở góc trên, đổi sang 2 giờ chiều", () => !dangBan()], ["Sửa giá hoặc giữ giá cũ cho hai combo", () => !S.xem.length]] },
  { ten: "Thêm món ngày Tết", gio: "nghi", trang: "san-pham", buoc: [["Thêm danh mục Đặc sản", () => S.dm.length > 1], ["Thêm một món vào đó, chọn trạm bếp", () => S.mon.length > 6], ["Bắt đầu bán, rồi Xem như khách", () => V.khach && S.mon.some((m) => m.id > 100 && m.tt === "ban")]] },
  { ten: "Thêm nhân tôm", gio: "nghi", trang: "topping", buoc: [["Thêm Tôm, cộng 3.000, vào nhóm Nhân", () => S.lc.some((x) => x.id > 100 && x.nhom === "nhan")], ["Mở một combo, lấy mức của món lẻ rồi lưu", () => S.lc.filter((x) => x.id > 100 && x.nhom === "nhan").some((o) => cbThieu(o).length < cbCuaLc().length)], ["Sang Menu & giá, xem dòng Tôm", () => V.trang === "menu-gia"]] },
];
HD.chuyen = (i) => { const c = CHUYEN[i]; S = duLieuDau(); S.gio = c.gio; Object.assign(V, { kb: { i: +i, b: 0 }, ngan: [], khach: false, loc: { sp: "ban", cb: "ban" }, tim: { sp: "", cb: "" } }); doiTrang(c.trang); $(".ban-thu").open = false; };
HD.dongChuyen = () => { V.kb = null; };
HD.gio = (g) => { S.gio = g; bao(g === "ban" ? "Trong bản thử đang là 9 giờ sáng." : "Trong bản thử đang là 2 giờ chiều."); };
HD.lamLai = () => { S = duLieuDau(); Object.assign(V, { dauTrang: true, kb: null, ngan: [], khach: false, loc: { sp: "ban", cb: "ban" }, tim: { sp: "", cb: "" } }); $(".ban-thu").open = false; bao("Đã về số ban đầu."); };
HD.toi = () => { document.documentElement.classList.toggle("dark"); };
function manChuyen() {
  if (!V.kb) return "";
  const c = CHUYEN[V.kb.i]; while (V.kb.b < c.buoc.length && c.buoc[V.kb.b][1]()) V.kb.b++;
  const het = V.kb.b >= c.buoc.length;
  return `<div class="chuyen"><div><b>${c.ten}</b><p>${het ? "Xong cả ba bước." : `<i>${V.kb.b + 1}</i>${sach(c.buoc[V.kb.b][0])}`}</p></div><span>${Math.min(V.kb.b, 3)} trên 3</span>${nut("dongChuyen", "", "vuong chu", { i: I.dong, nhan: "Thôi thử chuyện này" })}</div>`;
}

/* ---------- Chung ---------- */
HD.dang = (k, v) => { V.dang[k] = v; };
HD.loc = (k, v) => { V.loc[k] = v; };
HD.dong1 = () => { const x = V.ngan.pop(); V.tra = x?.nut; };
HD.thoi = () => HD.dong1();
const dongNgan = () => { V.tra = V.ngan[0]?.nut; V.ngan = []; };
HD.dongHet = dongNgan;
HD.dongPhu = () => (V.khach ? HD.dongKhach() : dongNgan());
const doiTrang = (t) => { V.ngan = []; V.khach = false; if (V.trang !== t) { V.trang = t; V.dauTrang = true; } };
HD.sangTrang = doiTrang;

function ve() {
  const tieu = document.activeElement, giu = tieu?.dataset?.a || (tieu?.dataset?.doi && `@${tieu.dataset.doi}`) || (tieu?.dataset?.n && `#${tieu.id}`);
  const man = $("#man"), ng = $("#ngan"), truoc = ve.ngan;
  V.cuon[ve.trang] = man.scrollTop; if (truoc) truoc.y = $(".ngan-than")?.scrollTop || 0;
  man.innerHTML = `<div class="trong-man">${TRANG[V.trang][1]()}</div>`; man.scrollTop = V.dauTrang ? 0 : V.cuon[V.trang] || 0; ve.trang = V.trang;
  $$("#tab a").forEach((a) => { const co = a.hash.slice(1) === V.trang; co ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  document.title = `${TRANG[V.trang][0]} · bản thử`;
  $("#chuyen").innerHTML = manChuyen();
  const t = V.ngan.at(-1);
  if (t) {
    const k = t.ham(t.n), sau = V.ngan.length > 1;
    ng.innerHTML = `<div class="ngan-dau${k.bia ? " co-bia" : ""}">${k.bia || ""}${sau ? nut("dong1", "", "vuong chu", { i: I.lui, nhan: "Quay lại" }) : ""}<div>${k.nhan || ""}<h3 id="ten-ngan" tabindex="-1">${sach(k.dau)}</h3>${k.phu ? `<p class="nhe">${k.phu}</p>` : ""}</div>${nut("dongHet", "", "vuong chu", { i: I.dong, nhan: "Đóng" })}</div><div class="ngan-than">${k.than}</div>${k.chan ? `<div class="ngan-chan">${k.chan}</div>` : ""}`;
    ng.setAttribute("role", k.hoi ? "alertdialog" : "dialog"); $(".ngan-than").scrollTop = t.moi || V.dauNgan ? 0 : t.y || 0; V.dauNgan = false;
  }
  ve.ngan = t;
  const lop = V.khach ? "khach" : t ? "ngan" : "";
  document.body.dataset.mo = lop; man.inert = !!lop; $("#dau").inert = !!lop; $("#chuyen").inert = !!lop; ng.inert = lop !== "ngan"; $("#khach").inert = lop !== "khach";
  if (V.khach) $("#khach").innerHTML = manKhach();
  const tim = (a) => a && (a[0] === "@" ? $$("[data-doi]").find((x) => x.dataset.doi === a.slice(1)) : a[0] === "#" ? document.getElementById(a.slice(1)) : $$("[data-a]").find((x) => x.dataset.a === a && !x.closest("[inert]") && !x.disabled && !x.classList.contains("phu")));
  if (V.toiKhach) $("#khach h2").focus({ preventScroll: true });
  else if (V.toiLoi) { const l = $("[aria-invalid=true]", ng) || $("[data-loi]:not([hidden])", ng); l?.scrollIntoView({ block: "center" }); l?.focus({ preventScroll: true }); }
  else if (t?.moi) $("#ten-ngan").focus({ preventScroll: true });
  else if (V.toiMuc) { const m = $(".muc.mo", ng); m?.scrollIntoView({ block: "start" }); $("input,select,button", m)?.focus({ preventScroll: true }); }
  else if (V.tra !== undefined) (tim(V.tra) || (t ? $("#ten-ngan") : $("h1", man))).focus({ preventScroll: true });
  else if (V.dauTrang && document.activeElement === document.body) $("h1", man).focus({ preventScroll: true });
  else if (giu) (tim(giu) || (t ? $("#ten-ngan") : $("h1", man))).focus({ preventScroll: true });
  if (t) t.moi = false; V.toiKhach = V.toiLoi = V.toiMuc = V.dauTrang = false; V.tra = undefined;
  $$("[data-gio]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.gio === S.gio));
  if (V.bao) { const b = $("#bao"); b.innerHTML = `<span>${sach(V.bao)}</span>${V.hoan ? nut("hoanTac", "Hoàn tác", "nho") : ""}`; b.classList.add("hien"); clearTimeout(ve.hen); ve.hen = setTimeout(() => b.classList.remove("hien"), V.hoan ? 8000 : 3600); V.bao = null; }
  setTimeout(dongBo);
}
/* Nút lùi của máy: ngăn đang mở giữ một mốc trong lịch sử, nên lùi là đóng ngăn, lùi nữa mới về trang trước. */
const trangCua = () => location.hash.slice(1) || "san-pham";
function dongBo() {
  if (V.dangLui) return;
  const co = !!document.body.dataset.mo;
  if (trangCua() !== V.trang) { history[V.lich ? "replaceState" : "pushState"](null, "", `#${V.trang}`); V.lich = false; }
  if (co && !V.lich) { history.pushState(null, ""); V.lich = true; } else if (!co && V.lich) { V.dangLui = true; history.back(); }
}
addEventListener("popstate", () => {
  if (V.dangLui) { V.dangLui = V.lich = false; return dongBo(); }
  if (document.body.dataset.mo && trangCua() === V.trang) { V.lich = false; chay(V.khach ? "dongKhach" : "dong1"); ve(); }
});
/* Đang gõ thì chỉ thay vùng số bên cạnh, không thay ô đang gõ: gõ dấu tiếng Việt bằng Telex không bị đứt. */
function veSong() {
  const t = document.createElement("template"), n = V.ngan.at(-1);
  t.innerHTML = n ? n.ham(n.n).than : TRANG[V.trang][1]();
  $$("[data-song]", n ? $("#ngan") : $("#man")).forEach((x) => { const y = $(`[data-song="${x.dataset.song}"]`, t.content); if (y) x.innerHTML = y.innerHTML; });
}
document.addEventListener("click", (e) => {
  const n = e.target.closest("[data-a]"); if (!n || n.disabled) { const d = $(".ban-thu"); if (d.open && !d.contains(e.target)) d.open = false; return; }
  const [h, ...a] = n.dataset.a.split("|"); V.nut = n.dataset.a; if (!$(".ban-thu").contains(n)) $(".ban-thu").open = false; chay(h, ...a); ve();
});
document.addEventListener("input", (e) => {
  const x = e.target; if (x.dataset.tim) { V.tim[x.dataset.tim] = x.value; veSong(); clearTimeout(veSong.hen); veSong.hen = setTimeout(() => { $("#doc").textContent = `Tìm thấy ${$$("[data-song] > .nhom li, [data-song] > ul > li", $("#man")).length} mục`; }, 700); }
  if (x.dataset.n && x.tagName === "INPUT") { const n = N(); datDuong(n, x.dataset.n, x.value); const l = $(`[data-loi="${x.dataset.n}"]`); if (l) { l.hidden = true; x.removeAttribute("aria-invalid"); if (n.loi) delete n.loi[x.dataset.n]; } veSong(); }
});
document.addEventListener("focusout", (e) => { if (e.target.dataset?.so !== undefined) { const v = docSo(e.target.value); e.target.value = v === null ? "" : so(v); } });
document.addEventListener("change", (e) => {
  const x = e.target;
  if (x.dataset.tep !== undefined && x.files[0]) { const n = N(), f = x.files[0]; if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size > 5 * 1024 * 1024) { n.loi = { anhMoi: "Ảnh phải là JPEG, PNG hay WebP, tối đa 5 MB." }; V.toiLoi = true; } else { n.anhMoi = URL.createObjectURL(f); n.loi = null; } return ve(); }
  if (x.dataset.n && x.tagName === "SELECT") { datDuong(N(), x.dataset.n, x.value); return ve(); }
  if (x.dataset.doi) { const [h, ...a] = x.dataset.doi.split("|"); HD[h]?.(...a, x.type === "checkbox" ? x.checked : x.value); ve(); }
});
document.addEventListener("keydown", (e) => {
  const lop = document.body.dataset.mo, d = $(".ban-thu");
  if (e.key === "Escape") { if (lop === "khach") HD.dongKhach(); else if (lop === "ngan") chay("dong1"); else if (d.open) { d.open = false; $("summary", d).focus(); return; } else return; e.preventDefault(); ve(); }
  /* Enter trong ô nhập là bấm nút lưu; đang gõ dở dấu tiếng Việt thì không, và không bao giờ tự bấm nút ngừng hay ẩn. */
  if (e.key === "Enter" && e.target.matches?.("input:not([type=checkbox]):not([type=file])") && !e.isComposing && e.keyCode !== 229 && !e.repeat) { if (e.target.dataset.tim) return e.target.blur(); e.preventDefault(); ($(".muc.mo .nut.cam") || $(".ngan-chan .nut.cam"))?.click(); }
  if (e.key === "Tab" && lop) { const g = $(`#${lop}`), f = [...$$("button,a[href],input,select", g), ...$$("#bao.hien button")].filter((x) => !x.disabled && x.offsetParent !== null), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0)?.focus(); } }
});
addEventListener("hashchange", () => { const t = trangCua(); if (!V.dangLui && TRANG[t] && t !== V.trang) { V.ngan = []; V.khach = false; V.trang = t; ve(); } });
if (TRANG[location.hash.slice(1)]) V.trang = location.hash.slice(1);
$$("[data-anh]").forEach((x) => { x.src = ANH[x.dataset.anh]; });
ve();
