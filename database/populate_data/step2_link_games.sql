BEGIN;

INSERT INTO game_developer (game_id, developer_id)
SELECT g.game_id, d.developer_id
FROM (VALUES
    ('Orbit Breaker', 'Northstar Games'),
    ('Mosswood Valley', 'Fernlight Studio'),
    ('Clockwork Heist', 'Copper Key Interactive'),
    ('Clockwork Heist', 'Northstar Games'),
    ('Lantern Trails', 'Paper Lantern Games'),
    ('Redline Circuit', 'Apex Track Studio'),
    ('Harbor League', 'Breakwater Games'),
    ('Ashen Compass', 'Cinder Map Studio'),
    ('Border Signals', 'Signal Forge'),
    ('Below the Station', 'Night Platform'),
    ('After the Thaw', 'Snowline Interactive')
) AS seed(title, developer_name)
JOIN game AS g ON g.title = seed.title
JOIN developer AS d ON d.name = seed.developer_name;

INSERT INTO game_genre (game_id, genre_id)
SELECT g.game_id, ge.genre_id
FROM (VALUES
    ('Orbit Breaker', 'Action'),
    ('Mosswood Valley', 'Simulation'),
    ('Clockwork Heist', 'Puzzle'),
    ('Clockwork Heist', 'Action'),
    ('Lantern Trails', 'Adventure'),
    ('Redline Circuit', 'Racing'),
    ('Harbor League', 'Sports'),
    ('Ashen Compass', 'Role-Playing'),
    ('Border Signals', 'Strategy'),
    ('Below the Station', 'Horror'),
    ('After the Thaw', 'Survival')
) AS seed(title, genre_name)
JOIN game AS g ON g.title = seed.title
JOIN genre AS ge ON ge.name = seed.genre_name;

COMMIT;
