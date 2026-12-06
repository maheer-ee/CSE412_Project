CREATE TABLE game_developer (
    game_id INT NOT NULL REFERENCES game(game_id),
    developer_id INT NOT NULL REFERENCES developer(developer_id),
    PRIMARY KEY (game_id, developer_id)
);

CREATE TABLE game_genre (
    game_id INT NOT NULL REFERENCES game(game_id),
    genre_id INT NOT NULL REFERENCES genre(genre_id),
    PRIMARY KEY (game_id, genre_id)
);
