//+------------------------------------------------------------------+
//|                                                    JournalEA.mq5 |
//|              MT5 → Trading Journal (HTTP JSON Exporter)          |
//+------------------------------------------------------------------+
#property strict
#property version   "3.00"
#property description "Exports closed MT5 trades to Trading Journal"

// ================= USER INPUTS =================
input string API_URL        = "https://YOUR_APP.vercel.app/api/mt5/import";
input string JOURNAL_TOKEN  = "";
input string ACCOUNT_NUMBER = "";
input bool   DEBUG_MODE     = true;

// ================= POSITION TRACKING =================
struct PositionData
{
   ulong    position_id;
   string   symbol;
   double   entry_price;
   datetime entry_time;
   double   volume;
   string   side;
};

PositionData tracked_positions[];

//+------------------------------------------------------------------+
//| Expert initialization                                            |
//+------------------------------------------------------------------+
int OnInit()
{
   Print("========================================");
   Print("JournalEA v3.00 - Position Tracking Mode");
   Print("Debug mode: ", DEBUG_MODE ? "ON" : "OFF");
   Print("Account: ", AccountInfoInteger(ACCOUNT_LOGIN));
   Print("========================================");
   
   // Load existing positions
   ArrayResize(tracked_positions, 0);
   LoadOpenPositions();
   
   return(INIT_SUCCEEDED);
}

//+------------------------------------------------------------------+
//| Load all currently open positions                                |
//+------------------------------------------------------------------+
void LoadOpenPositions()
{
   int total_positions = PositionsTotal();
   Print("Loading ", total_positions, " open positions...");
   
   for(int i = 0; i < total_positions; i++)
   {
      ulong ticket = PositionGetTicket(i);
      if(ticket == 0) continue;
      
      if(PositionSelectByTicket(ticket))
      {
         PositionData pos;
         pos.position_id = PositionGetInteger(POSITION_TICKET);
         pos.symbol      = PositionGetString(POSITION_SYMBOL);
         pos.entry_price = PositionGetDouble(POSITION_PRICE_OPEN);
         pos.entry_time  = (datetime)PositionGetInteger(POSITION_TIME);
         pos.volume      = PositionGetDouble(POSITION_VOLUME);
         pos.side        = (PositionGetInteger(POSITION_TYPE) == POSITION_TYPE_BUY) ? "BUY" : "SELL";
         
         AddPosition(pos);
         
         if(DEBUG_MODE)
         {
            Print("  Tracked position ", pos.position_id, " | ", pos.symbol, " | ", pos.side);
         }
      }
   }
   
   Print("Total positions tracked: ", ArraySize(tracked_positions));
}

//+------------------------------------------------------------------+
//| Add position to tracking array                                   |
//+------------------------------------------------------------------+
void AddPosition(PositionData &pos)
{
   // Check if already exists
   for(int i = 0; i < ArraySize(tracked_positions); i++)
   {
      if(tracked_positions[i].position_id == pos.position_id)
         return; // Already tracked
   }
   
   int size = ArraySize(tracked_positions);
   ArrayResize(tracked_positions, size + 1);
   tracked_positions[size] = pos;
}

//+------------------------------------------------------------------+
//| Find and remove position from tracking                           |
//+------------------------------------------------------------------+
bool RemovePosition(ulong position_id, PositionData &out_pos)
{
   for(int i = 0; i < ArraySize(tracked_positions); i++)
   {
      if(tracked_positions[i].position_id == position_id)
      {
         out_pos = tracked_positions[i];
         
         // Shift array
         for(int j = i; j < ArraySize(tracked_positions) - 1; j++)
         {
            tracked_positions[j] = tracked_positions[j + 1];
         }
         
         ArrayResize(tracked_positions, ArraySize(tracked_positions) - 1);
         return true;
      }
   }
   return false;
}

