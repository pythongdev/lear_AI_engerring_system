-- name: ThemHoaDon :one
INSERT INTO bill (table_session_id, sales_order_id, due_vnd, cash_vnd, transfer_vnd,
 prepaid_cash_vnd, prepaid_transfer_vnd, debt_vnd, debtor_name, booked_at, sale_date, debt_note, discount_vnd, discount_customer_name, paper_ledger_id, paper_entry_count, paper_position, paid_earlier_date)
VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$10::timestamptz::date,$11,$12,$13,$14,$15,$16,$17) RETURNING id;
