"use client";
// HNG-01 (ADR-184 điểm 4): sáu khối của Quản lý hôm nay với nhãn và dòng tóm tắt. Khối đang ẩn vẫn phải báo việc của nó, nên nhãn và tóm tắt
// đọc thẳng nguồn, không chờ thân khối dựng. Màn chỉ đếm dòng và đếm cái backend trả; nguồn chưa đọc được thì nói đúng nguồn ấy, không thành 0.

import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { KhoiLon, useNgayTrang } from "./an-hien";
import { cauKenhGiam, DoanhThuNgay } from "./doanh-thu-ngay";
import { useViec } from "./du-lieu-giao-viec";
import { chuaDienCong, nhanLuc, tenThoiTiet, tinSong, useBaoNghiSapToi, useGhiNhanhCuoiBuoi, useNhipNgay, useSoTienCong, useThoiTiet, useTinGioDen, viecHomNay } from "./du-lieu-hom-nay";
import { useLoiLai } from "./du-lieu-loi-lai";
import { useTongKetKy } from "./du-lieu-tong-ket-ky";
import { lyDoChuaCo, usePha, useTongQuan } from "./du-lieu-tong-quan";
import { chiaBoQuen } from "./buoc-ban";
import { useBangVanHanh } from "./du-lieu-van-hanh";
import { useViecDinhKy } from "./du-lieu-viec-dinh-ky";
import { dinhDangSo, dinhDangTien as tien } from "./khoi-doanh-thu-ky";
import { NhanKhoi } from "./khoi-ngay";
import { NhanLoiLai } from "./loi-lai-ngay";
import { cauDeXuatNgay, useDeXuatNgay } from "./hieu-qua-ngay";
import { demThieu, BanBoQuen, LucNay, useBanBoQuen, soDoBan } from "./luc-nay";
import { nhomMua } from "./nguyen-lieu-ngay";
import { GioCoKhach } from "./nhip-ngay";
import { chuPhanTram, phanTramDoi } from "./phan-tram-doi";
import { kyTheoUrl, tenKy } from "./tong-ket-ky";
import { useDiLam, useViecCuoiBuoi } from "./viec-cuoi-buoi";
import { laViecMai, useViecNgayMai } from "./viec-ngay-mai";

type Nguon = { data?: unknown; isError: boolean };
/** *Chưa đọc được X* khi lỗi mà chưa có bản nào, *Đang đọc X…* khi còn chờ. */
export const chuaDoc = (ten: string, ...q: Nguon[]) => q.some((x) => x.data === undefined && x.isError) ? `Chưa đọc được ${ten}` : `Đang đọc ${ten}…`;
/** Câu cờ của một nguồn lỗi; còn đang đọc thì chưa nói gì. Khối đang ẩn mà im lặng thì đọc thành không có việc (HNG-10 A2). */
const coLoi = (ten: string, q: Nguon) => q.data === undefined && q.isError && `Chưa đọc được ${ten}`;
const noi = (...x: (string | false | null | undefined)[]) => x.filter(Boolean).join(" · ");
/** Danh sách dài thì ba tên và số còn lại; tên đủ ở thân khối. */
export const tenGon = (ds: string[], loai = "thứ") => ds.length <= 4 ? ds.join(", ") : `${ds.slice(0, 3).join(", ")} và ${ds.length - 3} ${loai} khác`;

/** Dòng tóm tắt: các con số, rồi mỗi cờ một dòng đậm hơn. */
function Tom({ so, co = [] }: { so?: ReactNode; co?: (string | false | null | undefined)[] }) {
  return <>{so && <p>{so}</p>}{co.filter(Boolean).map((c) => <p key={c as string} data-co className="font-medium text-foreground">{c}</p>)}</>;
}

export function KhoiNguyenLieu({ children }: { children: ReactNode }) {
  const q = useTongKetKy("day");
  const ds = q.data?.supply;
  const nhom = (n: ReturnType<typeof nhomMua>) => (ds ?? []).filter((t) => nhomMua(t) === n);
  const gap = nhom("gap"), them = nhom("them"), du = nhom("du"), chua = nhom("chua"), kiem = (ds ?? []).filter((t) => t.check_reminder);
  const nhan = ds && ds.length > 0 && (gap.length > 0 ? <NhanKhoi kieu="danger">Phải mua {gap.length} thứ</NhanKhoi>
    : chua.length === ds.length ? <NhanKhoi kieu="info">Chưa tính được</NhanKhoi> : <NhanKhoi kieu="ok">Đủ dùng</NhanKhoi>);
  return <KhoiLon ma="nl" cn="NguyenLieu" ten="Nguyên liệu" nhan={nhan} tom={<Tom
    so={!ds ? chuaDoc("nguyên liệu", q) : ds.length === 0 ? "Chưa có nguyên liệu nào đang dùng"
      : gap.length > 0 ? tenGon(gap.map((t) => t.name))
        : noi(them.length > 0 && `Mua thêm ${them.length} thứ`, du.length > 0 && `Đủ dùng ${du.length} thứ`, chua.length > 0 && `${chua.length} thứ chưa tính được`)}
    co={[kiem.length > 0 && `Nên kiểm tra ${tenGon(kiem.map((t) => t.name))}`]} />}>{children}</KhoiLon>;
}

