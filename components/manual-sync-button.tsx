"use client"

import { useState } from "react"
import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

export function ManualSyncButton() {
  const [isSyncing, setIsSyncing] = useState(false)
  const { toast } = useToast()

  const handleSync = async () => {
    setIsSyncing(true)
    try {
      const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
      const folderId = '1OBdlbtPzRrfBEcnypqhiuhcL7QXHmkts';
      console.log("[v0] Starting manual sync...", `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+mimeType+contains+'image/'&fields=files(id,name,mimeType)&key=${apiKey}`)
      const response = await fetch("/api/manual-sync", {
        method: "POST",
      })

      const data = await response.json()
      console.log("[v0] Sync response:", data)

      if (data.success) {
        toast({
          title: "Sync Berhasil!",
          description: `${data.newPhotosCount} foto baru ditambahkan, ${data.existingPhotosCount} foto sudah ada.`,
        })
        // Refresh page to show new photos
        window.location.reload()
      } else {
        // Show error message from API
        toast({
          title: "Sync Memerlukan Setup",
          description: data.message || data.error || "Silakan setup GOOGLE_DRIVE_API_KEY atau upload foto manual",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Sync error:", error)
      toast({
        title: "Sync Gagal",
        description: error instanceof Error ? error.message : "Terjadi kesalahan saat sync",
        variant: "destructive",
      })
    } finally {
      setIsSyncing(false)
    }
  }

  return (
    <Button onClick={handleSync} disabled={isSyncing} variant="outline" size="sm">
      <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? "animate-spin" : ""}`} />
      {isSyncing ? "Syncing..." : "Sync Drive"}
    </Button>
  )
}
