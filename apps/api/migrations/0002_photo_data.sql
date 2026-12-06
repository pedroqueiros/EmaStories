-- Photos are small JPEGs (resized client-side) stored in D1 itself; no R2 needed.
ALTER TABLE photos ADD COLUMN data BLOB;
