-- TQ3-21 — I-054, ADR-182 điểm 5 · 6 · 8 · 10; mỗi tập phải rỗng.

-- @@ I-054/1 — khoản chi còn sống không đi đúng một đường vào lãi
SELECT id, theo_thang, theo_ngay, theo_luong FROM (
  SELECT e.id,
    (e.bill_month IS NOT NULL)::int AS theo_thang,
    (e.bill_month IS NULL AND (NOT c.tracks_supply OR e.expense_item_id IS NULL))::int AS theo_ngay,
    (c.tracks_supply AND e.expense_item_id IS NOT NULL)::int AS theo_luong
  FROM expense e JOIN expense_category c ON c.id = e.expense_category_id
  WHERE e.deleted_at IS NULL
) duong
WHERE theo_thang + theo_ngay + theo_luong <> 1

-- @@ I-054/2 — các phần theo ngày của một khoản chi cộng lại khác cả khoản, hoặc tháng hoá đơn không phải mùng 1
SELECT e.id, e.amount_vnd, e.bill_month, e.spread_days
FROM expense e
WHERE e.deleted_at IS NULL AND (extract(day FROM e.bill_month) <> 1
  OR (SELECT sum(div(e.amount_vnd::numeric * i, e.spread_days) - div(e.amount_vnd::numeric * (i - 1), e.spread_days))
      FROM generate_series(1, e.spread_days) i) IS DISTINCT FROM e.amount_vnd)

-- @@ I-054/3 — các phần theo ngày của một khoản thưởng cộng lại khác cả khoản
SELECT b.id, b.amount_vnd, b.spread_days
FROM holiday_bonus b
WHERE (SELECT sum(div(b.amount_vnd::numeric * i, b.spread_days) - div(b.amount_vnd::numeric * (i - 1), b.spread_days))
       FROM generate_series(1, b.spread_days) i) IS DISTINCT FROM b.amount_vnd
