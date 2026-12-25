package postgres

import (
	"fmt"
	"time"
)

// DatMuiGio đặt múi giờ quán cho cả tiến trình, để mốc Go tự viết mang cùng đuôi với mốc PostgreSQL viết dù máy đặt ở
// múi giờ nào (T-549, F-094). Gọi đúng một lần, đầu main, trước khi mở kết nối hay goroutine nào: time.Local là biến
// chung không có khoá.
func DatMuiGio(tz string) error {
	// LoadLocation nhận "" là UTC và "Local" là giờ của máy: cả hai đều không nói được giờ quán.
	if tz == "" || tz == "Local" {
		return fmt.Errorf("BANHCUON_SHOP_TZ=%q không phải tên một múi giờ", tz)
	}
	loc, err := time.LoadLocation(tz)
	if err != nil {
		return fmt.Errorf("BANHCUON_SHOP_TZ=%q không phải múi giờ có thật: %w", tz, err)
	}
	time.Local = loc
	return nil
}