/** Nhãn lấy cờ đầu tiên đúng; cờ nào không lên được nhãn thì ở tóm tắt, không nhắc hai lần (HNG-04 A5). */
export function KhoiNguoiViec({ children }: { children: ReactNode }) {
  const tongQuan = useTongQuan(), d = tongQuan.data, { ngay, laChuQuan } = useNgayTrang(), pha = usePha();
  const viec = useViec(), diLam = useDiLam(ngay), gioDen = useTinGioDen(ngay), troiQ = useThoiTiet(ngay), troi = troiQ.data?.weather_day, soQ = useSoTienCong(ngay, laChuQuan === true), so = soQ.data;
  const ds = viec.data && ngay ? viecHomNay(viec.data.assigned_tasks, ngay) : null;
  const pos = d?.shortages.workers, chua = diLam.chuaTick ?? [];
  const tin = tinSong((gioDen.data?.arrival_notices ?? []).filter((t) => t.work_date === ngay));
  const chuaXN = chua.filter((n) => tin.get(n.person_id)?.confirmed_at === null);
  const lyDo = pos?.status === "unavailable" ? lyDoChuaCo[pos.reason] : null;
  const chuaCong = pha === "cuoi" && so && ngay ? chuaDienCong(so, ngay).length : 0;
  const co = pos?.status === "available" && pos.short ? "thieu" : pha === "truoc" && chuaXN.length > 0 ? "xn" : chua.length > 0 ? "tick"
    : chuaCong > 0 ? "cong" : "pos";
  const nhan = co === "xn" ? <NhanKhoi kieu="danger">{chuaXN.length} chưa xác nhận</NhanKhoi> : co === "tick" ? <NhanKhoi kieu="danger">Chưa tick {chua.length}</NhanKhoi>
    : co === "cong" ? <NhanKhoi kieu="danger">Điền tiền công</NhanKhoi> : pos?.status === "available"
      ? (pos.short ? <NhanKhoi kieu="danger">Thiếu {pos.missing_workers} người</NhanKhoi> : <NhanKhoi kieu="ok">Đủ {pos.worker_count} người</NhanKhoi>)
      : lyDo && <NhanKhoi kieu="info">{lyDo}</NhanKhoi>;
  return <KhoiLon ma="ng" cn="NguoiVaViec" ten="Người và việc" nhan={nhan} tom={<Tom so={<>
    {!diLam.ds ? chuaDoc("ai có mặt", tongQuan, ...diLam.nguon) : `${diLam.ds.length - diLam.chuaTick!.length}/${diLam.ds.length} có mặt`} · {ds === null ? chuaDoc("việc giao", tongQuan, viec).toLowerCase()
      : ds.length === 0 ? "không có việc giao" : `việc giao xong ${ds.filter((v) => v.done).length}/${ds.length}`}
    {troi && troi.codes.length > 0 && ` · hôm nay ${troi.codes.map((m) => tenThoiTiet[m].toLowerCase()).join(", ")}`}</>}
    co={[chuaXN.length > 0 && `${tenGon(chuaXN.map((n) => n.display_name), "người")} chưa xác nhận giờ đến`, chuaCong > 0 && co !== "cong" && `Còn ${chuaCong} người chưa điền tiền công`, co !== "pos" && lyDo,
      coLoi("giờ hẹn đến", gioDen), pha === "cuoi" && coLoi("sổ tiền công", soQ), coLoi("thời tiết hôm nay", troiQ)]} />}>{children}</KhoiLon>;
}

