package middleware

import (
	"bytes"
	"io"
	"log"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"testing"

	"banhcuon/be/internal/apierr"
	"github.com/gin-gonic/gin"
)

func ghiNhatKy(t *testing.T) *bytes.Buffer {
	t.Helper()
	var ghi bytes.Buffer
	cu := log.Writer()
	log.SetOutput(&ghi)
	t.Cleanup(func() { log.SetOutput(cu) })
	return &ghi
}

func routerNhatKy() *gin.Engine {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.Use(NhatKy("/song"), BatPanic())
	r.GET("/song", func(c *gin.Context) { c.Status(http.StatusOK) })
	r.GET("/ban/:ma", func(c *gin.Context) { c.Status(http.StatusTeapot) })
	r.GET("/no", func(*gin.Context) { panic("hỏng thử") })
	r.GET("/no-do", func(c *gin.Context) {
		c.Writer.WriteString("nửa thân")
		c.Writer.Flush()
		panic("hỏng giữa chừng")
	})
	return r
}

func TestQC12_NhatKyGhiMauDuongKhongGhiDuongThat(t *testing.T) {
	ghi := ghiNhatKy(t)
	w := httptest.NewRecorder()
	req := httptest.NewRequest("GET", "/ban/MA-QR-BI-MAT?sdt=0901234567", nil)
	req.Header.Set("Cookie", "banhcuon_phien=PHIEN-BI-MAT")
	req.Header.Set("X-Request-Id", "MA-CLIENT-TU-DAT")
	routerNhatKy().ServeHTTP(w, req)
	ma := w.Header().Get("X-Request-Id")
	if !regexp.MustCompile(`^[0-9a-f]{16}$`).MatchString(ma) {
		t.Fatalf("mã request %q không phải mã server sinh", ma)
	}
	dong := ghi.String()
	if !strings.Contains(dong, "request "+ma+" GET /ban/:ma 418 ") {
		t.Fatalf("thiếu dòng nhật ký đúng khuôn: %q", dong)
	}
	for _, cam := range []string{"BI-MAT", "0901234567", "MA-CLIENT"} {
		if strings.Contains(dong, cam) {
			t.Fatalf("nhật ký lộ %q: %q", cam, dong)
		}
	}
}

func TestQC12_NhatKyBoQuaKiemSongVaKhongInDuongLa(t *testing.T) {
	ghi := ghiNhatKy(t)
	r := routerNhatKy()
	r.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest("GET", "/song", nil))
	if ghi.Len() != 0 {
		t.Fatalf("đường bỏ qua mà vẫn ghi: %q", ghi.String())
	}
	r.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest("GET", "/la/BI-MAT", nil))
	if s := ghi.String(); !strings.Contains(s, "(không khớp đường nào) 404 ") || strings.Contains(s, "BI-MAT") {
		t.Fatalf("đường lạ: %q", s)
	}
}

func TestQC12_PanicThanhInternalErrorKemMaRequest(t *testing.T) {
	ghi := ghiNhatKy(t)
	w := httptest.NewRecorder()
	routerNhatKy().ServeHTTP(w, httptest.NewRequest("GET", "/no", nil))
	if w.Code != 500 || !strings.Contains(w.Body.String(), `"internal_error"`) || strings.Contains(w.Body.String(), "hỏng thử") {
		t.Fatalf("panic: %d %s", w.Code, w.Body)
	}
	ma := w.Header().Get(apierr.HeaderMaRequest)
	for _, can := range []string{"panic, request " + ma + ": hỏng thử", "nhat_ky_test.go", "request " + ma + " GET /no 500 "} {
		if !strings.Contains(ghi.String(), can) {
			t.Fatalf("nhật ký thiếu %q: %s", can, ghi)
		}
	}
}

func TestQC12_PanicGiuaChungCatKetNoi(t *testing.T) {
	ghiNhatKy(t)
	srv := httptest.NewServer(routerNhatKy())
	defer srv.Close()
	res, err := http.Get(srv.URL + "/no-do")
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	if than, err := io.ReadAll(res.Body); err == nil {
		t.Fatalf("thân cụt %q được nhận như đủ", than)
	}
}
