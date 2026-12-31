// Máy sạch của các kịch bản đi thử (T-609). scripts/e2e.sh dựng database, backend và trang web riêng; file này lo phần còn lại:
// trước mỗi kịch bản chép một database mới từ bản gốc rồi bật lại backend trên bản chép ấy, nên bàn nào cũng trống và đơn đầu
// tiên luôn là đơn 1. Không xoá gì: mọi bản chép mất cùng container khi e2e.sh dọn máy.
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, existsSync, openSync, readFileSync, writeFileSync } from "node:fs";

const { E2E_RUN: RUN, BANHCUON_BE_URL: BE_URL, BANHCUON_DATABASE_URL: DSN, BANHCUON_SHOP_TZ: TZ } = process.env;
if (!RUN || !BE_URL || !DSN) {
  console.error("Đừng chạy thẳng file này: gọi chay.sh trong thư mục của kịch bản.");
  process.exit(2);
}
const BAN_GOC = "banhcuon";
const FILE_DB = `${RUN}/db-dang-dung`, FILE_GOC = `${RUN}/ban-goc-xong`, FILE_PID = `${RUN}/be.pid`;
const nghi = (ms) => new Promise((r) => setTimeout(r, ms));

/** Chạy SQL bằng vai chủ database, trả chữ psql in ra. Chỉ trên máy sạch: tên project lấy từ môi trường e2e.sh đặt. */
export function sql(cau, { db = existsSync(FILE_DB) ? readFileSync(FILE_DB, "utf8") : BAN_GOC, bien = {} } = {}) {
  const doi = Object.entries(bien).flatMap(([k, v]) => ["-v", `${k}=${v}`]);
  const r = spawnSync("docker", ["compose", "exec", "-T", "-e", `PGTZ=${TZ}`, "db", "psql", "-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", ...doi, "-U", "shop_owner", "-d", db],
    { input: cau, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`psql hỏng: ${(r.stderr || String(r.error)).trim().split("\n").slice(-3).join(" · ")}`);
  return r.stdout.trim();
}

const conNghe = () => fetch(BE_URL, { signal: AbortSignal.timeout(2_000) }).then(() => true, () => false);

/** Tắt backend, như bấm Ctrl+C ở cửa sổ make dev. */
export async function tatMayChu() {
  const pid = Number(readFileSync(FILE_PID, "utf8"));
  for (const tin of ["SIGTERM", "SIGKILL"]) {
    try { process.kill(-pid, tin); } catch { /* đã tắt từ trước */ }
    for (let i = 0; i < 80; i++) {
      if (!(await conNghe())) return;
      await nghi(100);
    }
  }
  throw new Error(`không tắt được backend (PID ${pid})`);
}

/** Bật backend trên database đang dùng. `gioBan: true` là bật luật giờ bán, như make dev BANHCUON_DEV_BO_GIO_BAN=0. */
export async function batMayChu({ gioBan = false } = {}) {
  const db = readFileSync(FILE_DB, "utf8");
  const nhatKy = openSync(`${RUN}/log/backend.log`, "a");
  const con = spawn(`${RUN}/server`, { detached: true, stdio: ["ignore", nhatKy, nhatKy],
    env: { ...process.env, BANHCUON_DATABASE_URL: DSN.replace(`/${BAN_GOC}?`, `/${db}?`), BANHCUON_ADDR: new URL(BE_URL).host, BANHCUON_DEV_BO_GIO_BAN: gioBan ? "0" : "1" } });
  con.unref();
  appendFileSync(`${RUN}/nhom`, `${con.pid}\n`);
  writeFileSync(FILE_PID, String(con.pid));
  for (let i = 0; i < 100; i++) {
    if (await conNghe()) return;
    await nghi(100);
  }
  throw new Error(`backend không lên lại, đọc ${RUN}/log/backend.log`);
}

/** Giả một đêm: lùi bữa đang mở của một bàn về hôm qua. Trang đang mở phải tải lại mới thấy. */
export const luiMotNgay = (ban) => sql(readFileSync(new URL("lui-mot-ngay.sql", import.meta.url), "utf8"), { bien: { ban } });

/** Đang trong khung bán 6 giờ tới 11 giờ, giờ quán. Backend đọc giờ thật, không giả được. */
export const trongGioBan = () => { const gio = (new Date().getUTCHours() + 7) % 24; return gio >= 6 && gio < 11; };

export async function veMaySach() {
  await tatMayChu();
  if (!existsSync(FILE_GOC)) {
    const mau = spawnSync("perl", ["db/seed/du-lieu-thu.pl"], { encoding: "utf8" });
    if (mau.status !== 0) throw new Error(`du-lieu-thu.pl hỏng: ${mau.stderr}`);
    sql(mau.stdout, { db: BAN_GOC });
    sql("ANALYZE;", { db: BAN_GOC });
    writeFileSync(FILE_GOC, "");
  }
  const moi = `kb_${Date.now()}`;
  sql(`CREATE DATABASE ${moi} TEMPLATE ${BAN_GOC};\nREVOKE ALL ON DATABASE ${moi} FROM PUBLIC;\nGRANT CONNECT ON DATABASE ${moi} TO shop_app;`, { db: "postgres" });
  writeFileSync(FILE_DB, moi);
  await batMayChu();
}
