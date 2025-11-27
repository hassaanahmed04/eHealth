import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file type
    const validExtensions = [".nii", ".nii.gz", ".dcm"]
    const isValid = validExtensions.some((ext) => file.name.toLowerCase().endsWith(ext))

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid file type. Supported formats: NIfTI (.nii, .nii.gz), DICOM (.dcm)" },
        { status: 400 },
      )
    }

    // Validate file size (max 500MB)
    const maxSize = 500 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json({ error: "File too large. Maximum size is 500MB" }, { status: 400 })
    }

    // In production, you would:
    // 1. Store the file in cloud storage (Vercel Blob, S3, etc.)
    // 2. Save metadata to database
    // 3. Queue processing job

    // For now, return success with file info
    return NextResponse.json({
      success: true,
      file: {
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error("[v0] Upload error:", error)
    return NextResponse.json({ error: "Failed to upload file" }, { status: 500 })
  }
}
