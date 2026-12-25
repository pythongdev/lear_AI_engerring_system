// Package testhelper đọc cấu hình database riêng do bộ kiểm dựng.
package testhelper

import (
	"os"
	"testing"

	"banhcuon/be/internal/platform/postgres"
)

// Test chạy như server thật: đặt múi giờ quán trước ca đầu tiên, máy để giờ nào cũng cho một kết quả (T-549).
// Biến trống thì để yên: ca không cần database vẫn chạy được bằng go test trần, ca cần thì ShopTZ báo thiếu.
func init() {
	if tz := os.Getenv("BANHCUON_SHOP_TZ"); tz != "" {
		if err := postgres.DatMuiGio(tz); err != nil {
			panic(err)
		}
	}
}

func env(t testing.TB, name string) string {
	t.Helper()
	value := os.Getenv(name)
	if value == "" {
		t.Fatalf("thiếu %s: chạy qua ./scripts/be-check.sh (QC-16)", name)
	}
	return value
}

func AppDSN(t testing.TB) string   { t.Helper(); return env(t, "BANHCUON_TEST_APP_DSN") }
func OwnerDSN(t testing.TB) string { t.Helper(); return env(t, "BANHCUON_TEST_OWNER_DSN") }
func ShopTZ(t testing.TB) string   { t.Helper(); return env(t, "BANHCUON_SHOP_TZ") }
