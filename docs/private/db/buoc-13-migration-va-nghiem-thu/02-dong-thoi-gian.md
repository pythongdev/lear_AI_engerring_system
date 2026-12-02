# S7 — Thứ tự các file migration

Mốc số đầu tên file quyết định thứ tự áp, còn nhóm trong hình chỉ giúp đọc.

Mỗi tên dưới là một file `up` thật trong [db/migrations/](../../../../db/migrations/), và
có file `down` cùng thân tên. Các nhóm chỉ giúp đọc; thứ tự áp vẫn là mốc số ở đầu tên
file, theo [sổ migration §1](../../../product/2-db/07-thu-tu-migration.md). Dãy này là ảnh
chụp ngày biên soạn, không thay sổ migration khi thêm bước mới.

![S7 — Thứ tự các file migration](hinh/01-s7-dong-thoi-gian.svg)

```mermaid
timeline
    title S7 - Các file up theo thứ tự áp
    section Lõi và năm lát đầu
        20260927 : 20260927120000_ban_hang_loi.up.sql
        20260927 : 20260927140000_menu_gia.up.sql
        20260928 : 20260928090000_lien_he_don_mang_di.up.sql
        20260928 : 20260928100000_dau_lan_gui.up.sql
        20260928 : 20260928110000_ma_qr_ban.up.sql
        20260928 : 20260928120000_duong_tien.up.sql
        20260928 : 20260928130000_san_xuat_theo_me.up.sql
        20260928 : 20260928140000_nguoi_va_vet.up.sql
    section Admin đầu và phần bổ sung tháng 10
        20260930 : 20260930100000_so_nguyen_lieu.up.sql
        20260930 : 20260930110000_cham_cong.up.sql
        20260930 : 20260930120000_khoan_cua_nguoi.up.sql
        20261001 : 20261001120000_tra_no_dan.up.sql
        20261001 : 20261001130000_banh_lam_sai.up.sql
        20261001 : 20261001140000_khoang_chan_tao_don.up.sql
        20261001 : 20261001150000_dem_ket_doi_soat.up.sql
    section Siết vết và đường tiền
        20261005 : 20261005120000_khoa_so_dem_ngay_da_ky.up.sql
        20261005 : 20261005130000_vet_them_dong_con.up.sql
        20261006 : 20261006120000_ten_loi_tu_choi_trigger.up.sql
        20261009 : 20261009140000_no_don_le_va_doi_soat.up.sql
        20261010 : 20261010120000_vet_che_do_nghiem.up.sql
        20261011 : 20261011120000_mac_dinh_lua_chon.up.sql
        20261012 : 20261012120000_mo_lai_so_dem.up.sql
        20261013 : 20261013120000_giam_gia_ca_don.up.sql
    section Admin lượt hai và bán combo
        20261014 : 20261014140000_giao_viec.up.sql
        20261014 : 20261014150000_dao_tao.up.sql
        20261014 : 20261014160000_danh_muc_combo.up.sql
        20261014 : 20261014170000_tai_khoan.up.sql
        20261014 : 20261014180000_khoan_chi.up.sql
        20261015 : 20261015120000_ban_combo.up.sql
        20261015 : 20261015130000_ti_le_nhac_nguyen_lieu.up.sql
    section Số khai và khoản con
        20261018 : 20261018120000_so_toi_thieu.up.sql
        20261019 : 20261019120000_so_nguoi_dang_lam.up.sql
        20261019 : 20261019130000_huy_cham_cong_nghiem.up.sql
        20261019 : 20261019140000_an_lua_chon.up.sql
        20261022 : 20261022120000_huy_viec_khi_dong_phien.up.sql
        20261024 : 20261024120000_han_giao_viec.up.sql
        20261024 : 20261024140000_khoan_chi_chi_tiet.up.sql
    section Khách và hộp tin
        20261027 : 20261027120000_tai_khoan_khach.up.sql
        20261028 : 20261028090000_vet_cua_khach.up.sql
        20261028 : 20261028120000_khach_google.up.sql
        20261029 : 20261029120000_xac_nhan_gmail.up.sql
        20261103 : 20261103120000_hop_tin.up.sql
        20261104 : 20261104120000_bao_nghi.up.sql
        20261104 : 20261104180000_so_goi_model.up.sql
    section Siết đọc ghi và các lát mới
        20261117 : 20261117120000_chi_muc_duong_doc.up.sql
        20261119 : 20261119100000_anh_san_pham.up.sql
        20261120 : 20261120100000_khoa_sua_dong_don.up.sql
        20261120 : 20261120110000_ngay_ban_khop_moc.up.sql
        20261121 : 20261121090000_yeu_thich.up.sql
        20261122 : 20261122120000_gop_kho_khoan_chi.up.sql
        20261123 : 20261123120000_khoa_ngay_so_dem.up.sql
        20261124 : 20261124100000_combo_cap_nhat.up.sql
        20261124 : 20261124110000_anh_combo.up.sql
```

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/07-thu-tu-migration.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1232–1304.

## Tự kiểm và gợi ý

Có thể dùng S1 thay lịch áp migration không?

**Gợi ý trả lời.** Không. S1 nói phụ thuộc công việc; S7 và sổ migration nói thứ tự file SQL. Bản danh sách trong bài là ảnh chụp tại nền nguồn.
