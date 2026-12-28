-- name: BoDaLam :execrows
UPDATE recurring_task_completion SET voided_at = now(), voided_by_person_id = actor_person_id()
WHERE id = $2 AND recurring_task_id = $1 AND voided_at IS NULL;
