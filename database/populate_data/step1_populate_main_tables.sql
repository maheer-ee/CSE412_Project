BEGIN;

INSERT INTO users (username, email, password)
VALUES
    ('pixelpilot', 'pixelpilot@example.com', 'demo-only-placeholder'),
    ('questkeeper', 'questkeeper@example.com', 'demo-only-placeholder'),
    ('cozyplayer', 'cozyplayer@example.com', 'demo-only-placeholder'),
    ('rapidframe', 'rapidframe@example.com', 'demo-only-placeholder'),
    ('levelscout', 'levelscout@example.com', 'demo-only-placeholder'),
    ('mapmaker', 'mapmaker@example.com', 'demo-only-placeholder'),
    ('nightowl', 'nightowl@example.com', 'demo-only-placeholder'),
    ('gridrunner', 'gridrunner@example.com', 'demo-only-placeholder'),
    ('savepoint', 'savepoint@example.com', 'demo-only-placeholder'),
    ('arcadeace', 'arcadeace@example.com', 'demo-only-placeholder');

INSERT INTO game (title, description, price, release_date)
VALUES
    ('Orbit Breaker', 'An arcade space combat game.', 19.99, '2024-05-16'),
    ('Mosswood Valley', 'A farming and exploration game.', 14.99, '2023-09-21'),
    ('Clockwork Heist', 'A stealth game built around timed puzzles.', 24.99, '2025-02-13'),
    ('Lantern Trails', 'A free exploration game with light-based puzzles.', 0.00, '2025-08-07'),
    ('Redline Circuit', 'A street racing game with time trials.', 29.99, '2025-10-03'),
    ('Harbor League', 'An arcade soccer game.', 19.99, '2024-08-23'),
    ('Ashen Compass', 'A role-playing game set on a chain of islands.', 34.99, '2025-04-11'),
    ('Border Signals', 'A turn-based strategy game about securing supply routes.', 22.99, '2024-11-08'),
    ('Below the Station', 'A horror game set in an abandoned research station.', 17.99, '2025-09-19'),
    ('After the Thaw', 'A survival game set in a remote mountain town.', 21.99, '2026-03-06');

INSERT INTO developer (name)
VALUES
    ('Northstar Games'),
    ('Fernlight Studio'),
    ('Copper Key Interactive'),
    ('Paper Lantern Games'),
    ('Apex Track Studio'),
    ('Breakwater Games'),
    ('Cinder Map Studio'),
    ('Signal Forge'),
    ('Night Platform'),
    ('Snowline Interactive');

INSERT INTO genre (name)
VALUES
    ('Action'), ('Adventure'), ('Puzzle'), ('Simulation'), ('Racing'),
    ('Sports'), ('Role-Playing'), ('Strategy'), ('Horror'), ('Survival');

COMMIT;
