CREATE TABLE crud.tbl_user
(
    id       SERIAL PRIMARY KEY,
    name     VARCHAR(100) NOT NULL,
    lastname VARCHAR(100) NOT NULL,
    dni      VARCHAR(20) NOT NULL UNIQUE,
    password TEXT NOT NULL,
    email    VARCHAR(150) NOT NULL UNIQUE,
    status   BOOLEAN NOT NULL DEFAULT TRUE
);