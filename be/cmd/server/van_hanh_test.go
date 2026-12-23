// T-541: vận hành server — tắt êm, hạn chờ, kiểm sống. Database thật qua testhelper (QC-16).
package main

import (
	"bufio"
	"bytes"
	"context"
	"io"
	"log"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/platform/realtime"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
)

func chayThu(t *testing.T, server *http.Server, han time.Duration) (string, context.CancelFunc, <-chan error) {
	t.Helper()
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	ctx, tat := context.WithCancel(context.Background())
	t.Cleanup(tat)
	t.Cleanup(func() { server.Close() })
	xong := make(chan error, 1)
	go func() { xong <- phucVu(ctx, server, ln, han) }()
	return ln.Addr().String(), tat, xong
}

func choXong(t *testing.T, xong <-chan error) error {
	t.Helper()
	select {
	case err := <-xong:
		return err
	case <-time.After(5 * time.Second):
		t.Fatal("phucVu không trả về sau khi tắt")
		return nil
	}
}

func TestQC12_TatEmChoRequestDangChayXong(t *testing.T) {
	vao, tiep := make(chan struct{}), make(chan struct{})
	addr, tat, xong := chayThu(t, newServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		close(vao)
		<-tiep
		io.WriteString(w, "đủ")
	})), 4*time.Second)
	than := make(chan string, 1)
	go func() {
		res, err := http.Get("http://" + addr)
		if err != nil {
			than <- err.Error()
			return
		}
		defer res.Body.Close()
		b, _ := io.ReadAll(res.Body)
		than <- string(b)
	}()
	<-vao
	tat()
	// Cổng phải đóng với kết nối mới trong khi request cũ còn chạy.
	for han := time.Now().Add(2 * time.Second); ; time.Sleep(5 * time.Millisecond) {
		c, err := net.Dial("tcp", addr)
		if err != nil {
			break
		}
		c.Close()
		if time.Now().After(han) {
			t.Fatal("đang tắt mà vẫn nhận kết nối mới")
		}
	}
	select {
	case err := <-xong:
		t.Fatalf("tắt trước khi request xong: %v", err)
	default:
	}
	close(tiep)
	if got := <-than; got != "đủ" {
		t.Fatalf("request đang chạy bị cắt: %q", got)
	}
	if err := choXong(t, xong); err != nil {
		t.Fatal(err)
	}
}

func TestQC12_TatEmQuaHanThiCatVaBaoLoi(t *testing.T) {
	vao := make(chan struct{})
	addr, tat, xong := chayThu(t, newServer(http.HandlerFunc(func(_ http.ResponseWriter, r *http.Request) {
		close(vao)
		<-r.Context().Done()
	})), 50*time.Millisecond)
	go http.Get("http://" + addr)
	<-vao
	tat()
	if err := choXong(t, xong); err == nil {
		t.Fatal("còn request treo mà báo tắt êm")
	}
}

// Luồng realtime không tự kết thúc: không đóng broker thì mọi lần tắt đều chờ hết hạn.
func TestQC12_TatEmDongLuongRealtimeNgay(t *testing.T) {
	b := realtime.New(time.Hour)
	server := newServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		b.Serve(w, r, true, false, time.Now(), nil)
	}))
	server.RegisterOnShutdown(b.Close)
	addr, tat, xong := chayThu(t, server, 4*time.Second)
	res, err := http.Get("http://" + addr)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	doc := bufio.NewReader(res.Body)
	if dong, err := doc.ReadString('\n'); err != nil || dong != "event: hello\n" {
		t.Fatalf("mở luồng: %q %v", dong, err)
	}
	batDau := time.Now()
	tat()
	if err := choXong(t, xong); err != nil {
		t.Fatal(err)
	}
	if mat := time.Since(batDau); mat > 2*time.Second {
		t.Fatalf("tắt mất %s vì luồng realtime", mat)
	}
	if _, err := io.ReadAll(doc); err != nil {
		t.Fatalf("luồng phải kết thúc gọn để màn nối lại: %v", err)
	}
	if thay, _ := b.Seeing(); thay {
		t.Fatal("luồng quầy đã đóng mà vẫn tính là đang nhìn")
	}
}

func TestQC12_ServerCatKetNoiGuiHeaderCham(t *testing.T) {
	server := newServer(http.NotFoundHandler())
	if server.ReadHeaderTimeout <= 0 || server.IdleTimeout <= 0 {
		t.Fatal("thiếu hạn chờ header hoặc hạn kết nối rảnh")
	}
	if server.WriteTimeout != 0 || server.ReadTimeout != 0 {
		t.Fatal("hạn ghi hay hạn đọc chung sẽ cắt luồng realtime và việc tải tệp")
	}
	server.ReadHeaderTimeout = 100 * time.Millisecond
	addr, _, _ := chayThu(t, server, time.Second)
	c, err := net.Dial("tcp", addr)
	if err != nil {
		t.Fatal(err)
	}
	defer c.Close()
	io.WriteString(c, "GET / HTTP/1.1\r\nHost: x\r\n")
	c.SetReadDeadline(time.Now().Add(3 * time.Second))
	if _, err := io.ReadAll(c); err != nil {
		t.Fatalf("kết nối gửi dở header không bị đóng: %v", err)
	}
}

func TestQC12_KiemSongTheoDatabase(t *testing.T) {
	pool, err := postgres.Open(context.Background(), testhelper.AppDSN(t), testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	r := newRouter(pool, taikhoan.NewAuthenticator(pool))
	var ghi bytes.Buffer
	cu := log.Writer()
	log.SetOutput(&ghi)
	defer log.SetOutput(cu)
	goi := func(method string) *httptest.ResponseRecorder {
		w := httptest.NewRecorder()
		r.ServeHTTP(w, httptest.NewRequest(method, duongKiemSong, nil))
		return w
	}
	if w := goi("GET"); w.Code != 200 || strings.TrimSpace(w.Body.String()) != `{"status":"ok"}` {
		t.Fatalf("database sống: %d %s", w.Code, w.Body)
	}
	if w := goi("HEAD"); w.Code != 200 || w.Body.Len() != 0 {
		t.Fatalf("HEAD: %d %q", w.Code, w.Body)
	}
	if ghi.Len() != 0 {
		t.Fatalf("lượt kiểm sống đạt mà vẫn ghi nhật ký: %s", &ghi)
	}
	r.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest("HEAD", "/menu", nil))
	if s := ghi.String(); strings.Count(s, "request ") != 1 || !strings.Contains(s, " HEAD /menu ") {
		t.Fatalf("HEAD phải ghi đúng một dòng với mẫu đường: %q", s)
	}
	pool.Close()
	if w := goi("GET"); w.Code != 500 || strings.TrimSpace(w.Body.String()) != `{"code":"internal_error"}` {
		t.Fatalf("database mất: %d %s", w.Code, w.Body)
	}
}
