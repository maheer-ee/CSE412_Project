BEGIN;

INSERT INTO purchase (user_id, game_id, purchase_date, price_at_purchase, status)
SELECT u.user_id, g.game_id, seed.purchased_at, seed.price_paid, seed.status
FROM (VALUES
    ('pixelpilot', 'Orbit Breaker', TIMESTAMP '2026-10-12 14:00', 14.99, 'Completed'),
    ('pixelpilot', 'Clockwork Heist', TIMESTAMP '2026-10-15 17:30', 24.99, 'Completed'),
    ('questkeeper', 'Lantern Trails', TIMESTAMP '2026-10-18 11:00', 0.00, 'Completed'),
    ('cozyplayer', 'Mosswood Valley', TIMESTAMP '2026-10-20 09:00', 14.99, 'Completed'),
    ('rapidframe', 'Redline Circuit', TIMESTAMP '2026-10-21 13:00', 29.99, 'Completed'),
    ('levelscout', 'Harbor League', TIMESTAMP '2026-10-21 16:00', 19.99, 'Completed'),
    ('mapmaker', 'Ashen Compass', TIMESTAMP '2026-10-22 12:00', 34.99, 'Completed'),
    ('nightowl', 'Below the Station', TIMESTAMP '2026-10-23 20:00', 17.99, 'Completed'),
    ('gridrunner', 'Border Signals', TIMESTAMP '2026-10-24 15:00', 22.99, 'Completed'),
    ('savepoint', 'After the Thaw', TIMESTAMP '2026-10-25 14:00', 21.99, 'Completed'),
    ('arcadeace', 'Orbit Breaker', TIMESTAMP '2026-10-26 13:00', 19.99, 'Pending'),
    ('questkeeper', 'Clockwork Heist', TIMESTAMP '2026-10-26 16:00', 24.99, 'Cancelled')
) AS seed(username, title, purchased_at, price_paid, status)
JOIN users AS u ON u.username = seed.username
JOIN game AS g ON g.title = seed.title;

-- Add completed purchases to the library.
INSERT INTO library (user_id, game_id, date_added, playtime_hours, last_played)
SELECT p.user_id, p.game_id, p.purchase_date, seed.hours, seed.last_played
FROM (VALUES
    ('pixelpilot', 'Orbit Breaker', 8.5, TIMESTAMP '2026-10-18 19:00'),
    ('pixelpilot', 'Clockwork Heist', 0.0, NULL),
    ('questkeeper', 'Lantern Trails', 2.0, TIMESTAMP '2026-10-21 14:00'),
    ('cozyplayer', 'Mosswood Valley', 11.5, TIMESTAMP '2026-10-25 16:30'),
    ('rapidframe', 'Redline Circuit', 6.5, TIMESTAMP '2026-10-23 17:00'),
    ('levelscout', 'Harbor League', 3.0, TIMESTAMP '2026-10-24 14:00'),
    ('mapmaker', 'Ashen Compass', 9.0, TIMESTAMP '2026-10-26 18:00'),
    ('nightowl', 'Below the Station', 5.5, TIMESTAMP '2026-10-26 21:00'),
    ('gridrunner', 'Border Signals', 7.0, TIMESTAMP '2026-10-27 15:00'),
    ('savepoint', 'After the Thaw', 2.5, TIMESTAMP '2026-10-27 17:00')
) AS seed(username, title, hours, last_played)
JOIN users AS u ON u.username = seed.username
JOIN game AS g ON g.title = seed.title
JOIN purchase AS p ON p.user_id = u.user_id AND p.game_id = g.game_id
WHERE p.status = 'Completed';

COMMIT;
