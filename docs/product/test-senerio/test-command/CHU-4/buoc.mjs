// Các bước ở bảng CHU-4 của ../../04-chu-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { datDon, goiMon, moBan, moDatMon } from "../chung/khach.mjs";
import { buoc, chuanBi, kichBan, thay } from "../chung/kich-ban.mjs";
import { bepXong, daDon, demRa, dongNgan, duyet, duyetDon, moChu, moQuay, ngan, nut, nutViec, thuTien, tinhTien, vungBan } from "../chung/quay.mjs";

await kichBan("CHU-4", "Chủ quán bán giúp mà không nhận ca", async () => {
  await chuanBi("cửa sổ quầy vẫn đang đứng ca", moQuay);
  let chu;

  await buoc("Chủ quán đăng nhập, không đánh dấu Đăng nhập tại quầy, mở /chu-quan/van-hanh", "thấy đủ các bàn", async () => {
    chu = await moChu();
    await nut(chu, /^Mở sơ đồ 15 bàn/).waitFor();
  });
  await buoc("Bàn 13 gọi Giò bán rời và một bát canh; chủ quán bấm Duyệt", "duyệt được", async () => {
    await goiMon(await moBan(13), { "Giò bán rời": 1 }, { "Ít rau": 1 }, { tong: "9.000đ" });
    await duyet(chu, 13);
  });
  await buoc("Chủ quán làm tiếp tới Xác nhận đã thu, rồi Đã dọn", "làm được hết", async () => {
    await bepXong(chu, 13);
    await demRa(chu, 13);
    await tinhTien(chu, 13, "9.000đ");
    await thuTien(chu, 13, "9.000đ");
    await daDon(chu, 13);
  });
  await buoc("Khách đặt một đơn web; chủ quán duyệt, bấm Huỷ đơn, Huỷ đơn này", "máy từ chối: Bạn chưa đứng quầy. Hãy nhận ca quầy rồi làm lại.", async () => {
    const don = await datDon(await moDatMon(), { "combo Suất giò": 1 }, { "Ít rau": 1 }, {}, "25.000đ");
    await duyetDon(chu, don);
    await nutViec(chu, don, "Huỷ").click();
    await nut(ngan(chu), "Huỷ đơn này").click();
    await thay(ngan(chu), "Bạn chưa đứng quầy. Hãy nhận ca quầy rồi làm lại.", "ngăn Huỷ đơn");
    await nut(ngan(chu), "Giữ đơn").click();
    await ngan(chu).waitFor({ state: "detached" });
  });
  await buoc("Chủ quán bấm Gọi hộ khách mới", "cũng không cho: Bạn chưa đứng quầy nên chưa gọi hộ được.", async () => {
    await nut(vungBan(chu), "Gọi hộ khách mới").or(nut(chu, "Gọi hộ khách mới")).first().click();
    await thay(ngan(chu), "Bạn chưa đứng quầy nên chưa gọi hộ được.", "ngăn Gọi hộ");
    await dongNgan(ngan(chu));
  });
});
