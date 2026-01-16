import { createClient } from "@/lib/supabase/server"
import { PhotoCard } from "@/components/photo-card"
import { Navbar } from "@/components/navbar"
import { ManualSyncButton } from "@/components/manual-sync-button"
import type { Photo } from "@/lib/types"

export const revalidate = 300 // Revalidate every 5 minutes

export default async function HomePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: photos, error } = await supabase.from("photos").select("*").order("created_at", { ascending: false })

  if (error) {
    console.error("[v0] Error fetching photos:", error)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold">Galeri Foto</h1>
            {user && <ManualSyncButton />}
          </div>
          <p className="text-muted-foreground">
            Jelajahi koleksi foto berkualitas. Tambahkan ke keranjang dan dapatkan versi HD tanpa watermark.
          </p>
        </div>

        {photos && photos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {photos.map((photo) => (
              <PhotoCard key={photo.id} photo={photo as Photo} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Belum ada foto yang tersedia.</p>
          </div>
        )}
      </main>
    </div>
  )
}
