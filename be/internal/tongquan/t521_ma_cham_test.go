package tongquan

import "testing"

// T-521 (ADR-173 điểm 2): cửa theo dõi bàn công khai trả rating_ref của đúng phiên chứa bàn — mã khách giữ để chấm sao cả
// sau khi phiên đóng; không phải id phiên. Claude viết trước khi thêm trường.
func TestI052_TheoDoiTraMaChamCuaPhien(t *testing.T) {
	c := theoDoiDung(t)
	for _, ca := range []struct{ code, nhan string }{{"test-t372-A", "test-t225-A"}, {"test-t372-B1", "test-t225-B1"}} {
		got := c.doc(t, ca.code)
		if got.Session == nil {
			t.Fatalf("%s: không có phiên", ca.code)
		}
		phien := phienCuaBan(t, c.bang, ca.nhan)
		var want string
		if err := c.tx.QueryRow(c.ctx, "SELECT rating_ref FROM shop.table_session WHERE id = $1", phien.TableSessionID).Scan(&want); err != nil {
			t.Fatal(err)
		}
		if got.Session.RatingRef != want || len(want) != 32 {
			t.Fatalf("%s: rating_ref = %q, muốn %q", ca.code, got.Session.RatingRef, want)
		}
	}
}
