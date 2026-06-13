ALTER TABLE media_entry DROP CONSTRAINT IF EXISTS media_entry_category_check;
UPDATE media_entry SET category = 'Movie' WHERE category = 'Film';
ALTER TABLE media_entry ADD CONSTRAINT media_entry_category_check
    CHECK (category IN ('Anime', 'Movie', 'OVA'));

UPDATE media_entry SET continuation_note = NULL WHERE status IN ('Finished', 'Cancelled');
