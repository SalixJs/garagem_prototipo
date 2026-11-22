-- MySQL 8.0.16+. Instalação nova; não altera tabelas existentes.
CREATE DATABASE IF NOT EXISTS garagem2 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE garagem2;

CREATE TABLE IF NOT EXISTS users (
    id_user BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(150) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    city VARCHAR(100),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enthusiast (
    id_enthusiast BIGINT UNSIGNED PRIMARY KEY,
    CONSTRAINT fk_enthusiast_user
        FOREIGN KEY (id_enthusiast) REFERENCES users(id_user)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS preferences (
    id_preference BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `language` VARCHAR(35) NOT NULL DEFAULT 'pt-BR',
    font_size SMALLINT UNSIGNED NOT NULL DEFAULT 16,
    color VARCHAR(30),
    source VARCHAR(50) COMMENT 'Nome da fonte tipografica',
    fk_user BIGINT UNSIGNED NOT NULL UNIQUE,
    CONSTRAINT chk_preferences_font_size CHECK (font_size > 0),
    CONSTRAINT fk_preferences_user
        FOREIGN KEY (fk_user) REFERENCES users(id_user)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS guides (
    id_guide BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    estimated_cost DECIMAL(12,2),
    requires_regularization BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_guides_cost CHECK (estimated_cost >= 0),
    CONSTRAINT chk_guides_regularization
        CHECK (requires_regularization IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS accesses (
    fk_user BIGINT UNSIGNED NOT NULL,
    fk_guide BIGINT UNSIGNED NOT NULL,
    accessed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (fk_user, fk_guide),
    CONSTRAINT fk_accesses_user
        FOREIGN KEY (fk_user) REFERENCES users(id_user)
        ON DELETE CASCADE,
    CONSTRAINT fk_accesses_guide
        FOREIGN KEY (fk_guide) REFERENCES guides(id_guide)
        ON DELETE CASCADE,
    INDEX idx_accesses_recent (fk_user, accessed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS workshop_owners (
    id_owner BIGINT UNSIGNED PRIMARY KEY,
    phone VARCHAR(20) COMMENT 'Contato privado do responsavel',
    CONSTRAINT fk_workshop_owners_user
        FOREIGN KEY (id_owner) REFERENCES users(id_user)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS workshops (
    id_workshop BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    trade_name VARCHAR(150) NOT NULL,
    legal_name VARCHAR(150) NOT NULL,
    cnpj CHAR(14) NOT NULL UNIQUE COMMENT 'Sem pontuacao; validar no Java',
    description TEXT,
    logo VARCHAR(512),
    opening_hours VARCHAR(255),
    public_phone VARCHAR(20) COMMENT 'Contato comercial para divulgacao',
    postal_code CHAR(8) NOT NULL,
    street VARCHAR(150) NOT NULL,
    address_number VARCHAR(10) NOT NULL,
    complement VARCHAR(100),
    neighborhood VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state_code CHAR(2) NOT NULL,
    fk_owner BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_workshops_owner
        FOREIGN KEY (fk_owner) REFERENCES workshop_owners(id_owner)
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reviews (
    id_review BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    stars TINYINT UNSIGNED NOT NULL,
    description TEXT,
    fk_enthusiast BIGINT UNSIGNED NOT NULL,
    fk_workshop BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_reviews_author_workshop UNIQUE (fk_enthusiast, fk_workshop),
    CONSTRAINT chk_reviews_stars CHECK (stars BETWEEN 1 AND 5),
    CONSTRAINT fk_reviews_enthusiast
        FOREIGN KEY (fk_enthusiast) REFERENCES enthusiast(id_enthusiast)
        ON DELETE CASCADE,
    CONSTRAINT fk_reviews_workshop
        FOREIGN KEY (fk_workshop) REFERENCES workshops(id_workshop)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS services (
    id_service BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS workshop_services (
    fk_workshop BIGINT UNSIGNED NOT NULL,
    fk_service BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (fk_workshop, fk_service),
    CONSTRAINT fk_workshop_services_workshop
        FOREIGN KEY (fk_workshop) REFERENCES workshops(id_workshop)
        ON DELETE CASCADE,
    CONSTRAINT fk_workshop_services_service
        FOREIGN KEY (fk_service) REFERENCES services(id_service)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS photos (
    id_photo BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    image_path VARCHAR(512) NOT NULL COMMENT 'Chave ou caminho; nao salvar token de acesso',
    fk_workshop BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_photos_workshop
        FOREIGN KEY (fk_workshop) REFERENCES workshops(id_workshop)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS legalizations (
    id_legalization BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    last_reviewed_on DATE NOT NULL,
    fk_guide BIGINT UNSIGNED NOT NULL,
    CONSTRAINT fk_legalizations_guide
        FOREIGN KEY (fk_guide) REFERENCES guides(id_guide)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS steps (
    id_step BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    step_number SMALLINT UNSIGNED NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    required_documents TEXT COMMENT 'Lista de documentos exigidos; nao arquivos pessoais',
    estimated_cost DECIMAL(12,2),
    fk_legalization BIGINT UNSIGNED NOT NULL,
    CONSTRAINT uq_steps_order UNIQUE (fk_legalization, step_number),
    CONSTRAINT chk_steps_number CHECK (step_number > 0),
    CONSTRAINT chk_steps_cost CHECK (estimated_cost >= 0),
    CONSTRAINT fk_steps_legalization
        FOREIGN KEY (fk_legalization) REFERENCES legalizations(id_legalization)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sources (
    id_source BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(150) NOT NULL,
    organization VARCHAR(150),
    reference TEXT NOT NULL,
    consulted_on DATE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS step_sources (
    fk_step BIGINT UNSIGNED NOT NULL,
    fk_source BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (fk_step, fk_source),
    CONSTRAINT fk_step_sources_step
        FOREIGN KEY (fk_step) REFERENCES steps(id_step)
        ON DELETE CASCADE,
    CONSTRAINT fk_step_sources_source
        FOREIGN KEY (fk_source) REFERENCES sources(id_source)
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
