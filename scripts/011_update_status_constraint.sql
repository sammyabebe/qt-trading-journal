-- Update status constraint to allow 'imported' value for MT5 trades
ALTER TABLE public.trades DROP CONSTRAINT IF EXISTS trades_status_check;
ALTER TABLE public.trades ADD CONSTRAINT trades_status_check 
  CHECK (status IN ('open', 'closed', 'imported'));
