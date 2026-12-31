// Các bước ở bảng KTQ-8 của ../../01-khach-tai-quan.md, đúng số thứ tự. Chạy bằng ./chay.sh cạnh file này.
import { buoc, chuanBi, kichBan, khongThay, thay } from "../chung/kich-ban.mjs";
import { ngan, moQuay, nut, the, vungBan } from "../chung/quay.mjs";

await kichBan("KTQ-8", "Khách không có điện thoại, quầy gọi hộ", async () => {
  const quay = await chuanBi("quầy đứng ca, mở trang Vận hành", moQuay);
  const hop = ngan(quay);
  const dong = (i) => hop.getByRole("region", { name: `Dòng ${i}`, exact: true });

  await buoc("Quầy bấm Gọi hộ khách mới ở đầu trang", "ngăn mở, ghi Xuống bếp luôn, không cần duyệt lại", async () => {
    await nut(quay, "Gọi hộ khách mới").click();
    await thay(hop, "Xuống bếp luôn, không cần duyệt lại.", "ngăn Gọi hộ");
  });
  await buoc("Quầy bấm ô 11, Thêm combo Suất giò, Thêm Canh bánh cuốn", "hiện hai khối: Suất giò và Canh bánh cuốn", async () => {
    await nut(hop, "Bàn 11").click();
    await nut(hop, "Thêm combo Suất giò").click();
    await nut(hop, "Thêm Canh bánh cuốn").click();
    await thay(dong(1), "Suất giò", "khối thứ nhất");
    await thay(dong(2), "Canh bánh cuốn", "khối thứ hai");
    await thay(dong(1), "Giá dòng 25.000đ", "khối Suất giò");
  });
  await buoc("Quầy đổi Bánh cuốn suất 1 sang Chay, rồi về Thịt", "Giá dòng từ 25.000đ xuống 24.000đ, rồi về 25.000đ", async () => {
    const suat1 = dong(1).getByRole("group", { name: "Bánh cuốn suất 1", exact: true });
    await suat1.getByRole("radio", { name: "Chay", exact: true }).check();
    await thay(dong(1), "Giá dòng 24.000đ", "khối Suất giò");
    await suat1.getByRole("radio", { name: "Thịt", exact: true }).check();
    await thay(dong(1), "Giá dòng 25.000đ", "khối Suất giò");
  });
  await buoc("Quầy bấm Gọi món (2 dòng)", "Đã gọi hộ Bàn 11, tổng 25.000đ. Bếp thấy ngay.", async () => {
    await nut(hop, "Gọi món (2 dòng)").click();
    await hop.waitFor({ state: "detached" });
    await thay(vungBan(quay), "Đã gọi hộ Bàn 11, tổng 25.000đ. Bếp thấy ngay.", "khối Từng bàn");
  });
  await buoc("Quầy nhìn thẻ Bàn 11", "bàn vào thẳng bước Ra món, không có lượt nào chờ duyệt", async () => {
    await thay(the(quay, 11).locator('[aria-current="step"]'), "Ra món", "thanh năm bước");
    await khongThay(the(quay, 11), "Chờ duyệt", "thẻ Bàn 11");
  });
});
