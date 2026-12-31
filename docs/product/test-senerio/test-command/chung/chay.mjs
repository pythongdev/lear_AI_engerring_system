// Chạy lần lượt các kịch bản được gọi tên trên máy sạch đang bật (../chay.sh và ../bat-may.sh gọi). Mỗi kịch bản một tiến trình
// riêng, nên một cái hỏng không kéo cái sau hỏng theo. Mã thoát: 0 không cái nào hỏng · 1 có kịch bản hỏng.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { veMaySach } from "./may.mjs";

const { E2E_RUN: RUN, E2E_URL: URL_QUAN } = process.env;
const KHOA = `${RUN}/dang-chay`;
const conSong = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
// Hai lượt cùng một máy thì lượt này đưa máy về sạch giữa lúc lượt kia đang bấm.
if (existsSync(KHOA) && conSong(Number(readFileSync(KHOA, "utf8")))) {
  console.error("Máy này đang chạy kịch bản khác. Đợi nó xong, hay tắt bat-may.sh để mỗi lượt có máy riêng.");
  process.exit(1);
}
writeFileSync(KHOA, String(process.pid));

const cacMa = process.argv.slice(2);
if (cacMa[0] === "--chi-ve-sach") {
  await veMaySach();
  console.log(`Máy sạch ở ${URL_QUAN}
  khách ngồi bàn  ${URL_QUAN}/ban/4 (số bàn từ 1 tới 15)
  khách đặt web   ${URL_QUAN}/dat-mon
  quầy            ${URL_QUAN}/nhan-vien/dang-nhap  quay@quan.test  quay1234
  chủ quán        ${URL_QUAN}/nhan-vien/dang-nhap  chu@quan.test  chuquan123`);
} else {
  const ket = [];
  for (const ma of cacMa) {
    const tu = Date.now();
    const r = spawnSync(process.execPath, [fileURLToPath(new URL(`../${ma}/buoc.mjs`, import.meta.url))], { stdio: "inherit" });
    if (r.signal) process.exit(1);
    ket.push({ ma, ra: { 0: "ĐẠT", 3: "BỎ QUA" }[r.status] ?? "HỎNG", giay: Math.round((Date.now() - tu) / 1000) });
    console.log("");
  }
  if (ket.length > 1) for (const { ma, ra, giay } of ket) console.log(`${ra.padEnd(7)} ${ma.padEnd(7)} ${giay} giây`);
  const dem = (x) => ket.filter((k) => k.ra === x).length;
  // Dừng giữa chừng để người bấm tiếp thì chưa có gì để gọi là đạt.
  if (!process.env.E2E_DEN || dem("HỎNG")) console.log(`Tổng: ${dem("ĐẠT")} đạt, ${dem("HỎNG")} hỏng, ${dem("BỎ QUA")} bỏ qua.`);
  process.exitCode = dem("HỎNG") ? 1 : 0;
}
