"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X, FileText, Plus, Youtube } from "lucide-react"

interface JournalFormProps {
  entry?: {
    id: string
    title: string
    content: string
    entry_date: string
    trade_id: string | null
    entry_type: string
    images: string[] | null
    account_id: string | null
  }
  trades: Array<{
    id: string
    symbol: string
    entry_date: string
  }>
}

export function JournalForm({ entry, trades }: JournalFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [images, setImages] = useState<File[]>([])
  const [previewUrls, setPreviewUrls] = useState<string[]>(entry?.images || [])
  const [files, setFiles] = useState<File[]>([])
  const [existingFiles, setExistingFiles] = useState<string[]>(entry?.files || [])
  const [youtubeUrls, setYoutubeUrls] = useState<string[]>(entry?.youtube_urls || [])
  const [youtubeInput, setYoutubeInput] = useState("")
  const [accounts, setAccounts] = useState<any[]>([])

  useEffect(() => {
    const fetchAccounts = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from("trading_accounts")
        .select("*")
        .eq("user_id", user.id)
        .order("name")
      setAccounts(data || [])
    }
    fetchAccounts()
  }, [])

  const [formData, setFormData] = useState({
    title: entry?.title || "",
    content: entry?.content || "",
    entry_date: entry?.entry_date?.split("T")[0] || new Date().toISOString().split("T")[0],
    trade_id: entry?.trade_id || "none",
    entry_type: entry?.entry_type || "general",
    account_id: entry?.account_id || "none",
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setImages((prev) => [...prev, ...files])

    // Create preview URLs
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrls((prev) => [...prev, reader.result as string])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index))
  }

  const handleFileAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || [])
    setFiles((prev) => [...prev, ...newFiles])
  }

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const removeExistingFile = (index: number) => {
    setExistingFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const addYoutubeUrl = () => {
    if (youtubeInput.trim()) {
      setYoutubeUrls((prev) => [...prev, youtubeInput.trim()])
      setYoutubeInput("")
    }
  }

  const removeYoutubeUrl = (index: number) => {
    setYoutubeUrls((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setError("Not authenticated")
      setIsLoading(false)
      return
    }

    try {
      // Upload new images if any
      const uploadedImageUrls: string[] = []
      for (const file of images) {
        const formData = new FormData()
        formData.append("file", file)
        formData.append("folder", "journal")

        const response = await fetch("/api/upload-screenshot", {
          method: "POST",
          body: formData,
        })

        if (!response.ok) {
          throw new Error("Failed to upload image")
        }

        const { url } = await response.json()
        uploadedImageUrls.push(url)
      }

      // Upload new file attachments if any
      const uploadedFileUrls: string[] = []
      for (const file of files) {
        const formData = new FormData()
        formData.append("file", file)
        formData.append("folder", "journal-files")

        const response = await fetch("/api/upload-screenshot", {
          method: "POST",
          body: formData,
        })

        if (!response.ok) {
          throw new Error("Failed to upload file")
        }

        const { url } = await response.json()
        uploadedFileUrls.push(url)
      }

      // Combine existing images with newly uploaded ones
      const allImages = [...(entry?.images || []), ...uploadedImageUrls]
      const allFiles = [...existingFiles, ...uploadedFileUrls]

      const entryData = {
        user_id: user.id,
        title: formData.title,
        content: formData.content,
        entry_date: new Date(formData.entry_date).toISOString(),
        trade_id: formData.trade_id === "none" ? null : formData.trade_id,
        entry_type: formData.entry_type,
        images: allImages.length > 0 ? allImages : null,
        files: allFiles.length > 0 ? allFiles : null,
        youtube_urls: youtubeUrls.length > 0 ? youtubeUrls : null,
        account_id: formData.account_id === "none" ? null : formData.account_id,
      }

      if (entry) {
        const { error } = await supabase.from("journal_entries").update(entryData).eq("id", entry.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from("journal_entries").insert([entryData])
        if (error) throw error
      }

      router.push("/dashboard/journal")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="High probability FVG setup on EUR/USD..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="entry_type">Entry Type</Label>
              <Select
                value={formData.entry_type}
                onValueChange={(value) => setFormData({ ...formData, entry_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="setup">High Probability Setup</SelectItem>
                  <SelectItem value="market_analysis">Market Analysis</SelectItem>
                  <SelectItem value="lesson">Lesson Learned</SelectItem>
                  <SelectItem value="psychology">Psychology</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="entry_date">Date</Label>
              <Input
                id="entry_date"
                type="date"
                value={formData.entry_date}
                onChange={(e) => setFormData({ ...formData, entry_date: e.target.value })}
                required
              />
            </div>

            {accounts.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="account">Trading Account (Optional)</Label>
                <Select
                  value={formData.account_id}
                  onValueChange={(value) => setFormData({ ...formData, account_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select account..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {accounts.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        {account.name} ({account.account_type})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="trade_id">Link to Trade (Optional)</Label>
              <Select
                value={formData.trade_id}
                onValueChange={(value) => setFormData({ ...formData, trade_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a trade..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {trades.map((trade) => (
                    <SelectItem key={trade.id} value={trade.id}>
                      {trade.symbol} - {new Date(trade.entry_date).toLocaleDateString()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              placeholder="Document your high probability setups, market conditions, what you're thinking about the market structure, key levels, institutional order flow, etc..."
              rows={12}
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              required
              className="leading-relaxed"
            />
            <p className="text-xs text-muted-foreground">
              Pro tip: Document setups with clear entry criteria, market conditions, and why you believe it's high
              probability
            </p>
          </div>

          <div className="space-y-4 rounded-lg border border-border p-4">
            <Label>Chart Screenshots & Images</Label>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById("journal-image-upload")?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Images
                </Button>
                <Input
                  id="journal-image-upload"
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleFileChange}
                />
                <span className="text-xs text-muted-foreground">Add charts, setups, or market structure images</span>
              </div>
              {previewUrls.length > 0 && (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                  {previewUrls.map((url, index) => (
                    <div
                      key={index}
                      className="group relative aspect-video overflow-hidden rounded-lg border border-border"
                    >
                      <img
                        src={url || "/placeholder.svg"}
                        alt={`Journal image ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute right-2 top-2 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                        onClick={() => removeImage(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4 rounded-lg border border-border p-4">
            <Label>File Attachments</Label>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById("journal-file-upload")?.click()}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Upload Files
                </Button>
                <Input
                  id="journal-file-upload"
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileAttachmentChange}
                />
                <span className="text-xs text-muted-foreground">PDFs, documents, spreadsheets, etc.</span>
              </div>
              {(existingFiles.length > 0 || files.length > 0) && (
                <div className="space-y-2">
                  {existingFiles.map((fileUrl, index) => (
                    <div key={`existing-${index}`} className="flex items-center justify-between rounded-lg border border-border p-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{fileUrl.split('/').pop()}</span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeExistingFile(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  {files.map((file, index) => (
                    <div key={`new-${index}`} className="flex items-center justify-between rounded-lg border border-border p-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{file.name}</span>
                        <span className="text-xs text-muted-foreground">({(file.size / 1024).toFixed(1)} KB)</span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFile(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4 rounded-lg border border-border p-4">
            <Label>YouTube Videos</Label>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Paste YouTube URL (e.g., https://youtube.com/watch?v=...)"
                  value={youtubeInput}
                  onChange={(e) => setYoutubeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addYoutubeUrl()
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={addYoutubeUrl}
                  disabled={!youtubeInput.trim()}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add
                </Button>
              </div>
              {youtubeUrls.length > 0 && (
                <div className="space-y-2">
                  {youtubeUrls.map((url, index) => (
                    <div key={index} className="flex items-center justify-between rounded-lg border border-border p-3">
                      <div className="flex items-center gap-2">
                        <Youtube className="h-4 w-4 text-red-500" />
                        <span className="text-sm truncate max-w-[300px]">{url}</span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeYoutubeUrl(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

          <div className="flex gap-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : entry ? "Update Entry" : "Create Entry"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
