"use client"

import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShoppingCart, Check } from "lucide-react"
import type { Photo } from "@/lib/types"
import { useCartStore } from "@/lib/cart-store"
import { useState, useEffect } from "react"
import Image from "next/image"

interface PhotoCardProps {
  photo: Photo
}

export function PhotoCard({ photo }: PhotoCardProps) {
  const addItem = useCartStore((state) => state.addItem)
  const items = useCartStore((state) => state.items)
  const [isInCart, setIsInCart] = useState(false)

  useEffect(() => {
    setIsInCart(items.some((item) => item.photo.id === photo.id))
  }, [items, photo.id])

  const handleAddToCart = () => {
    addItem(photo)
  }

  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-shadow">
      <CardContent className="p-0">
        <div className="relative aspect-square overflow-hidden bg-muted">
          <Image
            src={photo.thumbnail_url || "/placeholder.svg"}
            alt={photo.title}
            fill
            unoptimized
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="absolute bottom-4 left-4 right-4 text-white">
              {photo.description && <p className="text-sm line-clamp-2">{photo.description}</p>}
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 flex flex-col gap-3">
        <div className="w-full flex items-start justify-between">
          <div className="flex-1 min-w-0">
            {/* <h3 className="font-medium truncate">{photo.title}</h3> */}
            <p className="text-sm text-muted-foreground">
              {photo.price === 0 ? "Gratis" : `Rp ${photo.price.toLocaleString("id-ID")}`}
            </p>
          </div>
        </div>
        <Button onClick={handleAddToCart} disabled={isInCart} className="w-full" size="sm">
          {isInCart ? (
            <>
              <Check className="h-4 w-4 mr-2" />
              Sudah di Keranjang
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4 mr-2" />
              Tambah ke Keranjang
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
