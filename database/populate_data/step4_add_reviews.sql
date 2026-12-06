BEGIN;

INSERT INTO review (user_id, game_id, rating, review_text, review_date)
SELECT l.user_id, l.game_id, seed.rating, seed.review_text, seed.reviewed_at
FROM (VALUES
    ('pixelpilot', 'Orbit Breaker', 4, 'The controls made the arcade missions fun to replay.', TIMESTAMP '2026-10-19 12:00'),
    ('cozyplayer', 'Mosswood Valley', 5, 'I liked exploring the valley between farming tasks.', TIMESTAMP '2026-10-26 15:00'),
    ('questkeeper', 'Lantern Trails', 4, 'The light puzzles were easy to learn.', TIMESTAMP '2026-10-22 12:00'),
    ('rapidframe', 'Redline Circuit', 5, 'I kept replaying the coastal time trial.', TIMESTAMP '2026-10-24 12:00'),
    ('levelscout', 'Harbor League', 3, 'The matches were fun but needed more teams.', TIMESTAMP '2026-10-25 12:00'),
    ('mapmaker', 'Ashen Compass', 5, 'Each island felt different to explore.', TIMESTAMP '2026-10-27 12:00'),
    ('nightowl', 'Below the Station', 4, 'The sound made the empty station feel tense.', TIMESTAMP '2026-10-27 21:00'),
    ('savepoint', 'After the Thaw', 3, 'Finding supplies was fun but the opening was slow.', TIMESTAMP '2026-10-28 16:00')
) AS seed(username, title, rating, review_text, reviewed_at)
JOIN users AS u ON u.username = seed.username
JOIN game AS g ON g.title = seed.title
JOIN library AS l ON l.user_id = u.user_id AND l.game_id = g.game_id;

COMMIT;
