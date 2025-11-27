// Medical imaging processing utilities

export interface VolumeData {
  data: Float32Array
  dimensions: [number, number, number]
  voxelSize: [number, number, number]
  dataRange: [number, number]
}

export interface SegmentationOptions {
  method: "threshold" | "region-growing" | "deep-learning"
  targetStructure: "brain" | "skull" | "tumor" | "custom"
  threshold?: number
  seedPoint?: [number, number, number]
}

export interface MeshData {
  vertices: Float32Array
  indices: Uint32Array
  normals: Float32Array
  vertexCount: number
  faceCount: number
}

/**
 * Parse NIfTI file header and extract volume data
 */
export async function parseNIfTI(buffer: ArrayBuffer): Promise<VolumeData> {
  // Simplified NIfTI parsing - in production, use a library like nifti-reader-js
  const view = new DataView(buffer)

  // Read header (simplified)
  const dim1 = view.getInt16(40, true)
  const dim2 = view.getInt16(42, true)
  const dim3 = view.getInt16(44, true)

  const pixdim1 = view.getFloat32(80, true)
  const pixdim2 = view.getFloat32(84, true)
  const pixdim3 = view.getFloat32(88, true)

  // Extract voxel data (starting at byte 352 for NIfTI-1)
  const dataOffset = 352
  const voxelCount = dim1 * dim2 * dim3
  const data = new Float32Array(voxelCount)

  // Read voxel values
  for (let i = 0; i < voxelCount; i++) {
    data[i] = view.getFloat32(dataOffset + i * 4, true)
  }

  // Calculate data range
  let min = Number.POSITIVE_INFINITY
  let max = Number.NEGATIVE_INFINITY
  for (let i = 0; i < data.length; i++) {
    if (data[i] < min) min = data[i]
    if (data[i] > max) max = data[i]
  }

  return {
    data,
    dimensions: [dim1, dim2, dim3],
    voxelSize: [pixdim1, pixdim2, pixdim3],
    dataRange: [min, max],
  }
}

/**
 * Perform threshold-based segmentation
 */
export function thresholdSegmentation(volume: VolumeData, threshold: number): Uint8Array {
  const segmented = new Uint8Array(volume.data.length)

  for (let i = 0; i < volume.data.length; i++) {
    segmented[i] = volume.data[i] > threshold ? 1 : 0
  }

  return segmented
}

/**
 * Perform region growing segmentation
 */
export function regionGrowingSegmentation(
  volume: VolumeData,
  seedPoint: [number, number, number],
  threshold: number,
): Uint8Array {
  const [dimX, dimY, dimZ] = volume.dimensions
  const segmented = new Uint8Array(volume.data.length)
  const visited = new Uint8Array(volume.data.length)

  const getIndex = (x: number, y: number, z: number) => {
    return z * dimX * dimY + y * dimX + x
  }

  const queue: [number, number, number][] = [seedPoint]
  const seedValue = volume.data[getIndex(...seedPoint)]

  while (queue.length > 0) {
    const [x, y, z] = queue.shift()!
    const idx = getIndex(x, y, z)

    if (visited[idx]) continue
    visited[idx] = 1

    const value = volume.data[idx]
    if (Math.abs(value - seedValue) <= threshold) {
      segmented[idx] = 1

      // Add neighbors
      const neighbors: [number, number, number][] = [
        [x + 1, y, z],
        [x - 1, y, z],
        [x, y + 1, z],
        [x, y - 1, z],
        [x, y, z + 1],
        [x, y, z - 1],
      ]

      for (const [nx, ny, nz] of neighbors) {
        if (nx >= 0 && nx < dimX && ny >= 0 && ny < dimY && nz >= 0 && nz < dimZ) {
          queue.push([nx, ny, nz])
        }
      }
    }
  }

  return segmented
}

/**
 * Generate 3D mesh from segmented volume using Marching Cubes algorithm
 */
