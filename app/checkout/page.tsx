"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useCartStore } from "@/lib/cart-store"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { createClient } from "@/lib/supabase/client"
import { generateWhatsAppLink, generateOrderInvoiceMessage } from "@/lib/whatsapp"
import { Loader2 } from "lucide-react"
import Link from "next/link"

export default function CheckoutPage() {
  const { items, getTotalPrice, clearCart } = useCartStore()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<{ email: string; full_name?: string; phone_number?: string } | null>(null)

  // Form state
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [useAccountInfo, setUseAccountInfo] = useState(false)

  useEffect(() => {
    if (items.length === 0) {
      router.push("/cart")
    }
  }, [items, router])

  useEffect(() => {
    const supabase = createClient()

    supabase.auth.getUser().then(async ({ data: { user: authUser } }) => {
      if (authUser) {
        const { data: profile } = await supabase.from("profiles").select("*").eq("id", authUser.id).single()

        setUser({
          email: authUser.email || "",
          full_name: profile?.full_name,
          phone_number: profile?.phone_number,
        })

        // Auto-fill if user exists
        if (profile) {
          setName(profile.full_name || "")
          setPhone(profile.phone_number || "")
          setEmail(authUser.email || "")
        }
      }
    })
  }, [])

  useEffect(() => {
    if (useAccountInfo && user) {
      setName(user.full_name || "")
      setEmail(user.email)
      setPhone(user.phone_number || "")
    }
  }, [useAccountInfo, user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      // Create order
      const orderResponse = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            id: item.photo.id,
            title: item.photo.title,
            price: item.photo.price,
          })),
          customerInfo: { name, email, phone },
        }),
      })

      const orderData = await orderResponse.json()

      if (!orderData.success) {
        throw new Error("Failed to create order")
      }

      // For now, we'll simulate payment success and redirect to WhatsApp
      // In production, integrate with actual Midtrans payment flow

      // Generate WhatsApp message
      const adminPhone = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP || "6281234567890" // Set your admin WA number
      const message = generateOrderInvoiceMessage(
        orderData.order.orderNumber,
        items.map((item) => ({ title: item.photo.title, price: item.photo.price })),
        getTotalPrice(),
      )

      const whatsappUrl = generateWhatsAppLink(adminPhone, message)

      // Update payment status to paid (in real scenario, this would be done by Midtrans webhook)
      await fetch("/api/update-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: orderData.order.id,
          status: "paid",
          transactionId: `TRX-${Date.now()}`,
        }),
      })

      // Clear cart
      clearCart()

      // Redirect to success page with WhatsApp link
      router.push(
        `/checkout/success?whatsapp=${encodeURIComponent(whatsappUrl)}&orderNumber=${orderData.order.orderNumber}`,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  if (items.length === 0) {
    return null
  }

  const totalPrice = getTotalPrice()

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Informasi Pembeli</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {user && (
                    <div className="flex items-center space-x-2 p-4 bg-muted rounded-lg">
                      <Checkbox
                        id="useAccount"
                        checked={useAccountInfo}
                        onCheckedChange={(checked) => setUseAccountInfo(checked as boolean)}
                      />
                      <Label htmlFor="useAccount" className="cursor-pointer">
                        Gunakan informasi akun saya
                      </Label>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Nama Lengkap <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">
                      Nomor WhatsApp <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="08123456789"
                    />
                    <p className="text-xs text-muted-foreground">
                      Nomor ini akan digunakan untuk mengirim invoice dan foto HD
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email (Opsional)</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@example.com"
                    />
                  </div>

                  {error && <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

                  {!user && (
                    <div className="p-4 bg-muted rounded-lg text-sm">
                      <p className="mb-2">
                        Sudah punya akun?{" "}
                        <Link href={`/auth/login?redirect=/checkout`} className="underline font-medium">
                          Login
                        </Link>{" "}
                        untuk checkout lebih cepat
                      </p>
                    </div>
                  )}

                  <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Memproses...
                      </>
                    ) : (
                      "Lanjutkan ke Pembayaran"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Ringkasan Pesanan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {items.map((item) => (
                    <div key={item.photo.id} className="flex justify-between text-sm">
                      <span className="truncate flex-1 mr-2">{item.photo.title}</span>
                      <span className="font-medium">
                        {item.photo.price === 0 ? "Gratis" : `Rp ${item.photo.price.toLocaleString("id-ID")}`}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between">
                    <span className="font-semibold">Total</span>
                    <span className="font-bold text-lg">
                      {totalPrice === 0 ? "Gratis" : `Rp ${totalPrice.toLocaleString("id-ID")}`}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground pt-2">
                  <p>
                    Setelah pembayaran, invoice akan dikirim ke WhatsApp Admin untuk memproses foto HD tanpa watermark.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
