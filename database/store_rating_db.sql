CREATE DATABASE IF NOT EXISTS store_rating_db;

USE store_rating_db;
SHOW DATABASES;

CREATE TABLE IF NOT EXISTS roles (
    role_id INT PRIMARY KEY AUTO_INCREMENT,
    role_name VARCHAR(30) NOT NULL UNIQUE
);
INSERT IGNORE INTO roles (role_name)
VALUES
('System Administrator'),
('Normal User'),
('Store Owner');
SELECT * FROM roles;

CREATE TABLE IF NOT EXISTS users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(60) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    address VARCHAR(400) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role_id INT NOT NULL,

    FOREIGN KEY (role_id)
    REFERENCES roles(role_id)
);
DESCRIBE users;

CREATE TABLE IF NOT EXISTS stores (
    store_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    address VARCHAR(400) NOT NULL,
    owner_id INT NOT NULL,

    FOREIGN KEY (owner_id)
    REFERENCES users(user_id)
);
DESCRIBE stores;

CREATE TABLE IF NOT EXISTS ratings (
    rating_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    store_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (store_id) REFERENCES stores(store_id),

    UNIQUE (user_id, store_id)
);
DESCRIBE ratings;
SHOW TABLES;
SELECT user, host, plugin
FROM mysql.user
WHERE user = 'root';

USE store_rating_db;

INSERT IGNORE INTO users (name, email, address, password, role_id)
VALUES (
    'System Administrator',
    'admin@gmail.com',
    'Admin Office',
    'Admin@123',
    1
);
DESCRIBE users;

SELECT user_id, name, email, role_id
FROM users
WHERE email = 'owner@gmail.com';

INSERT IGNORE INTO stores (name, email, address, owner_id)
VALUES (
    'ABC Retail Store',
    'abc@gmail.com',
    'Pune',
    3
);

SELECT * FROM stores;