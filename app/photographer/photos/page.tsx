import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { Upload } from "lucide-react"
import Image from "next/image"

export default async function PhotographerPhotosPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?redirect=/photographer/photos")
  }

  const { data: photos } = await supabase
    .from("photos")
    .select("*")
    .eq("photographer_id", user.id)
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Foto Saya</h1>
            <p className="text-muted-foreground">Kelola koleksi foto Anda</p>
          </div>
          <Button asChild>
            <Link href="/photographer/upload">
              <Upload className="h-4 w-4 mr-2" />
              Upload Foto
            </Link>
          </Button>
        </div>

        {photos && photos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {photos.map((photo) => (
              <Card key={photo.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="relative aspect-square">
                    <Image
                      src={photo.thumbnail_url || "/placeholder.svg"}
                      alt={photo.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium truncate">{photo.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {photo.price === 0 ? "Gratis" : `Rp ${photo.price.toLocaleString("id-ID")}`}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">Anda belum memiliki foto.</p>
            <Button asChild>
              <Link href="/photographer/upload">
                <Upload className="h-4 w-4 mr-2" />
                Upload Foto Pertama
              </Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
