import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { randomBytes } from "crypto"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, account_id } = await request.json()

    if (!name || !account_id) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Verify account belongs to user
    const { data: account, error: accountError } = await supabase
      .from("trading_accounts")
      .select("id")
      .eq("id", account_id)
      .eq("user_id", user.id)
      .single()

    if (accountError || !account) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 })
    }

    // Generate a secure token
    const token = randomBytes(32).toString("hex")

    // Create the token
    const { data: newToken, error } = await supabase
      .from("journal_tokens")
      .insert({
        user_id: user.id,
        account_id,
        token,
        name,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ token: newToken })
  } catch (error) {
    console.error("[Token Creation Error]", error)
    return NextResponse.json({ error: "Failed to create token" }, { status: 500 })
  }
}
