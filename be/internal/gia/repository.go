package gia

import (
	"context"
	"encoding/json"
	"strconv"
	"time"

	"banhcuon/be/internal/gia/internal/sqlcgen"
	"github.com/jackc/pgx/v5/pgtype"
)

// repository nhận giao dịch của bên gọi; chỉ gọi code sqlc sinh (QC-13).
type repository struct{ q *sqlcgen.Queries }

func newRepository(q Querier) repository { return repository{q: sqlcgen.New(q)} }

// monDaDoc là một món đọc ở một mốc, đủ cho tinhMon kiểm tổ hợp và cộng giá mà không hỏi database nữa.
type monDaDoc struct {
	Ten       string
	Ngung     bool
	ThanhPhan []ThanhPhan
	Nhom      []nhomMenu
	LuaChon   map[int64]luaChonDaDoc
}

// docMon đọc các món cùng những lựa chọn được hỏi trong một câu, nên tên, thành phần, nhóm và lựa chọn cùng phiên bản.
// Món không có tại mốc thì không có trong map. Mốc nil dùng now() của giao dịch; mọi bảng menu đọc cùng mốc.
// Câu quét bảng vết MỘT lần (CTE vet) rồi nối — quét theo từng dòng làm GET /menu quá hạn (T-174).
func (r repository) docMon(ctx context.Context, mon, luaChon []int64, moc *time.Time) (map[int64]monDaDoc, error) {
	var at pgtype.Timestamptz
	if moc != nil {
		at = pgtype.Timestamptz{Time: *moc, Valid: true}
	}
	rows, err := r.q.DocMon(ctx, sqlcgen.DocMonParams{Column1: mon, Column2: luaChon, Column3: at})
	if err != nil {
		return nil, err
	}
	out := make(map[int64]monDaDoc, len(rows))
	for _, row := range rows {
		m := monDaDoc{Ten: row.Name, Ngung: row.Ngung}
		var luaChons []luaChonDaDoc
		if err := json.Unmarshal(row.ThanhPhan, &m.ThanhPhan); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(row.Nhom, &m.Nhom); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(row.LuaChon, &luaChons); err != nil {
			return nil, err
		}
		m.LuaChon = make(map[int64]luaChonDaDoc, len(luaChons))
		for _, o := range luaChons {
			m.LuaChon[o.MenuOptionID] = o
		}
		out[row.ID] = m
	}
	return out, nil
}

// docNhom đọc nhóm lựa chọn khách thấy của các món; món không mang nhóm nào thì không có trong map.
func (r repository) docNhom(ctx context.Context, mon []int64) (map[int64][]nhomMenu, error) {
	rows, err := r.q.DocNhom(ctx, mon)
	if err != nil {
		return nil, err
	}
	out := make(map[int64][]nhomMenu, len(rows))
	for _, row := range rows {
		var nhom []nhomMenu
		if err := json.Unmarshal(row.Nhom, &nhom); err != nil {
			return nil, err
		}
		out[row.MenuItemID] = nhom
	}
	return out, nil
}

func (r repository) docMonDangBan(ctx context.Context, chuaBan bool) ([]monMenu, error) {
	rows, err := r.q.DocMonDangBan(ctx, chuaBan)
	if err != nil {
		return nil, err
	}
	items := make([]monMenu, 0, len(rows))
	for _, row := range rows {
		var imageURL *string
		if row.ImageCode.Valid {
			url := "/menu-items/" + strconv.FormatInt(row.ID, 10) + "/image"
			imageURL = &url
		}
		items = append(items, monMenu{MenuItemID: row.ID, ItemName: row.Name, ImageURL: imageURL, OptionGroups: []nhomMenu{}, Prices: []giaMenu{}})
	}
	return items, nil
}

type comboDaDoc struct {
	Name     string
	PriceVnd int64
	An       bool
	Mon      []struct {
		MenuItemID int64 `json:"menu_item_id"`
		Quantity   int64 `json:"quantity"`
	}
	Muc []struct {
		MenuItemID   int64 `json:"menu_item_id"`
		MenuOptionID int64 `json:"menu_option_id"`
		SurchargeVnd int64 `json:"surcharge_vnd"`
	}
}

// docCombo đọc combo, món và mức tại cùng mốc với menu (ADR-117 điểm 4).
func (r repository) docCombo(ctx context.Context, id int64, moc *time.Time) (comboDaDoc, error) {
	var at pgtype.Timestamptz
	if moc != nil {
		at = pgtype.Timestamptz{Time: *moc, Valid: true}
	}
	row, err := r.q.DocCombo(ctx, sqlcgen.DocComboParams{Column1: id, Column2: at})
	if err != nil {
		return comboDaDoc{}, err
	}
	c := comboDaDoc{Name: row.Name, PriceVnd: row.PriceVnd, An: row.An}
	if err := json.Unmarshal(row.Mon, &c.Mon); err != nil {
		return comboDaDoc{}, err
	}
	err = json.Unmarshal(row.Muc, &c.Muc)
	return c, err
}

func (r repository) docComboDangBan(ctx context.Context, chuaBan bool) ([]comboMenu, error) {
	raw, err := r.q.DocComboDangBan(ctx, chuaBan)
	if err != nil {
		return nil, err
	}
	out := []comboMenu{}
	err = json.Unmarshal(raw, &out)
	return out, err
}

// Chỉ đọc danh mục của đúng tập món đã lấy cho menu; thứ tự do chủ quán xếp (ADR-190 điểm 6).
func (r repository) docDanhMucMenu(ctx context.Context, items []monMenu) ([]danhMucMenu, error) {
	ids := make([]int64, 0, len(items))
	byID := make(map[int64]*monMenu, len(items))
	for i := range items {
		ids = append(ids, items[i].MenuItemID)
		byID[items[i].MenuItemID] = &items[i]
	}
	rows, err := r.q.DocDanhMucMenu(ctx, ids)
	if err != nil {
		return nil, err
	}
	categories := make([]danhMucMenu, 0)
	for _, row := range rows {
		categoryID := row.MenuCategoryID
		byID[row.MenuItemID].MenuCategoryID = &categoryID
		if len(categories) == 0 || categories[len(categories)-1].MenuCategoryID != categoryID {
			categories = append(categories, danhMucMenu{MenuCategoryID: categoryID, Name: row.Name})
		}
	}
	return categories, nil
}

func (r repository) coThuCoGia(ctx context.Context, bang string, id int64) (bool, error) {
	return r.q.CoThuCoGia(ctx, sqlcgen.CoThuCoGiaParams{Column1: bang, Column2: id})
}

func (r repository) lichSuGia(ctx context.Context, bang, cot string, id, truoc int64, toiDa int32) ([]sqlcgen.LichSuGiaRow, error) {
	return r.q.LichSuGia(ctx, sqlcgen.LichSuGiaParams{Column1: bang, Column2: cot, Column3: id, Column4: truoc, Column5: toiDa})
}
