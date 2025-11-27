import { type NextRequest, NextResponse } from "next/server"
import {
  parseNIfTI,
  thresholdSegmentation,
  regionGrowingSegmentation,
  generateMesh,
  calculateNormals,
  type VolumeData,
  type MeshData,
} from "@/lib/medical-processing"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const method = formData.get("method") as string
    const targetStructure = formData.get("targetStructure") as string
    const meshQuality = formData.get("meshQuality") as string

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Read file buffer
    const buffer = await file.arrayBuffer()

    // Parse medical imaging file
    let volumeData: VolumeData

    if (file.name.endsWith(".nii") || file.name.endsWith(".nii.gz")) {
      volumeData = await parseNIfTI(buffer)
    } else {
      return NextResponse.json({ error: "Unsupported file format. Please use NIfTI (.nii, .nii.gz)" }, { status: 400 })
    }

    // Perform segmentation
    let segmentation: Uint8Array
    const [min, max] = volumeData.dataRange
    const threshold = min + (max - min) * 0.5 // Use middle value as threshold

    if (method === "threshold") {
      segmentation = thresholdSegmentation(volumeData, threshold)
    } else if (method === "region-growing") {
      // Use center of volume as seed point
      const seedPoint: [number, number, number] = [
        Math.floor(volumeData.dimensions[0] / 2),
        Math.floor(volumeData.dimensions[1] / 2),
        Math.floor(volumeData.dimensions[2] / 2),
      ]
      segmentation = regionGrowingSegmentation(volumeData, seedPoint, threshold * 0.1)
    } else {
      // Default to threshold
      segmentation = thresholdSegmentation(volumeData, threshold)
    }

    // Generate 3D mesh
    const mesh: MeshData = generateMesh(volumeData, segmentation)

    // Calculate proper normals
    mesh.normals = calculateNormals(mesh)

    // Return mesh data
    return NextResponse.json({
      success: true,
      volumeInfo: {
        dimensions: volumeData.dimensions,
        voxelSize: volumeData.voxelSize,
        dataRange: volumeData.dataRange,
      },
      mesh: {
        vertices: Array.from(mesh.vertices),
        indices: Array.from(mesh.indices),
        normals: Array.from(mesh.normals),
        vertexCount: mesh.vertexCount,
        faceCount: mesh.faceCount,
      },
    })
  } catch (error) {
    console.error("[v0] Processing error:", error)
    return NextResponse.json(
      { error: "Failed to process file", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
