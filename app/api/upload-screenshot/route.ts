import { put } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Upload request received")

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      console.log("[v0] No authenticated user")
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    const tradeId = formData.get("tradeId") as string
    const folder = (formData.get("folder") as string) || "trade-screenshots"

    console.log("[v0] File:", file?.name, "Trade ID:", tradeId, "Folder:", folder)

    if (!file) {
      console.log("[v0] No file provided")
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const uploadPath = tradeId
      ? `trade-screenshots/${tradeId}/${Date.now()}-${file.name}`
      : `${folder}/${user.id}/${Date.now()}-${file.name}`

    console.log("[v0] Uploading to Vercel Blob at:", uploadPath)
    const blob = await put(uploadPath, file, {
      access: "public",
    })

    console.log("[v0] Blob uploaded:", blob.url)

    if (tradeId) {
      const { error: dbError } = await supabase.from("trade_screenshots").insert({
        trade_id: tradeId,
        user_id: user.id,
        url: blob.url,
      })

      if (dbError) {
        console.error("[v0] Database error:", dbError)
        throw dbError
      }
    }

    console.log("[v0] Upload saved successfully")
    return NextResponse.json({
      url: blob.url,
      filename: file.name,
    })
  } catch (error) {
    console.error("[v0] Upload error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Upload failed" }, { status: 500 })
  }
}
