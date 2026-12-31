import { isIP } from "node:net";
import type { NextConfig } from "next";

// QC-18 · ADR-102 điểm 3: không cơ chế cache nào của Next bọc dữ liệu server —
// create-next-app 16.4 bật sẵn cacheComponents và partialPrefetching, tắt ở đây.
// compress tắt để tầng chuyển tiếp không đệm luồng text/event-stream (ADR-102 điểm 6 · 7).
// Chỉ phiên make dev-iphone khai IP này; Next vẫn chặn mọi Origin dev khác.
const devIP = process.env.BANHCUON_DEV_IP;
if (devIP && isIP(devIP) !== 4) throw new Error("BANHCUON_DEV_IP phải là IPv4 của Mac");

const nextConfig: NextConfig = {
  ...(devIP ? { allowedDevOrigins: [devIP] } : {}),
  // T-603: tắt nút tròn "N" của Next ở góc màn khi chạy dev; lỗi biên dịch và lỗi chạy vẫn hiện.
  devIndicators: false,
  cacheComponents: false,
  partialPrefetching: false,
  compress: false,
  // ADR-183 điểm 8: địa chỉ cũ của khách; Next tự giữ query. 307 để máy khách không nhớ vĩnh viễn.
  redirects: async () => ["dang-nhap", "dang-ky"].map((trang) => ({
    source: `/khach/${trang}`, destination: `/${trang}`, permanent: false,
  })),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
