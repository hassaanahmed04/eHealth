// Demo 3D models for testing AR features without real MRI data
export interface DemoModel {
  id: string
  name: string
  description: string
  category: string
  vertices: number[]
  indices: number[]
  normals: number[]
  color: string
  thumbnail: string
}

// Generate a brain-like shape
function generateBrainModel(): { vertices: number[]; indices: number[]; normals: number[] } {
  const vertices: number[] = []
  const indices: number[] = []
  const normals: number[] = []

  const segments = 32
  const rings = 16
  const scale = 10 // Added scale multiplier for larger models

  for (let ring = 0; ring <= rings; ring++) {
    const v = ring / rings
    const phi = v * Math.PI

    for (let segment = 0; segment <= segments; segment++) {
      const u = segment / segments
      const theta = u * Math.PI * 2

      const bumpFreq = 8
      const bumpAmp = 0.15
      const bump = Math.sin(theta * bumpFreq) * Math.cos(phi * bumpFreq) * bumpAmp

      const x = (0.8 + bump) * Math.sin(phi) * Math.cos(theta) * scale
      const y = (1.0 + bump) * Math.cos(phi) * scale
      const z = (0.8 + bump) * Math.sin(phi) * Math.sin(theta) * scale

      vertices.push(x, y, z)

      const nx = Math.sin(phi) * Math.cos(theta)
      const ny = Math.cos(phi)
      const nz = Math.sin(phi) * Math.sin(theta)
      normals.push(nx, ny, nz)
    }
  }

  // Generate indices
  for (let ring = 0; ring < rings; ring++) {
    for (let segment = 0; segment < segments; segment++) {
      const a = ring * (segments + 1) + segment
      const b = a + segments + 1
      const c = a + 1
      const d = b + 1

      indices.push(a, b, c)
      indices.push(b, d, c)
    }
  }

  return { vertices, indices, normals }
}

// Generate a heart shape
function generateHeartModel(): { vertices: number[]; indices: number[]; normals: number[] } {
  const vertices: number[] = []
  const indices: number[] = []
  const normals: number[] = []

  const segments = 64
  const rings = 32
  const scale = 10 // Added scale multiplier

  for (let ring = 0; ring <= rings; ring++) {
    const v = ring / rings
    const phi = v * Math.PI

    for (let segment = 0; segment <= segments; segment++) {
      const u = segment / segments
      const theta = u * Math.PI * 2

      // Heart shape parametric equations
      const x = Math.sin(phi) * Math.sin(theta) * scale
      const y = (Math.cos(phi) - 0.3 * Math.pow(Math.sin(phi), 2) * Math.sin(theta)) * scale
      const z = 0.7 * Math.sin(phi) * Math.cos(theta) * scale

      vertices.push(x, y, z)

      // Approximate normals
      const nx = Math.sin(phi) * Math.sin(theta)
      const ny = Math.cos(phi)
      const nz = Math.sin(phi) * Math.cos(theta)
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz)
      normals.push(nx / len, ny / len, nz / len)
    }
  }

  for (let ring = 0; ring < rings; ring++) {
    for (let segment = 0; segment < segments; segment++) {
      const a = ring * (segments + 1) + segment
      const b = a + segments + 1
      const c = a + 1
      const d = b + 1

      indices.push(a, b, c)
      indices.push(b, d, c)
    }
  }

  return { vertices, indices, normals }
}

// Generate a skull shape
function generateSkullModel(): { vertices: number[]; indices: number[]; normals: number[] } {
  const vertices: number[] = []
  const indices: number[] = []
  const normals: number[] = []

  const segments = 32
  const rings = 16
  const scale = 10 // Added scale multiplier

  for (let ring = 0; ring <= rings; ring++) {
    const v = ring / rings
    const phi = v * Math.PI

    for (let segment = 0; segment <= segments; segment++) {
      const u = segment / segments
      const theta = u * Math.PI * 2

      // Skull-like shape (elongated sphere with jaw)
      const jawFactor = phi > Math.PI * 0.6 ? 1 + (phi - Math.PI * 0.6) * 2 : 1
      const x = 0.9 * Math.sin(phi) * Math.cos(theta) * jawFactor * scale
      const y = 1.1 * Math.cos(phi) * scale
      const z = 0.9 * Math.sin(phi) * Math.sin(theta) * jawFactor * scale

      vertices.push(x, y, z)

      const nx = Math.sin(phi) * Math.cos(theta)
      const ny = Math.cos(phi)
      const nz = Math.sin(phi) * Math.sin(theta)
      normals.push(nx, ny, nz)
    }
  }

  for (let ring = 0; ring < rings; ring++) {
    for (let segment = 0; segment < segments; segment++) {
      const a = ring * (segments + 1) + segment
      const b = a + segments + 1
      const c = a + 1
      const d = b + 1

      indices.push(a, b, c)
      indices.push(b, d, c)
    }
  }

  return { vertices, indices, normals }
}

// Generate a spine shape
function generateSpineModel(): { vertices: number[]; indices: number[]; normals: number[] } {
  const vertices: number[] = []
  const indices: number[] = []
  const normals: number[] = []

  const vertebrae = 12
  const segmentsPerVertebra = 16
  const scale = 10 // Added scale multiplier

  for (let v = 0; v < vertebrae; v++) {
    const yPos = ((v / vertebrae) * 2 - 1) * scale
    const radius = (0.15 + Math.sin(v * 0.5) * 0.05) * scale

    for (let s = 0; s <= segmentsPerVertebra; s++) {
      const theta = (s / segmentsPerVertebra) * Math.PI * 2
      const x = radius * Math.cos(theta)
      const z = radius * Math.sin(theta)

      vertices.push(x, yPos, z)
      normals.push(Math.cos(theta), 0, Math.sin(theta))
    }
  }

  for (let v = 0; v < vertebrae - 1; v++) {
    for (let s = 0; s < segmentsPerVertebra; s++) {
      const a = v * (segmentsPerVertebra + 1) + s
      const b = a + segmentsPerVertebra + 1
      const c = a + 1
      const d = b + 1

      indices.push(a, b, c)
      indices.push(b, d, c)
    }
  }

  return { vertices, indices, normals }
}

export const demoModels: DemoModel[] = [
  {
    id: "brain",
    name: "Human Brain",
    description: "Detailed brain model with cortical folds",
    category: "Neurological",
    ...generateBrainModel(),
    color: "#4a90e2",
    thumbnail: "/brain-scan-abstract.png",
  },
  {
    id: "heart",
    name: "Human Heart",
    description: "Anatomical heart with chambers",
    category: "Cardiovascular",
    ...generateHeartModel(),
    color: "#e24a4a",
    thumbnail: "/heart-anatomy.jpg",
  },
  {
    id: "skull",
    name: "Human Skull",
    description: "Complete cranial structure",
    category: "Skeletal",
    ...generateSkullModel(),
    color: "#e8e8e8",
    thumbnail: "/skull-xray.jpg",
  },
  {
    id: "spine",
    name: "Spinal Column",
    description: "Vertebral column with segments",
    category: "Skeletal",
    ...generateSpineModel(),
    color: "#d4a574",
    thumbnail: "/spine-anatomy.jpg",
  },
]

export function getDemoModel(id: string): DemoModel | undefined {
  return demoModels.find((model) => model.id === id)
}
