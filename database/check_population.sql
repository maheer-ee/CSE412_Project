-- Run after loading all four sample data files. In pgAdmin, run one query at a time
-- and capture the query and its Data Output grid.

-- Row counts
SELECT 'users' AS table_name, COUNT(*) AS row_count FROM users
UNION ALL SELECT 'game', COUNT(*) FROM game
UNION ALL SELECT 'developer', COUNT(*) FROM developer
UNION ALL SELECT 'genre', COUNT(*) FROM genre
UNION ALL SELECT 'game_developer', COUNT(*) FROM game_developer
UNION ALL SELECT 'game_genre', COUNT(*) FROM game_genre
UNION ALL SELECT 'purchase', COUNT(*) FROM purchase
UNION ALL SELECT 'library', COUNT(*) FROM library
UNION ALL SELECT 'review', COUNT(*) FROM review
ORDER BY table_name;

-- Game catalog
SELECT g.title, g.price,
       STRING_AGG(DISTINCT d.name, ', ' ORDER BY d.name) AS developers,
       STRING_AGG(DISTINCT ge.name, ', ' ORDER BY ge.name) AS genres
FROM game AS g
JOIN game_developer AS gd ON gd.game_id = g.game_id
JOIN developer AS d ON d.developer_id = gd.developer_id
JOIN game_genre AS gg ON gg.game_id = g.game_id
JOIN genre AS ge ON ge.genre_id = gg.genre_id
GROUP BY g.game_id
ORDER BY g.title;

-- Purchase history
SELECT u.username, g.title, p.status, p.price_at_purchase
FROM purchase AS p
JOIN users AS u ON u.user_id = p.user_id
JOIN game AS g ON g.game_id = p.game_id
ORDER BY p.purchase_date, p.purchase_id;

-- User libraries and reviews
SELECT u.username, g.title, l.playtime_hours, r.rating, r.review_text
FROM library AS l
JOIN users AS u ON u.user_id = l.user_id
JOIN game AS g ON g.game_id = l.game_id
LEFT JOIN review AS r ON r.user_id = l.user_id AND r.game_id = l.game_id
ORDER BY u.username, g.title;

-- Individual tables
SELECT user_id, username, email, role FROM users ORDER BY user_id;
SELECT * FROM game ORDER BY game_id;
SELECT * FROM developer ORDER BY developer_id;
SELECT * FROM genre ORDER BY genre_id;
SELECT * FROM game_developer ORDER BY game_id, developer_id;
SELECT * FROM game_genre ORDER BY game_id, genre_id;
SELECT * FROM purchase ORDER BY purchase_id;
SELECT * FROM library ORDER BY library_id;
SELECT * FROM review ORDER BY review_id;
