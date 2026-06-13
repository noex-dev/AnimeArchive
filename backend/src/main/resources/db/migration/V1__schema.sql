CREATE TABLE media_entry (
    id                BIGSERIAL PRIMARY KEY,
    category          VARCHAR(16)  NOT NULL CHECK (category IN ('Anime', 'Film', 'OVA')),
    title             VARCHAR(512) NOT NULL,
    list_year         INT          NOT NULL,
    entry_date        DATE         NOT NULL,
    rating            VARCHAR(16)  NOT NULL CHECK (rating IN
                          ('schlecht', 'mittel', 'mittel+', 'gut', 'gut+',
                           'sehr gut', 'sehr gut+', 'legendär')),
    description       TEXT         NOT NULL,
    image_url         TEXT         NOT NULL,
    overall_number    INT          NOT NULL,
    year_number       INT          NOT NULL,
    episodes          INT,
    seasons           INT,
    continuation      VARCHAR(32)  CHECK (continuation IN
                          ('abgeschlossen', 'angekündigt', 'kein Datum',
                           'keine Fortsetzung', 'unbekannt')),
    continuation_date VARCHAR(255),
    CONSTRAINT uq_media_entry_cat_year_title UNIQUE (category, list_year, title)
);

CREATE INDEX idx_media_entry_cat_year ON media_entry (category, list_year);
