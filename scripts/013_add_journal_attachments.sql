-- Add files and youtube_urls columns to journal_entries table
ALTER TABLE public.journal_entries
ADD COLUMN IF NOT EXISTS files TEXT[],
ADD COLUMN IF NOT EXISTS youtube_urls TEXT[];

COMMENT ON COLUMN public.journal_entries.files IS 'Array of file URLs (PDFs, documents, etc.)';
COMMENT ON COLUMN public.journal_entries.youtube_urls IS 'Array of YouTube video URLs';
