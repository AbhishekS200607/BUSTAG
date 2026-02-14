-- Add bag_count column to passengers table
ALTER TABLE passengers ADD COLUMN IF NOT EXISTS bag_count INTEGER DEFAULT 0;

-- Update existing passengers with default bag count
UPDATE passengers SET bag_count = 1 WHERE bag_count IS NULL OR bag_count = 0;
