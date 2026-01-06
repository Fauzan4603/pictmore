"use client"

import { useCartStore } from "@/lib/cart-store"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Trash2, ShoppingBag } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function CartPage() {
  const { items, removeItem, getTotalPrice, clearCart } = useCartStore()

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8 flex flex-col items-center justify-center">
          <ShoppingBag className="h-24 w-24 text-muted-foreground/50 mb-4" />
          <h2 className="text-2xl font-semibold mb-2">Keranjang Kosong</h2>
          <p className="text-muted-foreground mb-6">Belum ada foto di keranjang Anda.</p>
          <Button asChild>
            <Link href="/">Jelajahi Foto</Link>
          </Button>
        </main>
      </div>
    )
  }

  const totalPrice = getTotalPrice()

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Keranjang Belanja</h1>
            <p className="text-muted-foreground">{items.length} foto dipilih</p>
          </div>
          <Button variant="outline" onClick={clearCart}>
            Kosongkan Keranjang
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <Card key={item.photo.id}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                      <Image
                        src={item.photo.thumbnail_url || "/placeholder.svg"}
                        alt={item.photo.title}
                        fill
                        className="object-cover"
                        sizes="96px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium mb-1 truncate">{item.photo.title}</h3>
                      {item.photo.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{item.photo.description}</p>
                      )}
                      <p className="text-sm font-medium">
                        {item.photo.price === 0 ? "Gratis" : `Rp ${item.photo.price.toLocaleString("id-ID")}`}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => removeItem(item.photo.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-4">Ringkasan Pesanan</h2>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Jumlah Foto</span>
                    <span className="font-medium">{items.length} foto</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">
                      {totalPrice === 0 ? "Gratis" : `Rp ${totalPrice.toLocaleString("id-ID")}`}
                    </span>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between">
                      <span className="font-semibold">Total</span>
                      <span className="font-bold text-lg">
                        {totalPrice === 0 ? "Gratis" : `Rp ${totalPrice.toLocaleString("id-ID")}`}
                      </span>
                    </div>
                  </div>
                </div>
                <Button asChild className="w-full" size="lg">
                  <Link href="/checkout">Lanjut ke Pembayaran</Link>
                </Button>
                <Button asChild variant="ghost" className="w-full mt-2">
                  <Link href="/">Lanjut Belanja</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
