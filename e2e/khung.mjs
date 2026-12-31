// Khung chung của ba luồng (T-540): mở trang, gọi tên bước, chờ điều người dùng thấy, và báo lỗi đủ bốn thứ —
// luồng · bước · mong đợi · thấy — cùng ảnh chụp mọi trang đang mở. scripts/e2e.sh truyền E2E_URL · E2E_GIA · E2E_OUT.
// Bốn mươi kịch bản đi thử (T-609) dùng chung khung này và thêm hai biến: E2E_XEM=1 mở trình duyệt cho người xem,
// E2E_DEN=<n> dừng sau bước n.
import { mkdir } from "node:fs/promises";

import { chromium } from "playwright";

export const URL_QUAN = process.env.E2E_URL;
export const GIA = JSON.parse(process.env.E2E_GIA ?? "null");
const OUT = process.env.E2E_OUT;
const CHO_MS = 20_000; // trang khách đọc lại mỗi 15 giây, nên phải chờ hơn một nhịp
const XEM = process.env.E2E_XEM === "1";
const DEN = Number(process.env.E2E_DEN ?? 0);
const MA_BO_QUA = 3; // mã thoát: luồng không chạy được lúc này, không phải hỏng

export const tien = (so) => `${new Intl.NumberFormat("vi-VN").format(so)}đ`;
// Một phần bánh cuốn nhân thịt = giá bánh + phụ thu nhân (shop-facts §4.6); số đọc từ database vừa mồi.
export const giaBanhThit = () => GIA.banh_cuon + GIA.thit;

class Hong extends Error {
  constructor(mong, thay) {
    super(`mong đợi ${mong}; thấy ${thay}`);
    this.mong = mong;
    this.thay = thay;
  }
}

class DungLai extends Error {}
class BoQua extends Error {}

const gon = (s) => s.replace(/\s+/g, " ").trim();
const cat = (s, n = 400) => (s.length > n ? `${s.slice(0, n)}…` : s);

let browser;
const trang = []; // { ten, page }
const loiMang = []; // lời từ chối gần nhất của API và lỗi JS trên trang, để gỡ lỗi
let luongDangChay = "";
let buocDangChay = { ten: "chưa vào bước nào", mong: "" };
let soBuoc = 0;

export async function moTrang(ten) {
  browser ??= await chromium.launch(XEM ? { headless: false, slowMo: 350 } : {});
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "vi-VN", timezoneId: "Asia/Ho_Chi_Minh" });
  context.setDefaultTimeout(CHO_MS);
  const page = await context.newPage();
  page.on("pageerror", (e) => loiMang.push(`${ten}: lỗi JS ${e.message}`));
  page.on("response", async (r) => {
    if (r.status() < 400 || !r.url().includes("/api/")) return;
    const than = await r.text().catch(() => "");
    loiMang.push(`${ten}: ${r.request().method()} ${new URL(r.url()).pathname} → ${r.status()} ${cat(gon(than), 160)}`);
  });
  if (XEM) {
    // Xếp các cửa sổ cạnh nhau, không thì cửa sổ sau che cửa sổ trước.
    const cdp = await context.newCDPSession(page);
    const { windowId } = await cdp.send("Browser.getWindowForTarget");
    await cdp.send("Browser.setWindowBounds", { windowId, bounds: { left: trang.length * 410, top: 0 } });
  }
  trang.push({ ten, page });
  return page;
}

export async function di(page, duong) {
  await page.goto(URL_QUAN + duong, { waitUntil: "load" });
}

export async function buoc(ten, mong, lam) {
  buocDangChay = { ten: `${++soBuoc}. ${ten}`, mong };
  const tu = Date.now();
  const ket = await lam();
  console.log(`  PASS ${buocDangChay.ten} — ${mong} (${((Date.now() - tu) / 1000).toFixed(1)}s)`);
  if (soBuoc === DEN) throw new DungLai();
  return ket;
}

/** Việc dọn sẵn trước bước 1: không tính vào số bước, để số in ra khớp số trong bảng kịch bản. */
export async function chuanBi(ten, lam) {
  buocDangChay = { ten: `Chuẩn bị: ${ten}`, mong: "chuẩn bị được" };
  const ket = await lam();
  console.log(`  PASS Chuẩn bị: ${ten}`);
  return ket;
}

/** Luồng không chạy được lúc này (ví dụ đang trong giờ bán): báo SKIP kèm lý do, mã thoát 3. */
export function boQua(lyDo) {
  throw new BoQua(lyDo);
}

async function chuCua(locator) {
  const n = await locator.count();
  if (n === 0) return null;
  return gon(await locator.first().innerText({ timeout: 2_000 }));
}

async function choDoc(doc, dung, mong) {
  const han = Date.now() + CHO_MS;
  let thay = null;
  for (;;) {
    thay = await doc().catch((e) => `lỗi đọc: ${e.message.split("\n")[0]}`);
    if (dung(thay)) return thay;
    if (Date.now() > han) throw new Hong(mong, thay === null ? "không có phần tử ấy trên màn" : `"${cat(String(thay))}"`);
    await new Promise((r) => setTimeout(r, 100));
  }
}

/** Chờ tới khi phần tử mang đúng chữ (chuỗi: chứa; RegExp: khớp). */
export async function thay(locator, khop, ten = "phần tử") {
  const dung = typeof khop === "string" ? (s) => s !== null && s.includes(khop) : (s) => s !== null && khop.test(s);
  return choDoc(() => chuCua(locator), dung, `${ten} ghi ${typeof khop === "string" ? `"${khop}"` : khop}`);
}

