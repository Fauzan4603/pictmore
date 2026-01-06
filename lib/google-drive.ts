// Google Drive integration utilities

export interface GoogleDrivePhoto {
  id: string
  name: string
  mimeType: string
  thumbnailLink?: string
  webViewLink?: string
}

/**
 * Get thumbnail URL from Google Drive file ID
 */
export function getDriveThumbnailUrl(fileId: string, size = 400): string {
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w${size}`
}

/**
 * Get direct view URL from Google Drive file ID
 */
export function getDriveViewUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${fileId}/view`
}

/**
 * Extract file ID from Google Drive URL
 */
export function extractFileIdFromUrl(url: string): string | null {
  const patterns = [/\/file\/d\/([a-zA-Z0-9_-]+)/, /id=([a-zA-Z0-9_-]+)/, /\/folders\/([a-zA-Z0-9_-]+)/]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) {
      return match[1]
    }
  }

  return null
}

/**
 * Check if a file ID is valid format
 */
export function isValidDriveFileId(fileId: string): boolean {
  return /^[a-zA-Z0-9_-]+$/.test(fileId)
}
