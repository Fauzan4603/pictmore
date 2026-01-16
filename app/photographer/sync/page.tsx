"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Navbar } from "@/components/navbar"
import { RefreshCw, CheckCircle2, AlertCircle } from "lucide-react"
import Link from "next/link"

export default function SyncDrivePage() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<{
    success: boolean
    message: string
    synced?: number
    total?: number
  } | null>(null)

  const handleSync = async () => {
    setIsLoading(true)
    setResult(null)

    try {
      const response = await fetch("/api/manual-sync", {
        method: "POST",
      })

      const data = await response.json()

      setResult(data)
    } catch (error) {
      setResult({
        success: false,
        message: error instanceof Error ? error.message : "Gagal melakukan sync",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Sync Google Drive</CardTitle>
            <CardDescription>
              Sinkronkan foto dari folder Google Drive ke database. Sistem akan otomatis sync setiap 1 jam, atau Anda
              bisa trigger manual di sini.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-lg border p-4 bg-muted/50">
              <h3 className="font-medium mb-2">Folder Google Drive</h3>
              <p className="text-sm text-muted-foreground break-all">
                https://drive.google.com/drive/folders/1OBdlbtPzRrfBEcnypqhiuhcL7QXHmkts
              </p>
            </div>

            <div className="space-y-3">
              <Button onClick={handleSync} disabled={isLoading} className="w-full" size="lg">
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                {isLoading ? "Syncing..." : "Sync Sekarang"}
              </Button>

              {result && (
                <div
                  className={`rounded-lg p-4 flex items-start gap-3 ${
                    result.success
                      ? "bg-green-500/10 text-green-900 dark:text-green-100"
                      : "bg-red-500/10 text-red-900 dark:text-red-100"
                  }`}
                >
                  {result.success ? (
                    <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  )}
                  <div className="space-y-1 flex-1">
                    <p className="font-medium">{result.message}</p>
                    {result.synced !== undefined && (
                      <p className="text-sm opacity-90">
                        {result.synced} foto baru ditambahkan
                        {result.total && ` dari ${result.total} total foto di Drive`}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t">
              <h3 className="font-medium mb-3">Cara Kerja Auto-Sync</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Sistem otomatis sync setiap 1 jam dari Google Drive ke database</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Hanya foto baru yang belum ada di database yang akan ditambahkan</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Semua foto akan menggunakan harga default dari environment variable</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>
                    Anda tetap bisa{" "}
                    <Link href="/photographer/upload" className="text-primary hover:underline">
                      upload manual
                    </Link>{" "}
                    untuk kontrol lebih detail
                  </span>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