/** Phần tử đã hiện mà không mang chữ ấy. Gọi sau một phép `thay` trên cùng phần tử để không đọc lúc còn đang tải. */
export async function khongThay(locator, chu, ten = "phần tử") {
  const s = await chuCua(locator);
  if (s === null || s.includes(chu)) throw new Hong(`${ten} không ghi "${chu}"`, s === null ? "không có phần tử ấy trên màn" : `"${cat(s)}"`);
}

export async function bang(locator, gia, ten) {
  await choDoc(() => locator.inputValue({ timeout: 2_000 }), (s) => s === gia, `${ten} = "${gia}"`);
}

export async function mat(locator, ten) {
  await choDoc(async () => String(await locator.count()), (s) => s === "0", `${ten} không còn trên màn (số phần tử 0)`);
}

export function dung(dk, mong, thayDuoc) {
  if (!dk) throw new Hong(mong, typeof thayDuoc === "string" ? thayDuoc : JSON.stringify(thayDuoc));
}

/** Mở ngăn Xem lại như khách: chạm cả thanh giỏ. Nút bên trong không có kích thước riêng (T-602, T-607) nên không bấm thẳng được. */
export async function chamThanhGio(khach) {
  await khach.locator('[data-component="ThanhGio"]').click();
}

/** Bấm một nút ghi và trả thân JSON của lời gọi nó gây ra. */
export async function bamDeGhi(page, nut, duong) {
  const [r] = await Promise.all([
    page.waitForResponse((x) => x.request().method() === "POST" && duong.test(new URL(x.url()).pathname)),
    nut.click(),
  ]);
  const than = await r.json().catch(() => null);
  dung(r.ok(), `${duong} trả 2xx`, `${r.status()} ${JSON.stringify(than)}`);
  return than;
}

/** Gọi cửa API từ chính trang đang đăng nhập — chỉ dùng cho việc chưa có màn nào làm được. */
export async function goiApi(page, method, duong, body) {
  return page.evaluate(async ([m, d, b]) => {
    const r = await fetch(`/api${d}`, { method: m, headers: b ? { "content-type": "application/json" } : {}, body: b ? JSON.stringify(b) : undefined });
    return { status: r.status, body: await r.json().catch(() => null) };
  }, [method, duong, body]);
}

export async function dangNhap(page, gmail, matKhau, { taiQuay = false, toi }) {
  await di(page, "/nhan-vien/dang-nhap");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Số điện thoại hoặc Gmail").fill(gmail);
  await page.getByLabel("Mật khẩu").fill(matKhau);
  if (taiQuay) await page.getByRole("checkbox", { name: /Đăng nhập tại quầy/ }).check();
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await page.waitForURL((u) => u.pathname === toi);
}

// e2e.sh dừng cả nhóm bằng TERM khi bị ngắt: lỗi phát sinh lúc ấy là do bị dừng, không phải luồng hỏng.
let biNgat = false;
process.once("SIGTERM", () => { biNgat = true; });

export async function chayCacLuong(cacLuong) {
  try {
    for (const { ten, chay } of cacLuong) {
      luongDangChay = ten;
      soBuoc = 0;
      console.log(`luồng ${ten}`);
      await chay();
    }
  } catch (e) {
    if (e instanceof DungLai) await dungLai();
    else if (e instanceof BoQua) {
      console.log(`  SKIP ${e.message}`);
      process.exitCode = MA_BO_QUA;
    } else {
      if (!biNgat) await baoHong(e);
      process.exitCode = 1;
    }
  } finally {
    await browser?.close();
  }
}

async function dungLai() {
  if (!XEM) return console.log(`  DỪNG sau bước ${DEN}`);
  console.log(`  DỪNG sau bước ${DEN} — các cửa sổ vẫn mở để bấm tiếp; đóng hết cửa sổ là xong`);
  const dongHet = Promise.all(trang.map(({ page }) => page.isClosed() || page.waitForEvent("close", { timeout: 0 })));
  await Promise.race([dongHet, new Promise((xong) => browser.once("disconnected", xong))]);
}

async function baoHong(e) {
  const anh = [];
  const dau = `luong${luongDangChay.split(" ")[0]}-buoc${buocDangChay.ten.split(".")[0]}`;
  await mkdir(OUT, { recursive: true });
  for (const [i, { ten, page }] of trang.entries()) {
    const duong = `${OUT}/${dau}-${i + 1}-${ten}.png`;
    await page.screenshot({ path: duong, fullPage: true }).then(() => anh.push(duong), (x) => anh.push(`(không chụp được ${ten}: ${x.message.split("\n")[0]})`));
  }
  let thayDuoc = e.thay;
  if (thayDuoc === undefined) {
    // Lỗi của Playwright (bấm không được, hết giờ chờ): câu đầu, việc đang chờ, và chữ đang có trên trang mới nhất.
    const dong = e.message.split("\n").map(gon).filter(Boolean);
    thayDuoc = cat(dong.slice(0, 3).join(" · "), 500);
  }
  console.log(`\nE2E HỎNG
  luồng   : ${luongDangChay}
  bước    : ${buocDangChay.ten}
  mong đợi: ${e.mong ?? buocDangChay.mong}
  thấy    : ${thayDuoc}
  ảnh     : ${anh.join("\n            ")}`);
  if (loiMang.length) console.log(`  API từ chối và lỗi trang gần nhất:\n    ${loiMang.slice(-5).join("\n    ")}`);
}
