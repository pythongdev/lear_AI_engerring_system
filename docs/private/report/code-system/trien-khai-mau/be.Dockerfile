# MẪU ĐỀ XUẤT (pha 5, T-109 chưa mở). Context build: gốc repo.
FROM golang:1.27.2-alpine AS build
WORKDIR /src
COPY be/go.mod be/go.sum ./
RUN go mod download
COPY be/ ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/ ./cmd/server ./cmd/khoitao-chu-quan && mkdir /files
# distroless/static có sẵn tzdata và chứng chỉ gốc: code gọi time.LoadLocation và gọi Google qua HTTPS.
FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/ /app/
# Volume mới lấy quyền của thư mục này; thiếu dòng này thì user nonroot không ghi được ảnh.
COPY --from=build --chown=nonroot:nonroot /files /files
EXPOSE 8080
ENTRYPOINT ["/app/server"]