/** Còn bàn đang ăn hay đang trong giờ bán thì bàn đứng đầu, ngoài ra tiền đứng đầu. Nhãn là bàn đợi lâu của luật N7; màn không đặt mốc phút. */
export function KhoiBanHang() {
  const tongQuan = useTongQuan(), d = tongQuan.data, pha = usePha(), { ngay } = useNgayTrang();
  const ky = useTongKetKy("day"), bang = useBangVanHanh(), nhip = useNhipNgay(ngay), deXuat = useDeXuatNgay(!!ngay);
  const k = ky.data, b = bang.data;
  const dangAn = b && soDoBan(b).filter((x) => x.trangThai !== "trong").length;
  const boQuen = useBanBoQuen();
  const thieu = b && demThieu(chiaBoQuen(b).nay);
  const phan = (g: "in_store" | "online") => d ? d.missing_portions.rows.filter((r) => r.group === g).reduce((n, r) => n + r.quantity, 0) : 0;
  // Bàn đọc được thì đếm theo bàn, cùng số với thân khối; bảng bàn lỗi thì lấy phần còn thiếu của tổng quan.
  const taiQuan = thieu ? noi(thieu.banh > 0 && `${thieu.banh} bánh`, thieu.trung > 0 && `${thieu.trung} trứng`, thieu.gio > 0 && `${thieu.gio} giò`, thieu.khac > 0 && `${thieu.khac} thứ khác`).replaceAll(" · ", ", ")
    : bang.isError && phan("in_store") > 0 ? `${phan("in_store")} phần` : "";
  const tienBan = !k ? chuaDoc("tiền bán", ky) : `${tien(k.current.revenue.total_vnd)} · ${dinhDangSo(k.current.order_count)} đơn`;
  const banAn = dangAn === undefined ? chuaDoc("tình hình bàn", bang).toLowerCase() : dangAn > 0 && `${dangAn} bàn đang ăn`;
  const dong = pha === "truoc" && nhip.data?.peak_from && nhip.data.peak_to ? `Thường đông nhất ${nhip.data.peak_from}–${nhip.data.peak_to}` : null;
  const luat = (ma: "N4" | "N5" | "N6" | "N7") => deXuat.data?.proposals.find((x) => x.rule_code === ma);
  const doiLau = luat("N7")?.params.tables.filter((x) => !boQuen.some((q) => q.phien.table_session_id === x.table_session_id)).length ?? 0;
  const cau = (["N4", "N6", "N5"] as const).map((ma) => { const x = luat(ma); if (!x) return null; const c = cauDeXuatNgay(x, deXuat.data!.sale_date); return `${c.chinh}: ${c.phu}`; });
  const banTruoc = pha === "dang" || (b?.sessions.length ?? 0) > 0;
  return <KhoiLon ma="ban" cn="BanHang" ten="Bán hàng" nhan={doiLau > 0 ? <NhanKhoi kieu="danger">{doiLau} bàn đợi lâu</NhanKhoi> : pha && <NhanKhoi kieu="info">{nhanLuc[pha]}</NhanKhoi>} tom={<Tom so={noi(tienBan, banAn, dong)} co={[
    taiQuan && `Khách tại quán chờ ${taiQuan}`,
    phan("online") > 0 && `Đơn giao, đến lấy, đặt trước chờ ${phan("online")} phần`,
    d && d.sales_progress.status === "unavailable" && lyDoChuaCo[d.sales_progress.reason],
    !d && tongQuan.isError && "Chưa đọc được tiến độ của ngày",
    ...cau,
    !deXuat.data && deXuat.isError && "Chưa đọc được bàn nào đợi lâu",
    k && pha === "cuoi" && cauKenhGiam(k, pha),
  ]} />} bao={<BanBoQuen />}>
    {(banTruoc ? ["ban", "thu", "gio"] : ["thu", "gio", "ban"]).map((p) => p === "ban" ? <LucNay key={p} /> : p === "thu" ? <DoanhThuNgay key={p} /> : <GioCoKhach key={p} />)}
  </KhoiLon>;
}

export function KhoiLoiLai({ children }: { children: ReactNode }) {
  const tongQuan = useTongQuan(), q = useLoiLai(useNgayTrang().ngay), x = q.data;
  const thieu = x ? [...new Set(x.lines.flatMap((d) => d.status === "missing" ? d.missing_names : []))] : [];
  return <KhoiLon ma="lai" cn="LoiLaiNgay" ten="Lời lãi" nhan={x && <NhanLoiLai x={x} />} tomKhiAn tom={<Tom
    so={!x ? chuaDoc("lời lãi", tongQuan, q) : x.revenue_vnd === 0 ? `Dự tính chi ${tien(x.expense_total_vnd)} cả ngày`
      : x.profit_vnd < 0 ? `Lỗ ${tien(Math.abs(x.profit_vnd))}` : `Lãi ${tien(x.profit_vnd)}${x.profit_percent === null ? "" : `, bằng ${x.profit_percent}% tiền bán`}`}
    co={[thieu.length > 0 && `Chưa trừ được ${tenGon(thieu, "tên")}`, x && x.supplies.unassigned_purchases.length > 0 && "Có khoản mua chưa ghi là thứ gì"]} />}>{children}</KhoiLon>;
}

