package yeuthich

import "banhcuon/be/internal/gia"

type FavouriteLineInput = gia.DongYeuCau

type FavouriteLine struct {
	FavouriteLineID int64                  `json:"favourite_line_id"`
	MenuItemID      *int64                 `json:"menu_item_id"`
	MenuComboID     *int64                 `json:"menu_combo_id"`
	OptionIDs       []int64                `json:"option_ids"`
	Portions        []FavouriteLinePortion `json:"portions"`
	Quantity        int32                  `json:"quantity"`
	Available       bool                   `json:"available"`
	UnavailableCode *string                `json:"unavailable_code"`
	// ADR-169: tên đọc từ bảng thực đơn lúc đọc, kể cả món đã ngừng bán; chỉ để hiện, không vào lệnh ghi hay tính giá.
	ItemName    string   `json:"item_name"`
	OptionNames []string `json:"option_names"`
	// ADR-170: đường ảnh của món · combo đọc lúc đọc, kể cả đã ngừng bán hay ẩn; nil khi chưa có ảnh. Suất không mang ảnh.
	ImageURL *string `json:"image_url"`
}

// FavouriteLinePortion là một suất của dòng combo: hình PriceLinePortion cộng tên (ADR-169).
type FavouriteLinePortion struct {
	gia.SuatYeuCau
	ItemName    string   `json:"item_name"`
	OptionNames []string `json:"option_names"`
}

type FavouriteSetInput struct {
	Kind     string               `json:"kind"`
	Name     string               `json:"name"`
	ImageKey *string              `json:"image_key"` // thiếu = null (ADR-168 điểm 5)
	Lines    []FavouriteLineInput `json:"lines"`
}

type FavouriteSet struct {
	FavouriteSetID int64           `json:"favourite_set_id"`
	Kind           string          `json:"kind"`
	Name           string          `json:"name"`
	ImageKey       *string         `json:"image_key"`
	Lines          []FavouriteLine `json:"lines"`
}

type Favourites struct {
	Lines []FavouriteLine `json:"lines"`
	Sets  []FavouriteSet  `json:"sets"`
}

func (l FavouriteLine) request() FavouriteLineInput {
	in := FavouriteLineInput{Quantity: l.Quantity, OptionIDs: l.OptionIDs}
	for _, p := range l.Portions {
		in.Portions = append(in.Portions, p.SuatYeuCau)
	}
	if l.MenuItemID != nil {
		in.MenuItemID = *l.MenuItemID
	}
	if l.MenuComboID != nil {
		in.MenuComboID = *l.MenuComboID
	}
	return in
}
