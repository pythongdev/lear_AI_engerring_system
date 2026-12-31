// Các bước ở bảng CHU-10 của ../../04-chu-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
// Một đêm được giả bằng cách lùi bữa ấy về hôm qua trong dữ liệu của máy sạch, chưa phải chờ một đêm thật.
import { goiMon, moBan, sauPhut } from "../chung/khach.mjs";
import { buoc, chuanBi, di, kichBan, thay } from "../chung/kich-ban.mjs";
import { luiMotNgay } from "../chung/may.mjs";
import { moChu, moQuay, ngan, nut, phucVuXong, the, vungBan } from "../chung/quay.mjs";

const homQua = sauPhut(-24 * 60).slice(5, 10).split("-").reverse().join("/");

await kichBan("CHU-10", "Bàn bỏ quên từ hôm trước", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  let chu;

  await buoc("Tối trước, Bàn 13 gọi Suất giò và một bát canh, quầy phục vụ xong rồi để yên không thu", "bàn ở bước Thu tiền", async () => {
    await goiMon(await moBan(13), { "combo Suất giò": 1 }, { "Ít rau": 1 }, { tong: "25.000đ" });
    await phucVuXong(quay, 13);
    await thay(the(quay, 13).locator('[aria-current="step"]'), "Thu tiền", "thanh năm bước");
  });
  await chuanBi("qua một đêm: lùi bữa ở Bàn 13 về hôm qua", async () => { luiMotNgay(13); });
  await buoc("Sáng sau chủ quán mở /chu-quan/van-hanh, nhìn thẻ Bàn 13", "thẻ ghi mở từ ngày nào và chưa đóng; nút chính là Xử lý phiên cũ", async () => {
    chu = await moChu();
    await thay(vungBan(chu), `Mở từ ${homQua}, chưa đóng`, "khối Từng bàn");
    await nut(vungBan(chu), "Xử lý phiên cũ của Bàn 13").waitFor();
  });
  await buoc("Chủ quán bấm Xử lý phiên cũ, đọc các lựa chọn", "Khách đã trả, quên bấm; Khách chưa trả; Khách vẫn đang ngồi; Để sau", async () => {
    await nut(vungBan(chu), "Xử lý phiên cũ của Bàn 13").click();
    for (const ten of ["Khách đã trả, quên bấm", "Khách chưa trả", "Khách vẫn đang ngồi", "Để sau"]) await nut(ngan(chu), new RegExp(`^${ten}`)).waitFor();
  });
  await buoc("Chủ quán chọn Khách đã trả, quên bấm, chọn Tiền mặt, bấm Ghi đã trả 25.000đ", "bàn đóng; tiền vào sổ hôm nay, kèm ghi chú trả từ ngày hôm trước", async () => {
    await nut(ngan(chu), /^Khách đã trả, quên bấm/).click();
    await nut(ngan(chu), "Tiền mặt").click();
    await nut(ngan(chu), "Ghi đã trả 25.000đ").click();
    await thay(vungBan(chu), `Đã ghi khách trả 25.000đ từ ngày ${homQua}. Bàn 13 chờ dọn.`, "khối Từng bàn");
    await di(chu, "/chu-quan/tong-ket");
    await thay(chu.getByRole("button", { name: /^Bán:/ }), /25\.000 đ\s*1 đơn/, "ô Bán ở Tổng kết");
    await thay(chu.locator("main").last(), new RegExp(`${homQua}`), "trang Tổng kết");
  });
});
