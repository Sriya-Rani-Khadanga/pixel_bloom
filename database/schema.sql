-- PixelBloom MySQL Schema
CREATE DATABASE IF NOT EXISTS pixelbloom
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE pixelbloom;

CREATE TABLE IF NOT EXISTS flowers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(64) NOT NULL,
    description VARCHAR(500) NOT NULL,
    meaning VARCHAR(255) NOT NULL,
    flower_type VARCHAR(40) NOT NULL,
    color VARCHAR(40) NOT NULL,
    price DECIMAL(8, 2) NOT NULL,
    available BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_flowers_name UNIQUE (name),
    INDEX idx_flowers_available (available),
    INDEX idx_flowers_type (flower_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bouquets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    wrapping_style VARCHAR(40) NOT NULL,
    ribbon_color VARCHAR(40) NOT NULL,
    include_leaves BOOLEAN NOT NULL DEFAULT TRUE,
    include_sparkles BOOLEAN NOT NULL DEFAULT TRUE,
    total_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bouquet_flowers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    bouquet_id BIGINT NOT NULL,
    flower_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    position_x DOUBLE NOT NULL,
    position_y DOUBLE NOT NULL,
    rotation DOUBLE NOT NULL DEFAULT 0,
    CONSTRAINT fk_bf_bouquet FOREIGN KEY (bouquet_id) REFERENCES bouquets (id) ON DELETE CASCADE,
    CONSTRAINT fk_bf_flower FOREIGN KEY (flower_id) REFERENCES flowers (id),
    INDEX idx_bf_bouquet_id (bouquet_id),
    INDEX idx_bf_flower_id (flower_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS greeting_cards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recipient_name VARCHAR(80) NOT NULL,
    sender_name VARCHAR(80) NOT NULL,
    message VARCHAR(500) NOT NULL,
    template VARCHAR(50) NOT NULL,
    background_color VARCHAR(30) NOT NULL,
    border_style VARCHAR(30) DEFAULT 'PIXEL_LACE',
    font_style VARCHAR(30) DEFAULT 'COZY_SANS',
    decorations VARCHAR(120) DEFAULT 'HEARTS,SPARKLES',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS gifts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    unique_gift_code VARCHAR(32) NOT NULL,
    bouquet_id BIGINT NOT NULL,
    greeting_card_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_gifts_unique_code UNIQUE (unique_gift_code),
    CONSTRAINT uq_gifts_bouquet UNIQUE (bouquet_id),
    CONSTRAINT uq_gifts_card UNIQUE (greeting_card_id),
    CONSTRAINT fk_gifts_bouquet FOREIGN KEY (bouquet_id) REFERENCES bouquets (id),
    CONSTRAINT fk_gifts_card FOREIGN KEY (greeting_card_id) REFERENCES greeting_cards (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
