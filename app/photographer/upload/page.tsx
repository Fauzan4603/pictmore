"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Navbar } from "@/components/navbar"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { extractFileIdFromUrl, getDriveThumbnailUrl } from "@/lib/google-drive"

export default function UploadPhotoPage() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [googleDriveInput, setGoogleDriveInput] = useState("")
  const [price, setPrice] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const fileId = extractFileIdFromUrl(googleDriveInput) || googleDriveInput
  const thumbnailUrl = fileId ? getDriveThumbnailUrl(fileId, 800) : ""

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error("You must be logged in to upload photos")
      }

      if (!fileId) {
        throw new Error("Please provide a valid Google Drive link or file ID")
      }

      const { error: insertError } = await supabase.from("photos").insert({
        title,
        description: description || null,
        google_drive_file_id: fileId,
        thumbnail_url: thumbnailUrl,
        price: Number.parseFloat(price) || 0,
        photographer_id: user.id,
      })

      if (insertError) throw insertError

      router.push("/photographer/photos")
      router.refresh()
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
        <Button variant="ghost" size="sm" asChild className="mb-6">
          <Link href="/photographer/photos">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Kembali
          </Link>
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Upload Foto Baru</CardTitle>
            <CardDescription>Tambahkan foto baru ke galeri Anda dari Google Drive</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Judul Foto</Label>
                <Input
                  id="title"
                  placeholder="Contoh: Landscape Pantai Sunset"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Deskripsi (Opsional)</Label>
                <Textarea
                  id="description"
                  placeholder="Deskripsikan foto Anda..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="googleDriveInput">Google Drive Link atau File ID</Label>
                <Input
                  id="googleDriveInput"
                  placeholder="Paste link Google Drive atau file ID"
                  required
                  value={googleDriveInput}
                  onChange={(e) => setGoogleDriveInput(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Klik kanan foto di Google Drive → Share → Copy link, lalu paste di sini
                </p>
              </div>

              {fileId && (
                <div className="space-y-2">
                  <Label>Preview</Label>
                  <div className="border rounded-lg p-4 bg-muted">
                    <p className="text-xs font-mono mb-2 break-all text-muted-foreground">File ID: {fileId}</p>
                    <img
                      src={thumbnailUrl || "/placeholder.svg"}
                      alt="Preview"
                      className="w-full rounded"
                      onError={(e) => {
                        e.currentTarget.src = "/photo-preview.jpg"
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="price">Harga (Rp)</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="0"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">Masukkan 0 untuk foto gratis, atau harga minimum donasi</p>
              </div>

              {error && <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Mengupload..." : "Upload Foto"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="mt-6 bg-muted/50">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              <strong>Tips:</strong> Punya banyak foto? Gunakan fitur{" "}
              <Link href="/photographer/import" className="text-primary hover:underline font-medium">
                Import dari Drive
              </Link>{" "}
              untuk upload banyak foto sekaligus.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
