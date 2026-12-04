package chamcong_test

import (
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"

	"banhcuon/be/internal/chamcong"
	"github.com/gin-gonic/gin"
)

// NV-05 (ADR-150 điểm 5). Pool nil: mọi lời từ chối hình phải xảy ra trước quyền và database.
func TestQC14_NV05_HinhChamCongTruocQuyenVaDatabase(t *testing.T) {
	r := gin.New()
	chamcong.Routes(r, chamcong.NewService(nil))
	for _, c := range []struct{ method, path, body, field string }{
		{"GET", "/attendance-days", "", "from"},
		{"GET", "/attendance-days?from=", "", "from"},
		{"GET", "/attendance-days?from=2191-12-32&to=2191-12-31", "", "from"},
		{"GET", "/attendance-days?from=16/12/2191&to=2191-12-16", "", "from"},
		{"GET", "/attendance-days?from=2191-12-01", "", "to"},
		{"GET", "/attendance-days?from=2191-12-01&to=x", "", "to"},
		{"GET", "/attendance-days?from=2191-12-02&to=2191-12-01", "", "to"},
		// 63 ngày tính cả hai đầu: quá trần 62 (ADR-150 điểm 5).
		{"GET", "/attendance-days?from=2191-10-15&to=2191-12-16", "", "to"},
		{"GET", "/attendance-days?from=2191-12-01&to=2191-12-02&worker_person_id=", "", "worker_person_id"},
		{"GET", "/attendance-days?from=2191-12-01&to=2191-12-02&worker_person_id=0", "", "worker_person_id"},
		{"GET", "/attendance-days?from=2191-12-01&to=2191-12-02&worker_person_id=abc", "", "worker_person_id"},
		{"POST", "/attendance-days", `{}`, "worker_person_id"},
		{"POST", "/attendance-days", `{"worker_person_id":-1,"work_date":"2191-12-16"}`, "worker_person_id"},
		{"POST", "/attendance-days", `{"worker_person_id":"1","work_date":"2191-12-16"}`, "worker_person_id"},
		{"POST", "/attendance-days", `{"worker_person_id":1}`, "work_date"},
		{"POST", "/attendance-days", `{"worker_person_id":1,"work_date":"2191-02-30"}`, "work_date"},
		{"POST", "/attendance-days", `{"worker_person_id":1,"work_date":"2191-12-16T00:00:00Z"}`, "work_date"},
		{"POST", "/attendance-days", `{"worker_person_id":1,"work_date":"2191-12-16","arrived_at":"07:05"}`, "arrived_at"},
		{"POST", "/attendance-days", `{"worker_person_id":1,"work_date":"2191-12-16","arrived_at":""}`, "arrived_at"},
		{"POST", "/attendance-days/0/cancellation", `{"cancel_note":"x"}`, "attendance_day_id"},
		{"POST", "/attendance-days/x/cancellation", `{"cancel_note":"x"}`, "attendance_day_id"},
		{"POST", "/attendance-days/1/cancellation", `{}`, "cancel_note"},
		{"POST", "/attendance-days/1/cancellation", `{"cancel_note":null}`, "cancel_note"},
		{"POST", "/attendance-days/1/cancellation", `{"cancel_note":"  "}`, "cancel_note"},
	} {
		t.Run(c.method+c.path+c.body, func(t *testing.T) {
			w := httptest.NewRecorder()
			r.ServeHTTP(w, httptest.NewRequest(c.method, c.path, strings.NewReader(c.body)))
			var out struct{ Code, Field string }
			if e := json.Unmarshal(w.Body.Bytes(), &out); e != nil {
				t.Fatalf("%d %s: %v", w.Code, w.Body.String(), e)
			}
			if w.Code != 400 || out.Code != "invalid_request" || out.Field != c.field {
				t.Fatalf("muốn 400 field=%s, nhận %d %s", c.field, w.Code, w.Body.String())
			}
		})
	}
}
