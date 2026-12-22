-- name: Doc :one
SELECT jsonb_build_object('sale_date', $1::text, 'read_at', now(),
  'sessions', coalesce((SELECT jsonb_agg(x.o ORDER BY x.id) FROM (
    SELECT ts.id, jsonb_build_object('table_session_id', ts.id,
      'tables', coalesce((SELECT jsonb_agg(d.label ORDER BY d.id) FROM table_session_member m JOIN dining_table d ON d.id = m.dining_table_id
        WHERE m.table_session_id = ts.id), '[]'::jsonb),
      'opened_at', ts.created_at,
      'closed_at', (SELECT b.booked_at FROM bill b WHERE b.table_session_id = ts.id AND ts.is_closed),
      'ratings', sr.ds, 'notes', sn.ds) AS o
    FROM table_session ts
    CROSS JOIN LATERAL (SELECT coalesce(jsonb_agg(jsonb_build_object('table_session_rating_id', r.id, 'stars', r.stars,
        'created_at', r.created_at, 'hidden_at', r.hidden_at, 'hidden_by_person_id', r.hidden_by_person_id,
        'hidden_reason', r.hidden_reason) ORDER BY r.id), '[]'::jsonb) AS ds
      FROM table_session_rating r WHERE r.table_session_id = ts.id AND r.replaced_at IS NULL AND ($2::boolean OR r.hidden_at IS NULL)) sr
    CROSS JOIN LATERAL (SELECT coalesce(jsonb_agg(jsonb_build_object('table_session_note_id', n.id, 'table_session_id', n.table_session_id,
        'person_id', n.person_id, 'person_name', p.display_name, 'body', n.body, 'created_at', n.created_at,
        'hidden_at', n.hidden_at, 'hidden_by_person_id', n.hidden_by_person_id, 'hidden_reason', n.hidden_reason) ORDER BY n.id), '[]'::jsonb) AS ds
      FROM table_session_note n JOIN person p ON p.id = n.person_id
      WHERE n.table_session_id = ts.id AND ($2::boolean OR n.hidden_at IS NULL)) sn
    WHERE ts.created_at >= $1::text::date AND ts.created_at < $1::text::date + 1
      AND (sr.ds <> '[]'::jsonb OR sn.ds <> '[]'::jsonb)) x), '[]'::jsonb))::jsonb AS result;
