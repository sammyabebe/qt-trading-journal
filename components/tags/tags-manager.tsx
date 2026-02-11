"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Trash2, TrendingUp } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface TagInterface {
  id: string
  name: string
  color: string
}

const PRESET_COLORS = [
  "#6366f1", // indigo
  "#22c55e", // green
  "#ef4444", // red
  "#f59e0b", // amber
  "#3b82f6", // blue
  "#ec4899", // pink
  "#8b5cf6", // violet
  "#14b8a6", // teal
]

export function TagsManager({ tags }: { tags: TagInterface[] }) {
  const router = useRouter()
  const [isCreating, setIsCreating] = useState(false)
  const [newTagName, setNewTagName] = useState("")
  const [newTagColor, setNewTagColor] = useState(PRESET_COLORS[0])
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTagName.trim()) return

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    const { error } = await supabase.from("tags").insert([
      {
        user_id: user.id,
        name: newTagName.trim(),
        color: newTagColor,
      },
    ])

    if (error) {
      alert(error.message)
    } else {
      setNewTagName("")
      setNewTagColor(PRESET_COLORS[0])
      setIsCreating(false)
      router.refresh()
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this tag?")) return

    setDeletingId(id)
    const supabase = createClient()
    const { error } = await supabase.from("tags").delete().eq("id", id)

    if (error) {
      alert("Error deleting tag")
    } else {
      router.refresh()
    }
    setDeletingId(null)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <Card className="overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-primary/60 via-primary to-primary/60" />
          <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <Trash2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle>Your Tags</CardTitle>
                  <CardDescription className="mt-0.5">Organize and categorize your trades</CardDescription>
                </div>
              </div>
              {!isCreating && (
                <Button onClick={() => setIsCreating(true)} className="shadow-lg">
                  <Plus className="mr-2 h-4 w-4" />
                  New Tag
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {isCreating && (
              <form
                onSubmit={handleCreate}
                className="space-y-4 p-4 border-2 border-primary/20 rounded-xl bg-primary/5"
              >
                <div className="space-y-2">
                  <Label htmlFor="tagName" className="text-sm font-semibold">
                    Tag Name
                  </Label>
                  <Input
                    id="tagName"
                    placeholder="e.g., Breakout, Support/Resistance"
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    required
                    className="border-primary/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Color Theme</Label>
                  <div className="flex gap-2">
                    {PRESET_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setNewTagColor(color)}
                        className="h-10 w-10 rounded-lg border-2 transition-all hover:scale-110 hover:shadow-lg"
                        style={{
                          backgroundColor: color,
                          borderColor: color === newTagColor ? "white" : "transparent",
                          boxShadow: color === newTagColor ? `0 0 0 2px ${color}` : "none",
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button type="submit" className="flex-1">
                    Create Tag
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreating(false)
                      setNewTagName("")
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}

            {tags.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {tags.map((tag) => (
                  <div
                    key={tag.id}
                    className="group flex items-center justify-between rounded-xl border-2 bg-card p-4 transition-all hover:scale-105 hover:shadow-lg"
                    style={{ borderColor: `${tag.color}40` }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg shadow-md" style={{ backgroundColor: tag.color }} />
                      <span className="font-semibold">{tag.name}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => handleDelete(tag.id)}
                      disabled={deletingId === tag.id}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-[300px] items-center justify-center border-2 border-dashed rounded-xl">
                <div className="text-center space-y-3">
                  <div className="mx-auto h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <Trash2 className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    No tags yet. Create your first tag to organize your trades.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-primary/60 to-primary" />
          <CardHeader>
            <CardTitle className="text-base">Tag Benefits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Track Strategies</p>
                <p className="text-xs text-muted-foreground mt-0.5">Analyze performance by setup type</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Trash2 className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Organize Trades</p>
                <p className="text-xs text-muted-foreground mt-0.5">Filter and search efficiently</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">How to Use</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <span className="text-primary">•</span>
                <span>Create tags for setups and strategies</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary">•</span>
                <span>Apply multiple tags per trade</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary">•</span>
                <span>Color-code for quick identification</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary">•</span>
                <span>Analyze patterns and improve</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
