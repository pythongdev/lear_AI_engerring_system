package middleware

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"log"
	"net/http"
	"runtime/debug"
	"time"

	"banhcuon/be/internal/apierr"
	"github.com/gin-gonic/gin"
)

type khoaNhatKy struct{}

// NhatKy gắn mã cho từng request (header X-Request-Id của lời đáp) và ghi một dòng khi xong. Chỉ ghi mẫu
// đường (/ban/:ma), không ghi đường thật, query, thân hay cookie: mã QR, số điện thoại và phiên đăng nhập
// không vào nhật ký (ADR-177). Mã do server sinh, không nhận từ client. boQua là các mẫu không ghi khi đạt.
func NhatKy(boQua ...string) gin.HandlerFunc {
	im := make(map[string]bool, len(boQua))
	for _, mau := range boQua {
		im[mau] = true
	}
	return func(c *gin.Context) {
		// HEAD được router phục vụ lại như GET (QC-12) nên đi qua đây hai lần: lần trong biết mẫu, lần ngoài ghi.
		if mauTrong, ok := c.Request.Context().Value(khoaNhatKy{}).(*string); ok {
			*mauTrong = c.FullPath()
			c.Next()
			return
		}
		mau := c.FullPath()
		c.Request = c.Request.WithContext(context.WithValue(c.Request.Context(), khoaNhatKy{}, &mau))
		ma := maRequest()
		c.Header(apierr.HeaderMaRequest, ma)
		phuongThuc, batDau := c.Request.Method, time.Now()
		defer func() {
			status := c.Writer.Status()
			if im[mau] && status < http.StatusBadRequest {
				return
			}
			if mau == "" {
				mau = "(không khớp đường nào)"
			}
			log.Printf("request %s %s %s %d %s", ma, phuongThuc, mau, status, time.Since(batDau).Round(time.Millisecond))
		}()
		c.Next()
	}
}

// BatPanic đổi panic của handler thành internal_error và ghi vết. Đã gửi dở lời đáp thì không sửa được nữa:
// cắt kết nối để client biết là hỏng, không nhận một thân cụt như thể đủ. Giao dịch đã tự lùi bằng defer.
func BatPanic() gin.HandlerFunc {
	return func(c *gin.Context) {
		defer func() {
			loi := recover()
			if loi == nil {
				return
			}
			if loi == http.ErrAbortHandler {
				panic(loi)
			}
			log.Printf("panic, request %s: %v\n%s", c.Writer.Header().Get(apierr.HeaderMaRequest), loi, debug.Stack())
			c.Abort()
			if c.Writer.Written() {
				panic(http.ErrAbortHandler)
			}
			apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInternalError})
		}()
		c.Next()
	}
}

func maRequest() string {
	var b [8]byte
	_, _ = rand.Read(b[:])
	return hex.EncodeToString(b[:])
}
