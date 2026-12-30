-- KEY SHARE, cùng mức với khoá ngoại của lượt đặt món: chờ GanTram (FOR UPDATE) nhưng không khoá chéo với khách đang đặt.
-- Khoá thành phần sắp gắn vào món và đọc nó có nhận nhân, có trạm chưa; không có dòng ⇒ menu_component_not_found.
-- name: KhoaThanhPhanDungLai :one
SELECT c.takes_filling, EXISTS (SELECT 1 FROM menu_component_station s WHERE s.menu_component_id = c.id) AS co_tram
FROM menu_component c WHERE c.id = $1 FOR KEY SHARE OF c;
