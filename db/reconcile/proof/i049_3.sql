-- kêu: I-049/3
-- Đơn đã chuyển vào bàn 9 mà vẫn nằm ở Cần gọi lại: quầy gọi cho khách đang ngồi trong quán.
INSERT INTO sales_order_callback (sales_order_id, cancel_kind_code) SELECT id, 'cancelled' FROM bc WHERE ten = 'don_vao_ban';