/** Báo nghỉ chưa xem, N1 và N3 báo mọi lúc; mua cho mai chỉ từ 11:00, trước đó khối *Nguyên liệu* đã nói (HNG-07 A5). */
export function KhoiCuoiBuoi({ children }: { children: ReactNode }) {
  const tongQuan = useTongQuan(), { ngay, laChuQuan } = useNgayTrang(), pha = usePha(), mai = useViecNgayMai(ngay, laChuQuan), buoc = useViecCuoiBuoi(ngay, laChuQuan).ds;
  const nghi = useBaoNghiSapToi(ngay), ky = useTongKetKy("day"), mua = ky.data?.purchase_total.item_count ?? 0, deXuat = useDeXuatNgay(!!ngay), dx = deXuat.data;
  const chuaXem = nghi.data?.leave_notices.filter((b) => b.cancelled_at === null && b.acknowledged_at === null).length ?? 0;
  const n1 = dx?.proposals.find((x) => x.rule_code === "N1"), n3 = dx?.proposals.find((x) => x.rule_code === "N3"), cau3 = n3 && cauDeXuatNgay(n3, dx!.sale_date);
  const ghiQ = useGhiNhanhCuoiBuoi(ngay), ghi = ghiQ.data?.notes.length ?? 0, dinhKy = useViecDinhKy(laChuQuan), hen = dinhKy.data?.due_count ?? 0;
  // Cùng con số với ô *Cuối buổi* của dải: đủ nguồn mới nói còn mấy việc.
  const con = pha === "cuoi" && buoc && buoc.every((x) => x.xong !== null) ? buoc.filter((x) => !x.xong).length : null;
  // *Đóng ngày* đếm đúng các bước của phần cùng tên; ba việc của ngày mai đã đếm riêng ở `mai`.
  const dong = buoc?.filter((x) => !laViecMai(x.ma));
  const dem = !dong ? (tongQuan.isError ? "Chưa đọc được ngày bán" : "Đang đọc ngày bán…") : dong.some((x) => x.xong === null) ? "Đóng ngày –, chưa đọc đủ" : `Đóng ngày xong ${dong.filter((x) => x.xong).length}/${dong.length} bước`;
  return <KhoiLon ma="cuoi" cn="CuoiBuoiVaNgayMai" ten="Cuối buổi, ngày mai" nhan={con !== null && (con > 0 ? <NhanKhoi kieu="danger">Còn {con} việc</NhanKhoi> : <NhanKhoi kieu="ok">Đã xong</NhanKhoi>)} tom={<Tom so={noi(dem, ngay && mai.gon && `ngày mai ${mai.gon}`, ghi > 0 ? `${ghi} ghi chú chưa xong` : !ghiQ.data && ghiQ.isError && "chưa đọc được ghi nhanh")} co={[
    chuaXem > 0 && `${chuaXem} báo nghỉ chưa xem`,
    hen > 0 && `${hen} việc định kỳ tới hẹn`,
    coLoi("việc định kỳ", dinhKy),
    !nghi.data && nghi.isError && "Chưa đọc được báo nghỉ",
    n1 && cauDeXuatNgay(n1, dx!.sale_date).chinh,
    cau3 && `${cau3.chinh}: ${cau3.phu}`,
    coLoi("đề xuất xếp người thay và ngày cũ chưa đối soát", deXuat),
    pha === "cuoi" && mua > 0 && `Mua ${mua} thứ cho ngày mai`,
    pha === "cuoi" && coLoi("thứ cần mua cho ngày mai", ky),
  ]} />}>{children}</KhoiLon>;
}

function TomKy() {
  const period = kyTheoUrl(useSearchParams().get("ky"));
  const q = useTongKetKy(period), x = q.data;
  if (!x) return <Tom so={chuaDoc("tổng kết kỳ", q)} />;
  const nay = x.current.revenue.total_vnd, truoc = x.previous.revenue.total_vnd, chua = x.unreconciled_dates.length;
  // Đổi kỳ mà bản mới chưa tới thì tên kỳ theo bản đang giữ.
  return <Tom so={`${tenKy(x.period.code)} ${tien(nay)}${phanTramDoi(nay, truoc) === null ? "" : `, ${chuPhanTram(nay, truoc)}`}`}
    co={[chua > 0 && `${chua} ngày chưa đối soát`, x.proposals.length > 0 && `${x.proposals.length} đề xuất`]} />;
}
export function KhoiKy({ children }: { children: ReactNode }) {
  return <KhoiLon ma="ky" cn="TongKetKy" ten="Tuần này, tháng này" tomKhiAn tom={<Suspense fallback={<p>Đang đọc tổng kết kỳ…</p>}><TomKy /></Suspense>}>{children}</KhoiLon>;
}
