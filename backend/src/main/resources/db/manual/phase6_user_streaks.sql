ALTER TABLE users
    ADD COLUMN IF NOT EXISTS current_streak integer NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS longest_streak integer NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS last_activity_date date;

WITH activity_dates AS (
    SELECT DISTINCT
        user_id,
        (COALESCE(submitted_at, created_at) AT TIME ZONE 'UTC')::date AS activity_date
    FROM quiz_attempts
    WHERE completed = true
),
numbered_dates AS (
    SELECT
        user_id,
        activity_date,
        activity_date - ROW_NUMBER() OVER (
            PARTITION BY user_id ORDER BY activity_date
        )::integer AS streak_group
    FROM activity_dates
),
streak_groups AS (
    SELECT
        user_id,
        MAX(activity_date) AS end_date,
        COUNT(*)::integer AS streak_length
    FROM numbered_dates
    GROUP BY user_id, streak_group
),
user_streaks AS (
    SELECT
        user_id,
        MAX(end_date) AS last_activity_date,
        MAX(streak_length) AS longest_streak
    FROM streak_groups
    GROUP BY user_id
),
latest_streaks AS (
    SELECT DISTINCT ON (user_id)
        user_id,
        streak_length AS current_streak
    FROM streak_groups
    ORDER BY user_id, end_date DESC
)
UPDATE users u
SET current_streak = latest_streaks.current_streak,
    longest_streak = user_streaks.longest_streak,
    last_activity_date = user_streaks.last_activity_date
FROM user_streaks
JOIN latest_streaks USING (user_id)
WHERE u.id = user_streaks.user_id
  AND u.last_activity_date IS NULL;
