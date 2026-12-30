import { describe, expect, it } from "vitest";
import { soHaiGia } from "../_components/so-hai-gia";

describe("soHaiGia (SMN-03 A3)", () => {
  it("nói tăng, giảm, không đổi", () => {
    expect(soHaiGia(8000, 9000)).toEqual({ muc: "tăng 1.000đ", hoiLai: null });
    expect(soHaiGia(9000, 8000)).toEqual({ muc: "giảm 1.000đ", hoiLai: null });
    expect(soHaiGia(8000, 8000)).toEqual({ muc: "không đổi", hoiLai: null });
  });
  it("hỏi lại đúng từ hai mốc, chưa tới mốc thì không", () => {
    expect(soHaiGia(8000, 15999).hoiLai).toBeNull();
    expect(soHaiGia(8000, 16000).hoiLai).toBe("từ gấp đôi trở lên");
    expect(soHaiGia(8000, 4001).hoiLai).toBeNull();
    expect(soHaiGia(8000, 4000).hoiLai).toBe("từ một nửa trở xuống");
    expect(soHaiGia(8000, 0).hoiLai).toBe("từ một nửa trở xuống");
  });
  it("giá cũ 0đ thì không hỏi", () => {
    expect(soHaiGia(0, 3000)).toEqual({ muc: "tăng 3.000đ", hoiLai: null });
  });
});
