package middleware

import (
	"mime"
	"net/http"

	"github.com/gin-gonic/gin"
)

// ThanToiDa là kích thước tối đa của thân không phải multipart (T-431). Thân hợp lệ lớn nhất hôm nay
// (lượt chat, đơn nhiều dòng) nhỏ hơn nhiều lần; vượt thì bộ đọc JSON lỗi ⇒ invalid_request.
const ThanToiDa = 64 << 10

// GioiHanThan bọc thân request bằng http.MaxBytesReader, trừ multipart/form-data: các cửa tải tệp
// tự đặt giới hạn riêng (ảnh 6 MiB, video 101 MiB) và một giới hạn ngoài nhỏ hơn sẽ thắng chúng.
func GioiHanThan(n int64) gin.HandlerFunc {
	return func(c *gin.Context) {
		if c.Request.Body != nil {
			mt, _, _ := mime.ParseMediaType(c.GetHeader("Content-Type"))
			if mt != "multipart/form-data" {
				c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, n)
			}
		}
		c.Next()
	}
}
