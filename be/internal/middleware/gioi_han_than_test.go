// Test giới hạn thân request (T-431). Viết TRƯỚC khi có middleware: thân không phải multipart bị cắt ở
// 64 KiB, thân multipart để nguyên cho giới hạn riêng của từng cửa tải tệp.
package middleware_test

import (
	"bytes"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"

	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

func docThan(t *testing.T, contentType string, n int) (int, error) {
	t.Helper()
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.Use(middleware.GioiHanThan(middleware.ThanToiDa))
	var doc int
	var loi error
	r.POST("/thu", func(c *gin.Context) {
		b, err := io.ReadAll(c.Request.Body)
		doc, loi = len(b), err
		c.Status(http.StatusNoContent)
	})
	req := httptest.NewRequest(http.MethodPost, "/thu", bytes.NewReader(bytes.Repeat([]byte("a"), n)))
	if contentType != "" {
		req.Header.Set("Content-Type", contentType)
	}
	r.ServeHTTP(httptest.NewRecorder(), req)
	return doc, loi
}

func TestQC12_ThanJSONToiDa64KiB(t *testing.T) {
	if middleware.ThanToiDa != 64<<10 {
		t.Fatalf("ThanToiDa = %d, muốn 64 KiB", middleware.ThanToiDa)
	}
	for _, ct := range []string{"application/json", "application/json; charset=utf-8", "text/plain", ""} {
		if n, err := docThan(t, ct, middleware.ThanToiDa); err != nil || n != middleware.ThanToiDa {
			t.Errorf("%q đúng 64 KiB: đọc %d byte, lỗi %v; muốn đọc trọn", ct, n, err)
		}
		_, err := docThan(t, ct, middleware.ThanToiDa+1)
		var lon *http.MaxBytesError
		if !errors.As(err, &lon) {
			t.Errorf("%q 64 KiB + 1: lỗi %v; muốn *http.MaxBytesError", ct, err)
		}
	}
}

func TestQC12_ThanMultipartKhongBiCat(t *testing.T) {
	n := middleware.ThanToiDa * 4
	got, err := docThan(t, "multipart/form-data; boundary=x", n)
	if err != nil || got != n {
		t.Fatalf("multipart %d byte: đọc %d, lỗi %v; muốn middleware không cắt", n, got, err)
	}
}
