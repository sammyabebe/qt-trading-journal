-- Add admin_response column to support_messages table
ALTER TABLE public.support_messages
ADD COLUMN IF NOT EXISTS admin_response TEXT;
