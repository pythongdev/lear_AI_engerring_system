-- name: SuaBai :exec
UPDATE training_lesson SET section_code = $2, name = $3, steps = $4, pass_criteria = $5, common_mistakes = $6, youtube_code = $7 WHERE id = $1;
