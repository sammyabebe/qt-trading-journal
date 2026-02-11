-- Add day_of_week field to trades table
ALTER TABLE public.trades
ADD COLUMN IF NOT EXISTS day_of_week TEXT CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'));

-- Add multiple journal/account system with tables for accounts and improved journal entries
CREATE TABLE IF NOT EXISTS public.trading_accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  account_type TEXT NOT NULL CHECK (account_type IN ('Personal', 'Live', 'PropFirm', 'Demo')),
  broker TEXT,
  account_number TEXT,
  initial_balance DECIMAL,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add account_id to trades table
ALTER TABLE public.trades
ADD COLUMN IF NOT EXISTS account_id UUID REFERENCES public.trading_accounts(id) ON DELETE SET NULL;

-- Modify journal_entries to support rich content with images
ALTER TABLE public.journal_entries
ADD COLUMN IF NOT EXISTS entry_type TEXT DEFAULT 'general' CHECK (entry_type IN ('general', 'setup', 'market_analysis', 'lesson')),
ADD COLUMN IF NOT EXISTS images TEXT[], -- Array of image URLs
ADD COLUMN IF NOT EXISTS account_id UUID REFERENCES public.trading_accounts(id) ON DELETE SET NULL;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_trading_accounts_user_id ON public.trading_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_trades_account_id ON public.trades(account_id);
CREATE INDEX IF NOT EXISTS idx_trades_day_of_week ON public.trades(day_of_week);
CREATE INDEX IF NOT EXISTS idx_journal_entries_account_id ON public.journal_entries(account_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_entry_type ON public.journal_entries(entry_type);

-- Enable RLS
ALTER TABLE public.trading_accounts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for trading_accounts
CREATE POLICY "Users can view their own trading accounts"
  ON public.trading_accounts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own trading accounts"
  ON public.trading_accounts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own trading accounts"
  ON public.trading_accounts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own trading accounts"
  ON public.trading_accounts FOR DELETE
  USING (auth.uid() = user_id);
