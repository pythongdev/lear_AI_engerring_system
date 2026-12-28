package main

import (
	"banhcuon/be/internal/google"
	"banhcuon/be/internal/khach"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/tongket"
	"banhcuon/be/internal/tongquan"
	"banhcuon/be/internal/troly"
	"banhcuon/be/internal/yeuthich"
	"net/http"
	"os"
	"strings"

	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/baihoc"
	"banhcuon/be/internal/ban"
	"banhcuon/be/internal/baonghi"
	"banhcuon/be/internal/chamcong"
	"banhcuon/be/internal/combo"
	"banhcuon/be/internal/danhmuc"
	"banhcuon/be/internal/daotao"
	"banhcuon/be/internal/dinhky"
	"banhcuon/be/internal/don"
	"banhcuon/be/internal/ghinhanh"
	"banhcuon/be/internal/gia"
	"banhcuon/be/internal/giaoviec"
	"banhcuon/be/internal/hoadon"
	"banhcuon/be/internal/hoptin"
	"banhcuon/be/internal/ket"
	"banhcuon/be/internal/khoanchi"
	"banhcuon/be/internal/menu"
	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/nguoi"
	"banhcuon/be/internal/nguyenlieu"
	"banhcuon/be/internal/nhacnhanh"
	"banhcuon/be/internal/nhandon"
	"banhcuon/be/internal/nhanvien"
	"banhcuon/be/internal/nhanxet"
	"banhcuon/be/internal/nhipngay"
	"banhcuon/be/internal/nomoi"
	"banhcuon/be/internal/phien"
	"banhcuon/be/internal/platform/realtime"
	"banhcuon/be/internal/qr"
	"banhcuon/be/internal/sanxuat"
	"banhcuon/be/internal/thoitiet"
	"banhcuon/be/internal/tiencong"
	"banhcuon/be/internal/tingioden"
	"banhcuon/be/internal/tratruoc"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

func newRouter(pool *pgxpool.Pool, auth authz.Authenticator, chat ...troly.CauHinh) *gin.Engine {
	return routerWithRealtime(pool, auth, realtime.New(0), chat...)
}

func routerWithRealtime(pool *pgxpool.Pool, auth authz.Authenticator, b *realtime.Broker, chat ...troly.CauHinh) *gin.Engine {
	return routerWithRealtimeBoGioBan(pool, auth, b, false, chat...)
}

func routerWithRealtimeBoGioBan(pool *pgxpool.Pool, auth authz.Authenticator, b *realtime.Broker, boGioBan bool, chat ...troly.CauHinh) *gin.Engine {
	r := gin.New()
	r.Use(middleware.NhatKy(duongKiemSong), middleware.BatPanic())
	r.Use(middleware.GioiHanThan(middleware.ThanToiDa))
	r.Use(middleware.CungNguon(os.Getenv("BANHCUON_ORIGIN")))
	r.Use(middleware.Realtime(b))
	// Đường Gin giữ hành vi của ServeMux hôm nay (QC-12): khác phương thức ⇒ 405 kèm Allow, dấu / cuối ⇒ 404.
	r.HandleMethodNotAllowed = true
	r.RedirectTrailingSlash = false
	r.UseRawPath = true
	kiemSong(r, pool)
	googleClientID := strings.TrimSpace(os.Getenv("BANHCUON_GOOGLE_CLIENT_ID"))
	googleVerifier := google.New(googleClientID, google.Options{})
	khachService := khach.NewService(pool, taikhoan.SMTPFromEnv()).WithOrigin(os.Getenv("BANHCUON_ORIGIN")).WithGoogle(googleClientID, googleVerifier)
	khach.LookupRoute(r, khachService)
	r.Use(middleware.GanNguoi(auth))
	tongquan.Routes(r, tongquan.NewService(pool))
	tongket.Routes(r, tongket.NewService(pool))
	menu.Routes(r, menu.NewService(pool).WithFileDir(os.Getenv("BANHCUON_FILE_DIR")))
	qr.Routes(r, qr.NewService(pool))
	giaService := gia.NewService(pool)
	gia.Routes(r, giaService)
	var config troly.CauHinh
	if len(chat) > 0 {
		config = chat[0]
	}
	var nha troly.NhaCungCap
	if config.NhaCungCap == "gia" {
		nha = troly.MoiNhaGiaMacDinh()
	}
	troly.Routes(r, troly.MoiLop(pool, config, nha), giaService, troly.MoiNguonNoiBo(pool))
	ban.Routes(r, ban.NewService(pool))
	phien.Routes(r, phien.NewService(pool))
	nguoi.Routes(r, nguoi.NewService(pool))
	nhanvien.Routes(r, nhanvien.NewService(pool))
	taikhoan.Routes(r, taikhoan.NewService(pool, taikhoan.SMTPFromEnv()).WithGoogle(googleClientID, googleVerifier))
	khach.Routes(r, khachService)
	yeuthich.Routes(r, yeuthich.NewService(pool))
	tratruoc.Routes(r, tratruoc.NewService(pool))
	hoadon.Routes(r, hoadon.NewService(pool))
	ket.Routes(r, ket.NewService(pool))
	khoanchi.Routes(r, khoanchi.NewService(pool))
	nguyenlieu.Routes(r, nguyenlieu.NewService(pool))
	danhmuc.Routes(r, danhmuc.NewService(pool))
	combo.Routes(r, combo.NewService(pool).WithFileDir(os.Getenv("BANHCUON_FILE_DIR")))
	giaoviec.Routes(r, giaoviec.NewService(pool))
	hoptin.Routes(r, hoptin.NewService(pool))
	baonghi.Routes(r, baonghi.NewService(pool))
	tingioden.Routes(r, tingioden.NewService(pool))
	thoitiet.Routes(r, thoitiet.NewService(pool))
	nhacnhanh.Routes(r, nhacnhanh.NewService(pool))
	ghinhanh.Routes(r, ghinhanh.NewService(pool).WithFileDir(os.Getenv("BANHCUON_FILE_DIR")))
	baihoc.Routes(r, baihoc.NewService(pool))
	dinhky.Routes(r, dinhky.NewService(pool))
	nomoi.Routes(r, nomoi.NewService(pool))
	tiencong.Routes(r, tiencong.NewService(pool))
	nhanxet.Routes(r, nhanxet.NewService(pool))
	nhipngay.Routes(r, nhipngay.NewService(pool))
	chamcong.Routes(r, chamcong.NewService(pool))
	daotao.Routes(r, daotao.NewService(pool, os.Getenv("BANHCUON_FILE_DIR")))
	sanxuat.Routes(r, sanxuat.NewService(pool).WithRealtime(b))
	don.Routes(r, don.NewService(pool, b).WithBoGioBan(boGioBan))
	nhandon.Routes(r, nhandon.NewService(pool, b))
	r.NoMethod(func(c *gin.Context) {
		if c.Request.Method != http.MethodHead {
			return
		}
		// NoMethod chỉ chuyển HEAD khi Gin tìm thấy đường GET tương ứng.
		for _, method := range strings.Split(c.Writer.Header().Get("Allow"), ",") {
			if strings.TrimSpace(method) != http.MethodGet {
				continue
			}
			c.Writer.Header().Del("Allow")
			c.Request = c.Request.WithContext(realtime.HeadContext(c.Request.Context()))
			c.Request.Method = http.MethodGet
			// Dựng context mới vì HandleContext đặt lại Writer, làm mất lớp bỏ thân.
			c.Status(http.StatusOK)
			r.ServeHTTP(headWriter{ResponseWriter: c.Writer}, c.Request)
			c.Request.Method = http.MethodHead
			return
		}
	})
	return r
}

// headWriter giữ status và header của GET, chỉ bỏ phần thân của HEAD.
type headWriter struct{ gin.ResponseWriter }

func (w headWriter) Write(b []byte) (int, error) {
	w.WriteHeaderNow()
	return len(b), nil
}

func (w headWriter) WriteString(s string) (int, error) {
	w.WriteHeaderNow()
	return len(s), nil
}