//+------------------------------------------------------------------+
//| Trade transaction handler                                        |
//+------------------------------------------------------------------+
void OnTradeTransaction(
   const MqlTradeTransaction& trans,
   const MqlTradeRequest& request,
   const MqlTradeResult& result
)
{
   if(DEBUG_MODE)
   {
      string trans_type = "";
      switch(trans.type)
      {
         case TRADE_TRANSACTION_ORDER_ADD:      trans_type = "ORDER_ADD"; break;
         case TRADE_TRANSACTION_ORDER_UPDATE:   trans_type = "ORDER_UPDATE"; break;
         case TRADE_TRANSACTION_ORDER_DELETE:   trans_type = "ORDER_DELETE"; break;
         case TRADE_TRANSACTION_DEAL_ADD:       trans_type = "DEAL_ADD"; break;
         case TRADE_TRANSACTION_POSITION:       trans_type = "POSITION"; break;
         case TRADE_TRANSACTION_REQUEST:        trans_type = "REQUEST"; break;
         default: trans_type = "OTHER";
      }
      Print(trans_type, " | Deal: ", trans.deal, " | Position: ", trans.position);
   }

   // ========== TRACK NEW POSITIONS ==========
   if(trans.type == TRADE_TRANSACTION_DEAL_ADD)
   {
      ulong deal_ticket = trans.deal;
      if(deal_ticket == 0) return;
      
      Sleep(50); // Give MT5 time to update
      
      if(!HistoryDealSelect(deal_ticket)) return;
      
      long entry_type = HistoryDealGetInteger(deal_ticket, DEAL_ENTRY);
      
      // New position opened
      if(entry_type == DEAL_ENTRY_IN)
      {
         PositionData pos;
         pos.position_id = HistoryDealGetInteger(deal_ticket, DEAL_POSITION_ID);
         pos.symbol      = HistoryDealGetString(deal_ticket, DEAL_SYMBOL);
         pos.entry_price = HistoryDealGetDouble(deal_ticket, DEAL_PRICE);
         pos.entry_time  = (datetime)HistoryDealGetInteger(deal_ticket, DEAL_TIME);
         pos.volume      = HistoryDealGetDouble(deal_ticket, DEAL_VOLUME);
         
         long deal_type = HistoryDealGetInteger(deal_ticket, DEAL_TYPE);
         pos.side = (deal_type == DEAL_TYPE_BUY) ? "BUY" : "SELL";
         
         AddPosition(pos);
         Print("Position opened and tracked: ", pos.position_id, " | ", pos.symbol, " | ", pos.side);
      }
      
      // Position closed
      else if(entry_type == DEAL_ENTRY_OUT)
      {
         ulong position_id = HistoryDealGetInteger(deal_ticket, DEAL_POSITION_ID);
         
         Print("Position closed: ", position_id);
         
         // Get exit data
         double exit_price  = HistoryDealGetDouble(deal_ticket, DEAL_PRICE);
         double profit      = HistoryDealGetDouble(deal_ticket, DEAL_PROFIT);
         double commission  = HistoryDealGetDouble(deal_ticket, DEAL_COMMISSION);
         double swap        = HistoryDealGetDouble(deal_ticket, DEAL_SWAP);
         datetime exit_time = (datetime)HistoryDealGetInteger(deal_ticket, DEAL_TIME);
         
         // Find the tracked position
         PositionData pos;
         if(RemovePosition(position_id, pos))
         {
            Print("Found tracked entry data:");
            Print("   Entry: ", pos.entry_price, " @ ", TimeToString(pos.entry_time));
            Print("   Exit:  ", exit_price, " @ ", TimeToString(exit_time));
            Print("   PnL:   ", profit);
            
            SendTradeToJournal(pos, exit_price, exit_time, profit, commission, swap);
         }
         else
         {
            Print("Position ", position_id, " was not tracked");
            Print("   (Trade was opened before EA was attached)");
         }
      }
   }
}

//+------------------------------------------------------------------+
//| Send trade data to journal                                       |
//+------------------------------------------------------------------+
void SendTradeToJournal(
   PositionData &pos,
   double exit_price,
   datetime exit_time,
   double profit,
   double commission,
   double swap
)
{
   // Format dates
   string entry_date = TimeToString(pos.entry_time, TIME_DATE | TIME_SECONDS);
   string exit_date  = TimeToString(exit_time, TIME_DATE | TIME_SECONDS);
   
   StringReplace(entry_date, ".", "-");
   StringReplace(entry_date, " ", "T");
   StringReplace(exit_date, ".", "-");
   StringReplace(exit_date, " ", "T");
   
   // Build JSON
   string payload =
      "{"
      "\"symbol\":\"" + pos.symbol + "\","
      "\"side\":\"" + pos.side + "\","
      "\"quantity\":" + DoubleToString(pos.volume, 2) + ","
      "\"entry_price\":" + DoubleToString(pos.entry_price, _Digits) + ","
      "\"exit_price\":" + DoubleToString(exit_price, _Digits) + ","
      "\"entry_date\":\"" + entry_date + "\","
      "\"exit_date\":\"" + exit_date + "\","
      "\"pnl\":" + DoubleToString(profit, 2) + ","
      "\"fees\":" + DoubleToString(commission + swap, 2) + ","
      "\"account_number\":\"" + ACCOUNT_NUMBER + "\","
      "\"ticket_id\":\"" + (string)pos.position_id + "\""
      "}";
   
   if(DEBUG_MODE)
   {
      Print("Sending to journal:");
      Print(payload);
   }
   
   SendRequest(payload);
}

//+------------------------------------------------------------------+
//| Send HTTP POST                                                   |
//+------------------------------------------------------------------+
void SendRequest(string body)
{
   uchar data[];
   StringToCharArray(body, data, 0, WHOLE_ARRAY, CP_UTF8);
   
   uchar result[];
   string result_headers;
   
   string headers =
      "Content-Type: application/json\r\n"
      "Authorization: Bearer " + JOURNAL_TOKEN + "\r\n";
   
   ResetLastError();
   
   int status = WebRequest(
      "POST",
      API_URL,
      headers,
      5000,
      data,
      result,
      result_headers
   );
   
   if(status == -1)
   {
      int err = GetLastError();
      Print("WebRequest error: ", err);
      if(err == 4060)
      {
         Print("Add this URL to allowed list:");
         Print("   Tools -> Options -> Expert Advisors -> Allow WebRequest");
         Print("   URL: ", API_URL);
      }
      return;
   }
   
   if(status != 200)
   {
      Print("HTTP error: ", status);
      if(ArraySize(result) > 0)
      {
         Print("Response: ", CharArrayToString(result));
      }
   }
   else
   {
      Print("Trade sent successfully to journal!");
      if(DEBUG_MODE && ArraySize(result) > 0)
      {
         Print("Server response: ", CharArrayToString(result));
      }
   }
}
//+------------------------------------------------------------------+
