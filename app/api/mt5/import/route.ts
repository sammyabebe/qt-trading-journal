import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

interface MT5TradePayload {
  symbol: string
  side: "BUY" | "SELL"
  quantity: number
  entry_price: number
  exit_price?: number
  entry_date: string
  exit_date?: string
  pnl?: number
  fees?: number
  account_number: string
  ticket_id: string
  timeframe?: string
  session?: string
}

// Function to calculate trading session from UTC time
function calculateTradingSession(entryDateStr: string): string {
  const entryDate = new Date(entryDateStr)
  const hour = entryDate.getUTCHours()

  // Trading sessions based on UTC time
  // Sydney: 21:00 - 06:00 UTC
  if (hour >= 21 || hour < 6) return "Sydney"

  // Asia: 23:00 - 08:00 UTC (overlaps with Sydney)
  if (hour >= 0 && hour < 8) return "Asia"

  // London: 07:00 - 16:00 UTC
  if (hour >= 7 && hour < 16) return "London"

  // New York: 12:00 - 21:00 UTC (overlaps with London)
  if (hour >= 12 && hour < 21) return "New York"

  return "Other"
}

export async function POST(request: Request) {
  try {
    // Extract authorization token
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Missing authorization token" }, { status: 401 })
    }

    const bodyText = await request.text()
    console.log("[v0] Raw body text:", bodyText)
    console.log("[v0] Body length:", bodyText.length)

    // Remove null terminators and trim whitespace
    const cleanedBody = bodyText.replace(/\0/g, "").trim()
    console.log("[v0] Cleaned body:", cleanedBody)
    console.log("[v0] Cleaned length:", cleanedBody.length)

    // Parse the cleaned JSON
    let payload: MT5TradePayload
    try {
      payload = JSON.parse(cleanedBody)
      console.log("[v0] Parsed payload:", payload)
    } catch (parseError) {
      console.error("[v0] JSON parse error:", parseError)
      return NextResponse.json(
        {
          error: "Invalid JSON",
          details: parseError instanceof Error ? parseError.message : "Failed to parse request body",
        },
        { status: 400 },
      )
    }

    // Validate required fields
    if (
      !payload.symbol ||
      !payload.side ||
      !payload.quantity ||
      !payload.entry_price ||
      !payload.ticket_id ||
      !payload.account_number ||
      !payload.entry_date
    ) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Create Supabase client with service role
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    // Validate token and get user/account IDs
    console.log("[v0] Validating token...")
    const { data: tokenData, error: tokenError } = await supabase
      .from("journal_tokens")
      .select("user_id, account_id, is_active")
      .eq("token", token)
      .single()

    if (tokenError || !tokenData || !tokenData.is_active) {
      console.error("[v0] Token validation failed:", tokenError)
      return NextResponse.json({ error: "Invalid or inactive token" }, { status: 401 })
    }

    const { user_id, account_id } = tokenData
    console.log("[v0] Token valid. User ID:", user_id, "Account ID:", account_id)

    // Verify account number matches
    const { data: accountData, error: accountError } = await supabase
      .from("trading_accounts")
      .select("account_number")
      .eq("id", account_id)
      .eq("user_id", user_id)
      .single()

    if (accountError || !accountData) {
      console.error("[v0] Account not found:", accountError)
      return NextResponse.json({ error: "Account not found" }, { status: 404 })
    }

    if (accountData.account_number !== payload.account_number) {
      return NextResponse.json({ error: "Account number does not match token" }, { status: 400 })
    }

    let session = payload.session
    if (!session) {
      session = calculateTradingSession(payload.entry_date)
    }

    // Calculate day of week from entry date
    const entryDate = new Date(payload.entry_date)
    const dayOfWeek = entryDate.toLocaleDateString("en-US", { weekday: "long" })

    // Prepare trade data
    const tradeData = {
      user_id,
      account_id,
      ticket_id: payload.ticket_id,
      broker_account: payload.account_number,
      symbol: payload.symbol,
      side: payload.side,
      quantity: payload.quantity,
      entry_price: payload.entry_price,
      exit_price: payload.exit_price || null,
      entry_date: payload.entry_date,
      exit_date: payload.exit_date || null,
      pnl: payload.pnl || null,
      fees: payload.fees || null,
      status: "imported",
      day_of_week: dayOfWeek,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      setup: null,
      notes: null,
      emotional_state: null,
      session: session, // Use calculated or provided session
      timeframe: payload.timeframe || null, // Store timeframe from payload
      news_impact: null,
      risk: null,
      risk_reward: null,
      pnl_percentage: null,
    }

    // Check for existing trade (idempotency)
    console.log("[v0] Checking for existing trade with ticket_id:", payload.ticket_id)
    const { data: existingTrade } = await supabase
      .from("trades")
      .select("id")
      .eq("ticket_id", payload.ticket_id)
      .eq("account_id", account_id)
      .maybeSingle()

    let result

    if (existingTrade) {
      console.log("[v0] Trade already exists, updating...")
      const { data, error } = await supabase
        .from("trades")
        .update({
          ...tradeData,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingTrade.id)
        .select()
        .single()

      if (error) {
        console.error("[v0] Update error:", error)
        throw error
      }
      result = { trade: data, action: "updated" }
    } else {
      console.log("[v0] Creating new trade...")
      const { data, error } = await supabase.from("trades").insert(tradeData).select().single()

      if (error) {
        console.error("[v0] Insert error:", error)
        throw error
      }
      result = { trade: data, action: "created" }
    }

    // Update token last used timestamp
    await supabase.from("journal_tokens").update({ last_used_at: new Date().toISOString() }).eq("token", token)

    console.log("[v0] Trade", result.action, "successfully. ID:", result.trade.id)

    return NextResponse.json({
      success: true,
      trade_id: result.trade.id,
      action: result.action,
      message: "Trade imported successfully",
    })
  } catch (error) {
    console.error("[v0] Unexpected error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
