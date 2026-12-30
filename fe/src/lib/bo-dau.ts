/** Chữ thường, bỏ dấu tiếng Việt, gộp khoảng trắng: để tìm "gio" ra "Giò". Chỉ dùng khi so, không dùng khi bày. */
export const boDau = (chu: string) =>
  chu.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").trim().replace(/\s+/g, " ");
