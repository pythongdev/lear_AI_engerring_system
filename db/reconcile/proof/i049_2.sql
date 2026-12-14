-- kêu: I-049/2
-- T-461: chủ lược đồ chèn thẳng một dòng gọi lại cho đơn tới lấy đã xong của ngày mẫu (vai ghi không có
-- INSERT; chỉ trigger chèn được, và chỉ khi đơn web vào cancelled).
INSERT INTO sales_order_callback (sales_order_id, cancel_kind_code)
VALUES ((SELECT id FROM bc WHERE ten = 'don_lay'), 'cancelled');
