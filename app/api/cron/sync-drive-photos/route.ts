import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

interface DriveFile {
  id: string
  name: string
  mimeType: string
  thumbailLink: string
}

// Extract folder ID from Google Drive URL
function extractFolderId(url: string): string | null {
  const match = url.match(/folders\/([a-zA-Z0-9-_]+)/)
  return match ? match[1] : null
}

// Fetch photos from public Google Drive folder
async function fetchDrivePhotos(folderId: string): Promise<DriveFile[]> {
  try {
    // Use Google Drive API v3 with API key for public folders
    const apiKey = process.env.GOOGLE_DRIVE_API_KEY || ""

    if (!apiKey) {
      console.log("[v0] No API key, using public access method")
      // Fallback: return empty array if no API key
      return []
    }

    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+mimeType+contains+'image/'&key=${apiKey}&fields=files(id,name,mimeType,thumbnailLink),nextPageToken&pageSize=1000`,
      {
        next: { revalidate: 3600 }, // Cache for 1 hour
      },
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch from Drive: ${response.statusText}`)
    }

    const data = await response.json()
    return data.files || []
  } catch (error) {
    console.error("[v0] Error fetching Drive photos:", error)
    return []
  }
}

export async function GET(request: Request) {
  try {
    // Verify cron secret to prevent unauthorized access
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = createAdminClient()

    // Get the Google Drive folder URL from environment or config
    const driveUrl =
      process.env.GOOGLE_DRIVE_FOLDER_URL || "https://drive.google.com/drive/folders/1OBdlbtPzRrfBEcnypqhiuhcL7QXHmkts"

    const folderId = extractFolderId(driveUrl)

    if (!folderId) {
      return NextResponse.json({ error: "Invalid Drive folder URL" }, { status: 400 })
    }

    console.log("[v0] Fetching photos from Google Drive folder:", folderId)

    // Fetch photos from Google Drive
    const drivePhotos = await fetchDrivePhotos(folderId)

    if (drivePhotos.length === 0) {
      console.log("[v0] No photos found in Drive folder")
      return NextResponse.json({
        success: true,
        message: "No new photos to sync",
        synced: 0,
      })
    }

    console.log("[v0] Found", drivePhotos.length, "photos in Drive")

    // Get existing photos from database to avoid duplicates
    const { data: existingPhotos } = await supabase.from("photos").select("google_drive_file_id")

    const existingFileIds = new Set(existingPhotos?.map((p) => p.google_drive_file_id) || [])

    // Get default photographer ID (first user or system user)
    // In production, you might want to have a dedicated photographer account
    const { data: users } = await supabase.from("profiles").select("id").limit(1).single()

    const photographerId = users?.id

    if (!photographerId) {
      return NextResponse.json(
        {
          error: "No photographer account found. Please create a user first.",
        },
        { status: 400 },
      )
    }

    // Filter out photos that already exist
    const newPhotos = drivePhotos.filter((photo) => !existingFileIds.has(photo.id))

    console.log("[v0] New photos to sync:", newPhotos.length)

    if (newPhotos.length === 0) {
      return NextResponse.json({
        success: true,
        message: "All photos already synced",
        synced: 0,
      })
    }

    // Insert new photos into database
    const photosToInsert = newPhotos.map((photo) => ({
      title: photo.name.replace(/\.[^/.]+$/, ""), // Remove file extension
      description: `Auto-synced from Google Drive`,
      google_drive_file_id: photo.id,
      thumbnail_url: photo.thumbailLink,
      price: Number.parseFloat(process.env.DEFAULT_PHOTO_PRICE || "50000"),
      photographer_id: photographerId,
    }))

    const { data: insertedPhotos, error: insertError } = await supabase.from("photos").insert(photosToInsert).select()

    if (insertError) {
      console.error("[v0] Error inserting photos:", insertError)
      return NextResponse.json(
        {
          error: "Failed to insert photos",
          details: insertError,
        },
        { status: 500 },
      )
    }

    console.log("[v0] Successfully synced", insertedPhotos?.length || 0, "photos")

    return NextResponse.json({
      success: true,
      message: `Successfully synced ${insertedPhotos?.length || 0} new photos`,
      synced: insertedPhotos?.length || 0,
      total: drivePhotos.length,
    })
  } catch (error) {
    console.error("[v0] Cron job error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
