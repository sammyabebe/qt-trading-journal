-- Add 'psychology' to entry_type constraint

-- Drop the existing constraint
ALTER TABLE journal_entries
DROP CONSTRAINT IF EXISTS journal_entries_entry_type_check;

-- Add new constraint with 'psychology' included
ALTER TABLE journal_entries
ADD CONSTRAINT journal_entries_entry_type_check
CHECK (entry_type IN ('general', 'setup', 'market_analysis', 'lesson', 'psychology'));
