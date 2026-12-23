package main

import (
	"context"
	"fmt"
	"log"
	"net"
	"net/http"
	"time"

	"banhcuon/be/internal/apierr"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

const duongKiemSong = "/healthz"

// Docker chờ 10 giây sau SIGTERM rồi mới giết: hạn tắt êm phải ngắn hơn. Giao dịch dài nhất là 5 giây.
const hanTatEm = 8 * time.Second

// newServer không đặt WriteTimeout hay ReadTimeout: chúng cắt luồng realtime và việc tải video (ADR-177).
func newServer(h http.Handler) *http.Server {
	return &http.Server{Handler: h, ReadHeaderTimeout: 10 * time.Second, IdleTimeout: 2 * time.Minute}
}

// phucVu chạy tới khi ctx huỷ, rồi thôi nhận kết nối mới và chờ request đang chạy xong trong hạn.
// Trả nil khi mọi request xong; quá hạn thì cắt phần còn lại và trả lỗi.
func phucVu(ctx context.Context, server *http.Server, ln net.Listener, han time.Duration) error {
	loi := make(chan error, 1)
	go func() { loi <- server.Serve(ln) }()
	select {
	case err := <-loi:
		return err
	case <-ctx.Done():
	}
	log.Print("nhận lệnh tắt: thôi nhận kết nối mới, chờ request đang chạy")
	tat, huy := context.WithTimeout(context.Background(), han)
	defer huy()
	if err := server.Shutdown(tat); err != nil {
		_ = server.Close()
		return fmt.Errorf("tắt: quá %s còn request chưa xong, đã cắt: %w", han, err)
	}
	return nil
}

// kiemSong trả 200 khi tiến trình còn đáp và database còn trả lời; không cần đăng nhập, không lộ gì thêm.
func kiemSong(r *gin.Engine, pool *pgxpool.Pool) {
	r.GET("/healthz", func(c *gin.Context) {
		ctx, huy := context.WithTimeout(c.Request.Context(), 2*time.Second)
		defer huy()
		if err := pool.Ping(ctx); err != nil {
			apierr.WriteError(c.Writer, err)
			return
		}
		apierr.JSON(c.Writer, http.StatusOK, gin.H{"status": "ok"})
	})
}
