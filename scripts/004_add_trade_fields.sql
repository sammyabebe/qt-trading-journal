-- Add new fields to trades table for enhanced tracking
ALTER TABLE public.trades
ADD COLUMN IF NOT EXISTS session TEXT CHECK (session IN ('Asian', 'London', 'New York', 'Overlap')),
ADD COLUMN IF NOT EXISTS timeframe TEXT,
ADD COLUMN IF NOT EXISTS news_impact TEXT,
ADD COLUMN IF NOT EXISTS risk DECIMAL,
ADD COLUMN IF NOT EXISTS risk_reward DECIMAL;

-- Add index for session queries
CREATE INDEX IF NOT EXISTS idx_trades_session ON public.trades(session);
