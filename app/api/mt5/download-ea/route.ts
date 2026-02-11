import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const EA_TEMPLATE = (accountNumber: string, token: string, apiUrl: string) =>
  `
//+------------------------------------------------------------------+
//|                                                    JournalEA.mq5 |
//|              MT5 → Trading Journal (Complete Auto-Sync)          |
//+------------------------------------------------------------------+
#property strict
#property version   "4.00"
#property description "Auto-exports MT5 trades with timeframe, session, and all details"

// ================= USER INPUTS =================
input string API_URL        = "${apiUrl}";
input string JOURNAL_TOKEN  = "${token}";
input string ACCOUNT_NUMBER = "${accountNumber}";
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
   string   timeframe;
   int      period_minutes;
};

PositionData tracked_positions[];

//+------------------------------------------------------------------+
//| Expert initialization                                            |
//+------------------------------------------------------------------+
int OnInit()
{
   Print("========================================");
   Print("JournalEA v4.00 - Complete Auto-Sync");
   Print("Timeframe & Session Tracking Enabled");
   Print("========================================");
   Print("Debug mode: ", DEBUG_MODE ? "ON" : "OFF");
   Print("Account: ", AccountInfoInteger(ACCOUNT_LOGIN));
   Print("Chart Timeframe: ", GetTimeframeName(Period()));
   Print("API URL: ", API_URL);
   
   if(JOURNAL_TOKEN == "PASTE_YOUR_JOURNAL_TOKEN_HERE")
   {
      Alert("❌ ERROR: Please set JOURNAL_TOKEN in EA settings!");
      Print("❌ JOURNAL_TOKEN not configured - EA will not work!");
      return(INIT_FAILED);
   }
   
   Print("========================================");
   
   ArrayResize(tracked_positions, 0);
   LoadOpenPositions();
   
   return(INIT_SUCCEEDED);
}

//+------------------------------------------------------------------+
//| Convert period to timeframe name                                |
//+------------------------------------------------------------------+
string GetTimeframeName(int period)
{
   switch(period)
   {
      case PERIOD_M1:  return "M1";
      case PERIOD_M5:  return "M5";
      case PERIOD_M15: return "M15";
      case PERIOD_M30: return "M30";
      case PERIOD_H1:  return "H1";
      case PERIOD_H4:  return "H4";
      case PERIOD_D1:  return "D1";
      case PERIOD_W1:  return "W1";
      case PERIOD_MN1: return "MN1";
      default: 
         return "M" + (string)period;
   }
}

//+------------------------------------------------------------------+
//| Calculate trading session from UTC time                         |
//+------------------------------------------------------------------+
string GetTradingSession(datetime trade_time)
{
   MqlDateTime dt;
   TimeToStruct(trade_time, dt);
   
   int hour = dt.hour;
   
   if(hour >= 21 || hour < 6)
      return "Sydney";
   
   if(hour >= 0 && hour < 8)
      return "Asia";
   
   if(hour >= 7 && hour < 16)
      return "London";
   
   if(hour >= 12 && hour < 21)
      return "New York";
   
   return "Other";
}

//+------------------------------------------------------------------+
//| Load all currently open positions                                |
//+------------------------------------------------------------------+
void LoadOpenPositions()
{
   int total_positions = PositionsTotal();
   
   if(total_positions == 0)
   {
      Print("📭 No open positions to track");
      return;
   }
   
   Print("📥 Loading ", total_positions, " open positions...");
   
   for(int i = 0; i < total_positions; i++)
   {
      ulong ticket = PositionGetTicket(i);
      if(ticket == 0) continue;
      
      if(PositionSelectByTicket(ticket))
      {
         PositionData pos;
         pos.position_id   = PositionGetInteger(POSITION_TICKET);
         pos.symbol        = PositionGetString(POSITION_SYMBOL);
         pos.entry_price   = PositionGetDouble(POSITION_PRICE_OPEN);
         pos.entry_time    = (datetime)PositionGetInteger(POSITION_TIME);
         pos.volume        = PositionGetDouble(POSITION_VOLUME);
         pos.side          = (PositionGetInteger(POSITION_TYPE) == POSITION_TYPE_BUY) ? "BUY" : "SELL";
         pos.timeframe     = GetTimeframeName(Period());
         pos.period_minutes = Period();
         
         AddPosition(pos);
      }
   }
}

void AddPosition(PositionData &pos)
{
   for(int i = 0; i < ArraySize(tracked_positions); i++)
   {
      if(tracked_positions[i].position_id == pos.position_id)
         return;
   }
   
   int size = ArraySize(tracked_positions);
   ArrayResize(tracked_positions, size + 1);
   tracked_positions[size] = pos;
}

bool RemovePosition(ulong position_id, PositionData &out_pos)
{
   for(int i = 0; i < ArraySize(tracked_positions); i++)
   {
      if(tracked_positions[i].position_id == position_id)
      {
         out_pos = tracked_positions[i];
         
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

void OnTradeTransaction(
   const MqlTradeTransaction& trans,
   const MqlTradeRequest& request,
   const MqlTradeResult& result
)
{
   if(trans.type != TRADE_TRANSACTION_DEAL_ADD)
      return;
   
   ulong deal_ticket = trans.deal;
   if(deal_ticket == 0) return;
   
   Sleep(100);
   
   if(!HistoryDealSelect(deal_ticket))
      return;
   
   long entry_type = HistoryDealGetInteger(deal_ticket, DEAL_ENTRY);
   
   if(entry_type == DEAL_ENTRY_IN)
   {
      PositionData pos;
      pos.position_id   = HistoryDealGetInteger(deal_ticket, DEAL_POSITION_ID);
      pos.symbol        = HistoryDealGetString(deal_ticket, DEAL_SYMBOL);
      pos.entry_price   = HistoryDealGetDouble(deal_ticket, DEAL_PRICE);
      pos.entry_time    = (datetime)HistoryDealGetInteger(deal_ticket, DEAL_TIME);
      pos.volume        = HistoryDealGetDouble(deal_ticket, DEAL_VOLUME);
      pos.timeframe     = GetTimeframeName(Period());
      pos.period_minutes = Period();
      
      long deal_type = HistoryDealGetInteger(deal_ticket, DEAL_TYPE);
      pos.side = (deal_type == DEAL_TYPE_BUY) ? "BUY" : "SELL";
      
      AddPosition(pos);
   }
   else if(entry_type == DEAL_ENTRY_OUT)
   {
      ulong position_id = HistoryDealGetInteger(deal_ticket, DEAL_POSITION_ID);
      
      double exit_price  = HistoryDealGetDouble(deal_ticket, DEAL_PRICE);
      double profit      = HistoryDealGetDouble(deal_ticket, DEAL_PROFIT);
      double commission  = HistoryDealGetDouble(deal_ticket, DEAL_COMMISSION);
      double swap        = HistoryDealGetDouble(deal_ticket, DEAL_SWAP);
      datetime exit_time = (datetime)HistoryDealGetInteger(deal_ticket, DEAL_TIME);
      
      PositionData pos;
      if(RemovePosition(position_id, pos))
      {
         string session = GetTradingSession(pos.entry_time);
         SendTradeToJournal(pos, exit_price, exit_time, profit, commission, swap, session);
      }
   }
}

void SendTradeToJournal(
   PositionData &pos,
   double exit_price,
   datetime exit_time,
   double profit,
   double commission,
   double swap,
   string session
)
{
   string entry_date = TimeToString(pos.entry_time, TIME_DATE | TIME_SECONDS);
   string exit_date  = TimeToString(exit_time, TIME_DATE | TIME_SECONDS);
   
   StringReplace(entry_date, ".", "-");
   StringReplace(entry_date, " ", "T");
   StringReplace(exit_date, ".", "-");
   StringReplace(exit_date, " ", "T");
   
   double total_fees = commission + swap;
   
   string payload =
      "{"
      "\\"symbol\\":\\"" + pos.symbol + "\\","
      "\\"side\\":\\"" + pos.side + "\\","
      "\\"quantity\\":" + DoubleToString(pos.volume, 2) + ","
      "\\"entry_price\\":" + DoubleToString(pos.entry_price, _Digits) + ","
      "\\"exit_price\\":" + DoubleToString(exit_price, _Digits) + ","
      "\\"entry_date\\":\\"" + entry_date + "\\","
      "\\"exit_date\\":\\"" + exit_date + "\\","
      "\\"pnl\\":" + DoubleToString(profit, 2) + ","
      "\\"fees\\":" + DoubleToString(total_fees, 2) + ","
      "\\"account_number\\":\\"" + ACCOUNT_NUMBER + "\\","
      "\\"ticket_id\\":\\"" + (string)pos.position_id + "\\","
      "\\"timeframe\\":\\"" + pos.timeframe + "\\","
      "\\"session\\":\\"" + session + "\\""
      "}";
   
   SendRequest(payload);
}

void SendRequest(string body)
{
   uchar data[];
   StringToCharArray(body, data, 0, WHOLE_ARRAY, CP_UTF8);
   
   uchar result[];
   string result_headers;
   
   string headers =
      "Content-Type: application/json\\r\\n"
      "Authorization: Bearer " + JOURNAL_TOKEN + "\\r\\n";
   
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
      Print("❌ WEBREQUEST FAILED!");
      Print("   Error code: ", err);
      
      if(err == 4060)
      {
         Alert("WebRequest failed! Add URL in MT5 Options → Expert Advisors");
      }
      return;
   }
   
   if(status != 200)
   {
      Print("❌ HTTP ERROR: ", status);
   }
   else
   {
      Print("✅ TRADE SENT SUCCESSFULLY!");
   }
}

void OnDeinit(const int reason)
{
   Print("========================================");
   Print("JournalEA v4.00 - Stopping");
   Print("========================================");
}
`.trim()

export async function POST(request: NextRequest) {
  try {
    const { accountId, token } = await request.json()

    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch account details
    const { data: account, error: accountError } = await supabase
      .from("trading_accounts")
      .select("account_number")
      .eq("id", accountId)
      .eq("user_id", user.id)
      .single()

    if (accountError || !account) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 })
    }

    // Generate EA with user settings
    const ea = EA_TEMPLATE(
      account.account_number,
      token,
      process.env.NEXT_PUBLIC_API_URL || "https://v0-qttradingjournal.vercel.app",
    )

    return new NextResponse(ea, {
      headers: {
        "Content-Type": "text/plain",
        "Content-Disposition": `attachment; filename="JournalEA_${account.account_number}.mq5"`,
      },
    })
  } catch (error) {
    console.error("EA download error:", error)
    return NextResponse.json({ error: "Failed to generate EA" }, { status: 500 })
  }
}
