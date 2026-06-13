CREATE TABLE app_profile (
    id              INT PRIMARY KEY,
    display_name    VARCHAR(255) NOT NULL DEFAULT 'Admin',
    avatar_data_url TEXT,
    CONSTRAINT chk_app_profile_single CHECK (id = 1)
);

INSERT INTO app_profile (id, display_name) VALUES (1, 'Admin');
