ALTER TABLE public.sermon_themes ADD COLUMN display_order integer NOT NULL DEFAULT 0;

WITH ordered AS (
  SELECT id, (row_number() OVER (ORDER BY theme, created_at, id) - 1) AS position
  FROM public.sermon_themes
)
UPDATE public.sermon_themes AS theme
SET display_order = ordered.position
FROM ordered
WHERE ordered.id = theme.id;

ALTER TABLE public.sermon_themes
  ADD CONSTRAINT sermon_themes_display_order_range
  CHECK (display_order BETWEEN 0 AND 100000);