
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { NextResponse } from "next/server"

interface DriveFile {
  id: string
  name: string
  mimeType: string
  thumbnailLink: string
}

async function fetchPublicDrivePhotos(folderId: string): Promise<DriveFile[]> {
  try {
    console.log("[v0] Fetching from public folder:", folderId)

    // Try using Google Drive API v3 with API key
    const apiKey = process.env.GOOGLE_DRIVE_API_KEY

    if (apiKey) {
      console.log("[v0] Using API key for Drive access");
      const response = await fetch(
        `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+mimeType+contains+'image/'&fields=files(id,name,mimeType,thumbnailLink),nextPageToken&pageSize=1000&key=${apiKey}`,
        { cache: "no-store" },
      )


      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Drive API response:", data)
        return data.files || []
      }

      console.error("[v0] Drive API error:", response.status, response.statusText)
    }

    // Fallback: Return empty array and suggest manual upload
    console.log("[v0] No API key found, returning empty array")
    return []
  } catch (error) {
    console.error("[v0] Error fetching Drive photos:", error)
    return []
  }
}

// Manual sync endpoint for photographers
export async function POST() {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("[v0] Manual sync triggered by user:", user.id)

    const adminSupabase = createAdminClient()

    // Get the Google Drive folder URL
    const driveUrl =
      process.env.GOOGLE_DRIVE_FOLDER_URL || "https://drive.google.com/drive/folders/1OBdlbtPzRrfBEcnypqhiuhcL7QXHmkts"

    const folderId = driveUrl.match(/folders\/([a-zA-Z0-9-_]+)/)?.[1]

    if (!folderId) {
      return NextResponse.json({ error: "Invalid Drive folder URL" }, { status: 400 })
    }

    // Fetch photos from Google Drive
    const drivePhotos = await fetchPublicDrivePhotos(folderId)

    console.log("[v0] Found", drivePhotos.length, "photos in Drive")

    if (drivePhotos.length === 0 && !process.env.GOOGLE_DRIVE_API_KEY) {
      return NextResponse.json({
        success: false,
        error: "Google Drive API key not configured",
        message:
          "Silakan tambahkan GOOGLE_DRIVE_API_KEY ke environment variables atau upload foto manual di /photographer/upload",
        newPhotosCount: 0,
        existingPhotosCount: 0,
      })
    }

    if (drivePhotos.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No photos found in Drive folder",
        newPhotosCount: 0,
        existingPhotosCount: 0,
      })
    }

    // Get existing photos from database
    const { data: existingPhotos } = await adminSupabase.from("photos").select("google_drive_file_id")

    const existingFileIds = new Set(existingPhotos?.map((p) => p.google_drive_file_id) || [])

    console.log("[v0] Existing photos in DB:", existingFileIds.size)

    // Filter new photos
    const newPhotos = drivePhotos.filter((photo) => !existingFileIds.has(photo.id))

    console.log("[v0] New photos to insert:", newPhotos.length)

    if (newPhotos.length === 0) {
      return NextResponse.json({
        success: true,
        message: "All photos already synced",
        newPhotosCount: 0,
        existingPhotosCount: existingFileIds.size,
      })
    }

    // Insert new photos with current user as photographer
    const photosToInsert = newPhotos.map((photo) => ({
      title: photo.name.replace(/\.[^/.]+$/, ""), // Remove extension
      description: `Auto-synced from Google Drive`,
      google_drive_file_id: photo.id,
      thumbnail_url: photo.thumbnailLink,
      price: Number.parseFloat(process.env.DEFAULT_PHOTO_PRICE || "50000"),
      photographer_id: user.id,
    }))

    console.log("[v0] Inserting photos:", photosToInsert.length, "items")

    const { data: insertedPhotos, error: insertError } = await adminSupabase
      .from("photos")
      .insert(photosToInsert)
      .select()

    if (insertError) {
      console.error("[v0] Insert error:", insertError)
      return NextResponse.json(
        {
          error: "Failed to insert photos",
          details: insertError.message,
        },
        { status: 500 },
      )
    }

    console.log("[v0] Successfully inserted:", insertedPhotos?.length || 0, "photos")

    return NextResponse.json({
      success: true,
      message: `Sync berhasil! ${insertedPhotos?.length || 0} foto baru ditambahkan`,
      newPhotosCount: insertedPhotos?.length || 0,
      existingPhotosCount: existingFileIds.size,
    })
  } catch (error) {
    console.error("[v0] Manual sync error:", error)
    return NextResponse.json(
      {
        error: "Failed to trigger sync",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
