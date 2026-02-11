-- Update side constraint to allow 'BUY' and 'SELL' values from MT5
ALTER TABLE public.trades DROP CONSTRAINT IF EXISTS trades_side_check;
ALTER TABLE public.trades ADD CONSTRAINT trades_side_check 
  CHECK (side IN ('long', 'short', 'BUY', 'SELL'));
