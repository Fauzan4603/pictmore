"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle2 } from "lucide-react"
import Link from "next/link"

function SuccessContent() {
  const searchParams = useSearchParams()
  const [whatsappUrl, setWhatsappUrl] = useState("")
  const [orderNumber, setOrderNumber] = useState("")

  useEffect(() => {
    const url = searchParams.get("whatsapp")
    const order = searchParams.get("orderNumber")
    if (url) setWhatsappUrl(decodeURIComponent(url))
    if (order) setOrderNumber(order)
  }, [searchParams])

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <CardTitle className="text-2xl">Pesanan Berhasil!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <p className="text-muted-foreground mb-2">Nomor Pesanan:</p>
              <p className="text-xl font-bold">{orderNumber}</p>
            </div>

            <div className="bg-muted p-4 rounded-lg text-sm space-y-2">
              <p className="font-medium">Langkah Selanjutnya:</p>
              <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                <li>Klik tombol di bawah untuk mengirim invoice ke Admin</li>
                <li>Admin akan memproses dan mengirim foto HD tanpa watermark</li>
                <li>Foto akan dikirim ke nomor WhatsApp Anda</li>
              </ol>
            </div>

            {whatsappUrl && (
              <Button asChild className="w-full" size="lg">
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  Kirim Invoice ke Admin WhatsApp
                </a>
              </Button>
            )}

            <Button asChild variant="outline" className="w-full bg-transparent">
              <Link href="/">Kembali ke Beranda</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  )
}
