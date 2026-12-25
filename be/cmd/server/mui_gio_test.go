package main

import (
	"os"
	"os/exec"
	"strings"
	"testing"
	"time"
)

// chayMain chạy đúng main() trong một tiến trình con: biến môi trường của máy và thứ tự khởi động đều là thật (T-549).
// Tiến trình con là chính bộ test này, gọi lại TestQC06_MuiGioSaiThiKhongKhoiDong với T549_CHAY_MAIN=1.
func chayMain(t *testing.T, tz string) string {
	t.Helper()
	cmd := exec.Command(os.Args[0], "-test.run=^TestQC06_MuiGioSaiThiKhongKhoiDong$")
	cmd.Env = append(os.Environ(), "T549_CHAY_MAIN=1", "TZ=UTC", "BANHCUON_SHOP_TZ="+tz,
		// Không có database ở cổng 1: server dừng ngay sau bước đặt múi giờ.
		"BANHCUON_DATABASE_URL=postgres://x@127.0.0.1:1/x?sslmode=disable&connect_timeout=2",
		"BANHCUON_ORIGIN=http://localhost", "BANHCUON_FILE_DIR="+t.TempDir(), "BANHCUON_DEV_BO_GIO_BAN=", "CHAT_MODEL_PROVIDER=")
	out, err := cmd.CombinedOutput()
	if err == nil {
		t.Fatalf("main phải dừng với mã lỗi: %s", out)
	}
	return string(out)
}

// A3: múi giờ không có thật thì không khởi động, và lời báo nêu tên biến cùng giá trị sai.
func TestQC06_MuiGioSaiThiKhongKhoiDong(t *testing.T) {
	if os.Getenv("T549_CHAY_MAIN") == "1" {
		main()
		return
	}
	for _, tz := range []string{"Asia/Ha_Noi", "Local"} {
		out := chayMain(t, tz)
		if !strings.Contains(out, "BANHCUON_SHOP_TZ") || !strings.Contains(out, tz) {
			t.Errorf("%q: lời báo phải nêu biến và giá trị, nhận: %s", tz, out)
		}
	}
}

// A1: máy để UTC mà tiến trình vẫn viết giờ quán. Dòng log của main viết bằng time.Local nên lộ ngay múi giờ đang dùng.
func TestQC06_MayUTCVanVietGioQuan(t *testing.T) {
	loc, err := time.LoadLocation("Asia/Ho_Chi_Minh")
	if err != nil {
		t.Fatal(err)
	}
	out := chayMain(t, loc.String())
	const khuon = "2006/01/02 15:04:05"
	if len(out) < len(khuon) {
		t.Fatalf("không có dòng log: %q", out)
	}
	luc, err := time.ParseInLocation(khuon, out[:len(khuon)], loc)
	if err != nil {
		t.Fatalf("dòng log lạ: %v: %s", err, out)
	}
	if lech := time.Since(luc).Abs(); lech > 5*time.Minute {
		t.Fatalf("log lệch giờ quán %v: %s", lech, out)
	}
}
