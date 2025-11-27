"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { ModelViewer } from "@/components/model-viewer"
import { AnnotationTool, type Annotation } from "@/components/annotation-tool"
import { MeasurementTool, type Measurement } from "@/components/measurement-tool"
import { LayerControl, type Layer } from "@/components/layer-control"
import { QRCodeGenerator } from "@/components/qr-code-generator"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Download, Share2, Maximize2, Smartphone, Camera, QrCode } from "lucide-react"
import Link from "next/link"
import type { DemoModel } from "@/lib/demo-models"

interface MeshData {
  vertices: number[]
  indices: number[]
  normals: number[]
  vertexCount: number
  faceCount: number
  color?: string
  name?: string
}

export default function Viewer3DPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [meshData, setMeshData] = useState<MeshData | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [annotations, setAnnotations] = useState<Annotation[]>([])
  const [measurements, setMeasurements] = useState<Measurement[]>([])
  const [showQRCode, setShowQRCode] = useState(false)
  const [arUrl, setArUrl] = useState("")
  const [modelId, setModelId] = useState<string>("")
  const [layers, setLayers] = useState<Layer[]>([
    { id: "1", name: "Brain Tissue", visible: true, opacity: 1, color: "#4a90e2" },
    { id: "2", name: "Skull", visible: true, opacity: 0.3, color: "#ec7063" },
    { id: "3", name: "Blood Vessels", visible: false, opacity: 0.8, color: "#52c41a" },
  ])

  useEffect(() => {
    const storedModel = sessionStorage.getItem("currentModel")

    if (storedModel) {
      try {
        const model: DemoModel = JSON.parse(storedModel)
        const meshFromDemo: MeshData = {
          vertices: model.vertices,
          indices: model.indices,
          normals: model.normals,
          vertexCount: model.vertices.length / 3,
          faceCount: model.indices.length / 3,
          color: model.color,
          name: model.name,
        }
        setMeshData(meshFromDemo)
        setModelId(model.id)

        const baseUrl = typeof window !== "undefined" ? window.location.origin : ""
        const fullArUrl = `${baseUrl}/viewer/ar?modelId=${model.id}`
        setArUrl(fullArUrl)

        return
      } catch (error) {
        console.error("[v0] Failed to load demo model:", error)
      }
    }

    const sampleMesh: MeshData = {
      vertices: generateSampleVertices(),
      indices: generateSampleIndices(),
      normals: generateSampleNormals(),
      vertexCount: 0,
      faceCount: 0,
      name: "Sample Model",
    }
    sampleMesh.vertexCount = sampleMesh.vertices.length / 3
    sampleMesh.faceCount = sampleMesh.indices.length / 3

    setMeshData(sampleMesh)
  }, []) // Empty dependency array to run only once on mount

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  const handleViewInAR = () => {
    if (meshData) {
      const modelForAR = {
        vertices: meshData.vertices,
        indices: meshData.indices,
        normals: meshData.normals,
        color: meshData.color || "#4a90e2",
        name: meshData.name || "3D Model",
      }
      sessionStorage.setItem("currentModel", JSON.stringify(modelForAR))
    }
    router.push("/viewer/ar")
  }

  const handleAddAnnotation = (annotation: Omit<Annotation, "id" | "createdAt">) => {
    const newAnnotation: Annotation = {
      ...annotation,
      id: Math.random().toString(36).substring(7),
      createdAt: new Date(),
    }
    setAnnotations([...annotations, newAnnotation])
  }

  const handleDeleteAnnotation = (id: string) => {
    setAnnotations(annotations.filter((a) => a.id !== id))
  }

  const handleSelectAnnotation = (id: string) => {
    console.log("[v0] Selected annotation:", id)
  }

  const handleAddMeasurement = () => {
    const newMeasurement: Measurement = {
      id: Math.random().toString(36).substring(7),
      start: [0, 0, 0],
      end: [10, 10, 10],
      distance: Math.random() * 50 + 10,
      unit: "mm",
      createdAt: new Date(),
    }
    setMeasurements([...measurements, newMeasurement])
  }

  const handleDeleteMeasurement = (id: string) => {
    setMeasurements(measurements.filter((m) => m.id !== id))
  }

  const handleSelectMeasurement = (id: string) => {
    console.log("[v0] Selected measurement:", id)
  }

  const handleToggleLayerVisibility = (id: string) => {
    setLayers(layers.map((layer) => (layer.id === id ? { ...layer, visible: !layer.visible } : layer)))
  }

  const handleChangeLayerOpacity = (id: string, opacity: number) => {
    setLayers(layers.map((layer) => (layer.id === id ? { ...layer, opacity } : layer)))
  }

  const handleChangeLayerColor = (id: string, color: string) => {
    setLayers(layers.map((layer) => (layer.id === id ? { ...layer, color } : layer)))
  }

  const handleTakeScreenshot = () => {
    console.log("[v0] Taking screenshot...")
    // In a real implementation, this would capture the canvas
  }

  if (!meshData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading 3D model...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/viewer">
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">{meshData.name || "3D Model Viewer"}</h1>
              <p className="text-sm text-muted-foreground">Interactive medical imaging visualization</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleTakeScreenshot}>
              <Camera className="w-4 h-4" />
              Screenshot
            </Button>
            <Button variant="outline" size="sm">
              <Share2 className="w-4 h-4" />
              Share
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4" />
              Export
            </Button>
            <Button variant="outline" size="sm" onClick={toggleFullscreen}>
              <Maximize2 className="w-4 h-4" />
              Fullscreen
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-[1fr_300px] gap-6">
          {/* 3D Viewer */}
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <div className="relative w-full h-[600px] bg-black">
                <ModelViewer
                  vertices={meshData.vertices}
                  indices={meshData.indices}
                  normals={meshData.normals}
                  className="w-full h-full"
                />
              </div>
            </CardContent>
          </Card>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Model Information</CardTitle>
                <CardDescription>3D mesh statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Vertices</p>
                    <p className="text-lg font-semibold text-foreground">{meshData.vertexCount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Faces</p>
                    <p className="text-lg font-semibold text-foreground">{meshData.faceCount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Format</p>
                    <p className="text-lg font-semibold text-foreground">NIfTI</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {arUrl && showQRCode && (
              <QRCodeGenerator
                url={arUrl}
                title="Scan to View in AR"
                description="Open this model on your mobile device"
              />
            )}

            <LayerControl
              layers={layers}
              onToggleVisibility={handleToggleLayerVisibility}
              onChangeOpacity={handleChangeLayerOpacity}
              onChangeColor={handleChangeLayerColor}
            />

            <AnnotationTool
              annotations={annotations}
              onAdd={handleAddAnnotation}
              onDelete={handleDeleteAnnotation}
              onSelect={handleSelectAnnotation}
            />

            <MeasurementTool
              measurements={measurements}
              onAdd={handleAddMeasurement}
              onDelete={handleDeleteMeasurement}
              onSelect={handleSelectMeasurement}
            />

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button variant="default" className="w-full justify-start gap-2" size="sm" onClick={handleViewInAR}>
                    <Smartphone className="w-4 h-4" />
                    View in AR
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start gap-2 bg-transparent"
                    size="sm"
                    onClick={() => setShowQRCode(!showQRCode)}
                  >
                    <QrCode className="w-4 h-4" />
                    {showQRCode ? "Hide" : "Show"} QR Code
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

function generateSampleVertices(): number[] {
  const vertices: number[] = []
  const radius = 50
  const segments = 32

  for (let lat = 0; lat <= segments; lat++) {
    const theta = (lat * Math.PI) / segments
    const sinTheta = Math.sin(theta)
    const cosTheta = Math.cos(theta)

    for (let lon = 0; lon <= segments; lon++) {
      const phi = (lon * 2 * Math.PI) / segments
      const sinPhi = Math.sin(phi)
      const cosPhi = Math.cos(phi)

      const x = cosPhi * sinTheta
      const y = cosTheta
      const z = sinPhi * sinTheta

      vertices.push(radius * x, radius * y, radius * z)
    }
  }

  return vertices
}

function generateSampleIndices(): number[] {
  const indices: number[] = []
  const segments = 32

  for (let lat = 0; lat < segments; lat++) {
    for (let lon = 0; lon < segments; lon++) {
      const first = lat * (segments + 1) + lon
      const second = first + segments + 1

      indices.push(first, second, first + 1)
      indices.push(second, second + 1, first + 1)
    }
  }

  return indices
}

function generateSampleNormals(): number[] {
  const normals: number[] = []
  const segments = 32

  for (let lat = 0; lat <= segments; lat++) {
    const theta = (lat * Math.PI) / segments
    const sinTheta = Math.sin(theta)
    const cosTheta = Math.cos(theta)

    for (let lon = 0; lon <= segments; lon++) {
      const phi = (lon * 2 * Math.PI) / segments
      const sinPhi = Math.sin(phi)
      const cosPhi = Math.cos(phi)

      const x = cosPhi * sinTheta
      const y = cosTheta
      const z = sinPhi * sinTheta

      normals.push(x, y, z)
    }
  }

  return normals
}
