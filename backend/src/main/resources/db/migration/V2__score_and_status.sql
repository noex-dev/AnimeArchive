ALTER TABLE media_entry ADD COLUMN score INT;

UPDATE media_entry SET score = CASE rating
    WHEN 'schlecht'  THEN 3
    WHEN 'mittel'    THEN 4
    WHEN 'mittel+'   THEN 5
    WHEN 'gut'       THEN 6
    WHEN 'gut+'      THEN 7
    WHEN 'sehr gut'  THEN 8
    WHEN 'sehr gut+' THEN 9
    WHEN 'legendär'  THEN 10
    ELSE 6
END;

ALTER TABLE media_entry ALTER COLUMN score SET NOT NULL;
ALTER TABLE media_entry ADD CONSTRAINT chk_media_entry_score CHECK (score BETWEEN 1 AND 10);
ALTER TABLE media_entry DROP COLUMN rating;

ALTER TABLE media_entry ADD COLUMN status VARCHAR(16);

UPDATE media_entry SET status = CASE continuation
    WHEN 'abgeschlossen'     THEN 'Finished'
    WHEN 'angekündigt'       THEN 'Announced'
    WHEN 'kein Datum'        THEN 'Announced'
    WHEN 'keine Fortsetzung' THEN 'Cancelled'
    WHEN 'unbekannt'         THEN 'Unknown'
    ELSE NULL
END;

ALTER TABLE media_entry ADD CONSTRAINT chk_media_entry_status
    CHECK (status IS NULL OR status IN ('Finished', 'Ongoing', 'Announced', 'Cancelled', 'Unknown'));

ALTER TABLE media_entry RENAME COLUMN continuation_date TO continuation_note;
ALTER TABLE media_entry DROP COLUMN continuation;
