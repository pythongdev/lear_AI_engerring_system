-- name: CuaToi :one
SELECT jsonb_build_object('sale_date', $1::text, 'read_at', now(),
  'notes', coalesce((SELECT jsonb_agg(jsonb_build_object('table_session_note_id', n.id, 'table_session_id', n.table_session_id,
      'tables', coalesce((SELECT jsonb_agg(d.label ORDER BY d.id) FROM table_session_member m JOIN dining_table d ON d.id = m.dining_table_id
        WHERE m.table_session_id = n.table_session_id), '[]'::jsonb),
      'body', n.body, 'created_at', n.created_at) ORDER BY n.id)
    FROM table_session_note n JOIN table_session ts ON ts.id = n.table_session_id
    WHERE n.person_id = $2 AND n.hidden_at IS NULL
      AND ts.created_at >= $1::text::date AND ts.created_at < $1::text::date + 1), '[]'::jsonb))::jsonb AS result;
