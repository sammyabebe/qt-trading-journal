"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog"
import { ArrowLeft, Calendar, ImageIcon, X, ChevronLeft, ChevronRight, FileText, Download, Youtube } from "lucide-react"
import Link from "next/link"

export default function JournalDetailPageClient({
  entry,
  user,
}: {
  entry: any
  user: any
}) {
  const router = useRouter()
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null)

  const getYoutubeEmbedUrl = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
    const match = url.match(regExp)
    const videoId = match && match[2].length === 11 ? match[2] : null
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null
  }

  const getEntryTypeColor = (type: string) => {
    switch (type) {
      case "setup":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200"
      case "market_analysis":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "lesson":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getEntryTypeLabel = (type: string) => {
    switch (type) {
      case "setup":
        return "High Probability Setup"
      case "market_analysis":
        return "Market Analysis"
      case "lesson":
        return "Lesson Learned"
      default:
        return "General"
    }
  }

  const handlePrevImage = () => {
    if (selectedImageIndex !== null && entry.images) {
      setSelectedImageIndex((selectedImageIndex - 1 + entry.images.length) % entry.images.length)
    }
  }

  const handleNextImage = () => {
    if (selectedImageIndex !== null && entry.images) {
      setSelectedImageIndex((selectedImageIndex + 1) % entry.images.length)
    }
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon">
            <Link href="/dashboard/journal">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Journal Entry</h1>
            <p className="text-muted-foreground">View entry details</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-3">
                <CardTitle className="text-2xl">{entry.title}</CardTitle>
                <div className="flex items-center gap-2 flex-wrap">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-muted-foreground">
                    {new Date(entry.entry_date).toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <Badge className={getEntryTypeColor(entry.entry_type)}>{getEntryTypeLabel(entry.entry_type)}</Badge>
                  {entry.trading_accounts && (
                    <Badge variant="secondary">
                      {entry.trading_accounts.name} ({entry.trading_accounts.account_type})
                    </Badge>
                  )}
                </div>
              </div>
              <Button asChild>
                <Link href={`/dashboard/journal/${entry.id}/edit`}>Edit</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="prose dark:prose-invert max-w-none">
              <div className="whitespace-pre-wrap text-base leading-relaxed">{entry.content}</div>
            </div>

            {entry.images && entry.images.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Attached Images</h3>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {entry.images.map((img: string, idx: number) => (
                    <div
                      key={idx}
                      className="group relative aspect-video overflow-hidden rounded-lg border bg-muted cursor-pointer hover:ring-2 hover:ring-primary transition-all"
                      onClick={() => setSelectedImageIndex(idx)}
                    >
                      <img
                        src={img || "/placeholder.svg"}
                        alt={`Entry image ${idx + 1}`}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                        <ImageIcon className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {entry.files && entry.files.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">File Attachments</h3>
                </div>
                <div className="space-y-2">
                  {entry.files.map((fileUrl: string, idx: number) => (
                    <a
                      key={idx}
                      href={fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-lg border border-border p-4 hover:bg-accent transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{fileUrl.split('/').pop()}</p>
                          <p className="text-xs text-muted-foreground">Click to download</p>
                        </div>
                      </div>
                      <Download className="h-5 w-5 text-muted-foreground" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {entry.youtube_urls && entry.youtube_urls.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Youtube className="h-5 w-5 text-red-500" />
                  <h3 className="text-lg font-semibold">YouTube Videos</h3>
                </div>
                <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
                  {entry.youtube_urls.map((url: string, idx: number) => {
                    const embedUrl = getYoutubeEmbedUrl(url)
                    return embedUrl ? (
                      <div key={idx} className="aspect-video rounded-lg overflow-hidden border border-border">
                        <iframe
                          src={embedUrl}
                          title={`YouTube video ${idx + 1}`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full"
                        />
                      </div>
                    ) : (
                      <a
                        key={idx}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 rounded-lg border border-border p-4 hover:bg-accent transition-colors"
                      >
                        <Youtube className="h-5 w-5 text-red-500" />
                        <span className="text-sm truncate">{url}</span>
                      </a>
                    )
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={selectedImageIndex !== null} onOpenChange={() => setSelectedImageIndex(null)}>
        <DialogContent className="max-w-7xl w-full p-0 bg-black/95 border-none">
          <div className="relative w-full h-[90vh] flex items-center justify-center">
            <DialogClose className="absolute top-4 right-4 z-50 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none">
              <X className="h-6 w-6 text-white" />
              <span className="sr-only">Close</span>
            </DialogClose>

            {selectedImageIndex !== null && entry.images && (
              <>
                <img
                  src={entry.images[selectedImageIndex] || "/placeholder.svg"}
                  alt={`Entry image ${selectedImageIndex + 1}`}
                  className="max-h-full max-w-full object-contain"
                />

                {entry.images.length > 1 && (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-black/50 hover:bg-black/70 text-white"
                      onClick={handlePrevImage}
                    >
                      <ChevronLeft className="h-8 w-8" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-black/50 hover:bg-black/70 text-white"
                      onClick={handleNextImage}
                    >
                      <ChevronRight className="h-8 w-8" />
                    </Button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm bg-black/50 px-4 py-2 rounded-full">
                      {selectedImageIndex + 1} / {entry.images.length}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  )
}
