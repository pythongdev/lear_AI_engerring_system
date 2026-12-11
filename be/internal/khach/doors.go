package khach

import "banhcuon/be/internal/authz"

var (
	XacNhan      = authz.Door{Code: "khach/xac_nhan", Need: authz.NeedPublic}
	GuiXacNhan   = authz.Door{Code: "khach/gui_xac_nhan", Need: authz.NeedCustomer}
	GoogleLogin  = authz.Door{Code: "khach/google", Need: authz.NeedPublic}
	DangKy       = authz.Door{Code: "khach/dang_ky", Need: authz.NeedPublic}
	DangNhap     = authz.Door{Code: "khach/dang_nhap", Need: authz.NeedPublic}
	DangXuat     = authz.Door{Code: "khach/dang_xuat", Need: authz.NeedCustomer}
	DoiMatKhau   = authz.Door{Code: "khach/doi_mat_khau", Need: authz.NeedCustomer}
	LuuGiao      = authz.Door{Code: "khach/luu_giao", Need: authz.NeedCustomer}
	DatLai       = authz.Door{Code: "khach/dat_lai", Need: authz.NeedPublic}
	YeuCauDatLai = authz.Door{Code: "khach/yeu_cau_dat_lai", Need: authz.NeedPublic}
	MoPhien      = authz.Door{Code: "khach/mo_phien", Need: authz.NeedCallingDoor}
	GhiMatKhau   = authz.Door{Code: "khach/ghi_mat_khau", Need: authz.NeedCallingDoor}
	KetThucPhien = authz.Door{Code: "khach/ket_thuc_phien", Need: authz.NeedCallingDoor}

	// TKK-02 (ADR-156 điểm 10): chín cửa khách và cửa *đã biết* của chủ quán. GhiLienHe giữ mọi ô số · Gmail ·
	// dấu đã xoá của customer_account vì câu xoá phải sửa chúng trong một câu (CHECK customer_account_deleted_check).
	DoiTen      = authz.Door{Code: "khach/doi_ten", Need: authz.NeedCustomer}
	DoiSo       = authz.Door{Code: "khach/doi_so", Need: authz.NeedCustomer}
	DoiGmail    = authz.Door{Code: "khach/doi_gmail", Need: authz.NeedCustomer}
	XoaTaiKhoan = authz.Door{Code: "khach/xoa_tai_khoan", Need: authz.NeedCustomer}
	ThemDiaChi  = authz.Door{Code: "khach/them_dia_chi", Need: authz.NeedCustomer}
	SuaDiaChi   = authz.Door{Code: "khach/sua_dia_chi", Need: authz.NeedCustomer}
	BoDiaChi    = authz.Door{Code: "khach/bo_dia_chi", Need: authz.NeedCustomer}
	DatMacDinh  = authz.Door{Code: "khach/dat_mac_dinh", Need: authz.NeedCustomer}
	GhiLienHe   = authz.Door{Code: "khach/ghi_lien_he", Need: authz.NeedCallingDoor}
	DaBietXoa   = authz.Door{Code: "khach/da_biet_xoa", Need: authz.NeedOwner}
)
