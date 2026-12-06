CREATE TABLE purchase (
    purchase_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(user_id),
    game_id INT NOT NULL REFERENCES game(game_id),
    purchase_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    price_at_purchase NUMERIC(6,2) NOT NULL CHECK (price_at_purchase >= 0),
    status VARCHAR(10) NOT NULL CHECK (status IN ('Completed', 'Pending', 'Cancelled'))
);

CREATE TABLE library (
    library_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(user_id),
    game_id INT NOT NULL REFERENCES game(game_id),
    date_added TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    playtime_hours NUMERIC(7,1) NOT NULL DEFAULT 0 CHECK (playtime_hours >= 0),
    last_played TIMESTAMP,
    UNIQUE (user_id, game_id)
);

CREATE TABLE review (
    review_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(user_id),
    game_id INT NOT NULL REFERENCES game(game_id),
    rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    review_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, game_id),
    FOREIGN KEY (user_id, game_id) REFERENCES library(user_id, game_id)
);
