-- Add ticket_id to trades table for MT5 integration
ALTER TABLE public.trades ADD COLUMN IF NOT EXISTS ticket_id TEXT;
ALTER TABLE public.trades ADD COLUMN IF NOT EXISTS broker_account TEXT;

-- Update status constraint to allow 'imported' value for MT5 trades
ALTER TABLE public.trades DROP CONSTRAINT IF EXISTS trades_status_check;
ALTER TABLE public.trades ADD CONSTRAINT trades_status_check 
  CHECK (status IN ('open', 'closed', 'imported'));

-- Create unique constraint to prevent duplicate imports
CREATE UNIQUE INDEX IF NOT EXISTS idx_trades_ticket_account 
  ON public.trades(ticket_id, account_id) 
  WHERE ticket_id IS NOT NULL;

-- Create journal_tokens table for EA authentication
CREATE TABLE IF NOT EXISTS public.journal_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES public.trading_accounts(id) ON DELETE CASCADE,
  
  token TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  
  is_active BOOLEAN DEFAULT TRUE,
  last_used_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for token lookup
CREATE INDEX IF NOT EXISTS idx_journal_tokens_token ON public.journal_tokens(token);
CREATE INDEX IF NOT EXISTS idx_journal_tokens_user_id ON public.journal_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_journal_tokens_account_id ON public.journal_tokens(account_id);

-- Enable RLS
ALTER TABLE public.journal_tokens ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own tokens"
  ON public.journal_tokens FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tokens"
  ON public.journal_tokens FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tokens"
  ON public.journal_tokens FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tokens"
  ON public.journal_tokens FOR DELETE
  USING (auth.uid() = user_id);