export function generateMesh(volume: VolumeData, segmentation: Uint8Array, isoValue = 0.5): MeshData {
  const [dimX, dimY, dimZ] = volume.dimensions
  const [voxelX, voxelY, voxelZ] = volume.voxelSize

  const vertices: number[] = []
  const indices: number[] = []
  const normals: number[] = []

  // Simplified marching cubes - in production, use a proper implementation
  // This is a basic surface extraction

  const getIndex = (x: number, y: number, z: number) => {
    return z * dimX * dimY + y * dimX + x
  }

  const getValue = (x: number, y: number, z: number) => {
    if (x < 0 || x >= dimX || y < 0 || y >= dimY || z < 0 || z >= dimZ) {
      return 0
    }
    return segmentation[getIndex(x, y, z)]
  }

  // Extract surface vertices
  for (let z = 0; z < dimZ - 1; z++) {
    for (let y = 0; y < dimY - 1; y++) {
      for (let x = 0; x < dimX - 1; x++) {
        const v000 = getValue(x, y, z)
        const v100 = getValue(x + 1, y, z)
        const v010 = getValue(x, y + 1, z)
        const v110 = getValue(x + 1, y + 1, z)
        const v001 = getValue(x, y, z + 1)
        const v101 = getValue(x + 1, y, z + 1)
        const v011 = getValue(x, y + 1, z + 1)
        const v111 = getValue(x + 1, y + 1, z + 1)

        // Check if this voxel is on the surface
        const sum = v000 + v100 + v010 + v110 + v001 + v101 + v011 + v111
        if (sum > 0 && sum < 8) {
          // Add vertices for this surface voxel
          const baseIdx = vertices.length / 3

          // Create a simple cube representation
          vertices.push(
            x * voxelX,
            y * voxelY,
            z * voxelZ,
            (x + 1) * voxelX,
            y * voxelY,
            z * voxelZ,
            (x + 1) * voxelX,
            (y + 1) * voxelY,
            z * voxelZ,
            x * voxelX,
            (y + 1) * voxelY,
            z * voxelZ,
            x * voxelX,
            y * voxelY,
            (z + 1) * voxelZ,
            (x + 1) * voxelX,
            y * voxelY,
            (z + 1) * voxelZ,
            (x + 1) * voxelX,
            (y + 1) * voxelY,
            (z + 1) * voxelZ,
            x * voxelX,
            (y + 1) * voxelY,
            (z + 1) * voxelZ,
          )

          // Add indices for cube faces
          const faces = [
            [0, 1, 2],
            [0, 2, 3], // front
            [4, 6, 5],
            [4, 7, 6], // back
            [0, 4, 5],
            [0, 5, 1], // bottom
            [2, 6, 7],
            [2, 7, 3], // top
            [0, 3, 7],
            [0, 7, 4], // left
            [1, 5, 6],
            [1, 6, 2], // right
          ]

          for (const face of faces) {
            indices.push(baseIdx + face[0], baseIdx + face[1], baseIdx + face[2])
          }

          // Add normals (simplified)
          for (let i = 0; i < 8; i++) {
            normals.push(0, 0, 1)
          }
        }
      }
    }
  }

  return {
    vertices: new Float32Array(vertices),
    indices: new Uint32Array(indices),
    normals: new Float32Array(normals),
    vertexCount: vertices.length / 3,
    faceCount: indices.length / 3,
  }
}

/**
 * Optimize mesh by reducing vertex count
 */
export function optimizeMesh(mesh: MeshData, targetReduction = 0.5): MeshData {
  // Simplified mesh optimization - in production, use proper decimation algorithms
  // For now, just return the original mesh
  return mesh
}

/**
 * Calculate mesh normals for proper lighting
 */
export function calculateNormals(mesh: MeshData): Float32Array {
  const normals = new Float32Array(mesh.vertices.length)

  // Calculate face normals and accumulate at vertices
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const i0 = mesh.indices[i] * 3
    const i1 = mesh.indices[i + 1] * 3
    const i2 = mesh.indices[i + 2] * 3

    const v0x = mesh.vertices[i0]
    const v0y = mesh.vertices[i0 + 1]
    const v0z = mesh.vertices[i0 + 2]

    const v1x = mesh.vertices[i1]
    const v1y = mesh.vertices[i1 + 1]
    const v1z = mesh.vertices[i1 + 2]

    const v2x = mesh.vertices[i2]
    const v2y = mesh.vertices[i2 + 1]
    const v2z = mesh.vertices[i2 + 2]

    // Calculate edge vectors
    const e1x = v1x - v0x
    const e1y = v1y - v0y
    const e1z = v1z - v0z

    const e2x = v2x - v0x
    const e2y = v2y - v0y
    const e2z = v2z - v0z

    // Calculate cross product (face normal)
    const nx = e1y * e2z - e1z * e2y
    const ny = e1z * e2x - e1x * e2z
    const nz = e1x * e2y - e1y * e2x

    // Accumulate at each vertex
    normals[i0] += nx
    normals[i0 + 1] += ny
    normals[i0 + 2] += nz

    normals[i1] += nx
    normals[i1 + 1] += ny
    normals[i1 + 2] += nz

    normals[i2] += nx
    normals[i2 + 1] += ny
    normals[i2 + 2] += nz
  }

  // Normalize
  for (let i = 0; i < normals.length; i += 3) {
    const length = Math.sqrt(
      normals[i] * normals[i] + normals[i + 1] * normals[i + 1] + normals[i + 2] * normals[i + 2],
    )

    if (length > 0) {
      normals[i] /= length
      normals[i + 1] /= length
      normals[i + 2] /= length
    }
  }

  return normals
}
