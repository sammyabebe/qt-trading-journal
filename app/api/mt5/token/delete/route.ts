import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { token_id } = await request.json()

    if (!token_id) {
      return NextResponse.json({ error: "Token ID required" }, { status: 400 })
    }

    // Delete the token (RLS ensures user can only delete their own)
    const { error } = await supabase.from("journal_tokens").delete().eq("id", token_id).eq("user_id", user.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[Token Deletion Error]", error)
    return NextResponse.json({ error: "Failed to delete token" }, { status: 500 })
  }
}
