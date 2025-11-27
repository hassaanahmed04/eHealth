"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ARViewer } from "@/components/ar-viewer"
import { WebARViewer } from "@/components/web-ar-viewer"
import { ModelViewer } from "@/components/model-viewer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Monitor, Smartphone, Sparkles } from "lucide-react"
import { getDemoModel, type DemoModel } from "@/lib/demo-models"

interface MeshData {
  vertices: number[]
  indices: number[]
  normals: number[]
  color?: string
  name?: string
}

export default function ARViewerPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [meshData, setMeshData] = useState<MeshData | null>(null)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const [showDesktopViewer, setShowDesktopViewer] = useState(false)
  const [arMode, setArMode] = useState<"webxr" | "web" | null>(null)

  useEffect(() => {
    const checkMobile = () => {
      const mobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      setIsMobile(mobile)
      if (!mobile) {
        setShowDesktopViewer(true)
      }
    }
    checkMobile()
  }, [])

  useEffect(() => {
    const loadData = async () => {
      try {
        console.log("[v0] Loading AR model data...")

        for (let i = 0; i <= 100; i += 10) {
          setLoadingProgress(i)
          await new Promise((resolve) => setTimeout(resolve, 50))
        }

        const modelId = searchParams.get("modelId")
        if (modelId) {
          console.log("[v0] Loading model from URL param:", modelId)
          const demoModel = getDemoModel(modelId)
          if (demoModel) {
            console.log("[v0] Model loaded successfully:", demoModel.name)
            setMeshData({
              vertices: demoModel.vertices,
              indices: demoModel.indices,
              normals: demoModel.normals,
              color: demoModel.color,
              name: demoModel.name,
            })
            return
          }
        }

        const storedModel = sessionStorage.getItem("currentModel")
        if (storedModel) {
          try {
            console.log("[v0] Loading model from sessionStorage")
            const model: DemoModel = JSON.parse(storedModel)
            setMeshData({
              vertices: model.vertices,
              indices: model.indices,
              normals: model.normals,
              color: model.color,
              name: model.name,
            })
            return
          } catch (error) {
            console.error("[v0] Failed to load demo model from sessionStorage:", error)
          }
        }

        console.log("[v0] No model found, generating sample model")
        const sampleMesh: MeshData = {
          vertices: generateSampleVertices(),
          indices: generateSampleIndices(),
          normals: generateSampleNormals(),
          color: "#4a90e2",
          name: "Sample Model",
        }
        setMeshData(sampleMesh)
      } catch (error) {
        console.error("[v0] Error loading AR model data:", error)
      }
    }

    loadData()
  }, [])

  const handleClose = () => {
    router.back()
  }

  if (!meshData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-medical-blue/10 via-background to-medical-teal/10 flex items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 border-4 border-medical-blue border-t-transparent rounded-full animate-spin mx-auto mb-6" />
          <p className="text-foreground font-semibold text-lg mb-2">Loading AR Experience</p>
          <p className="text-muted-foreground text-sm mb-4">Preparing your 3D model...</p>
          <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-medical-blue to-medical-teal transition-all duration-300 ease-out"
              style={{ width: `${loadingProgress}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2">{loadingProgress}%</p>
        </div>
      </div>
    )
  }

  if (meshData && !arMode && isMobile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-medical-blue/10 via-background to-medical-teal/10 flex items-center justify-center p-4">
        <Card className="max-w-md w-full bg-card/95 backdrop-blur-xl border-border shadow-2xl">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Choose AR Mode</CardTitle>
            <CardDescription className="text-center">Select how you want to view the 3D model</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={() => {
                console.log("[v0] User selected Web AR mode")
                setArMode("web")
              }}
              className="w-full h-auto py-6 flex flex-col items-center gap-3 bg-gradient-to-br from-medical-blue to-medical-teal hover:opacity-90"
            >
              <Sparkles className="w-8 h-8" />
              <div className="text-center">
                <p className="font-bold text-lg">Web AR (Recommended)</p>
                <p className="text-xs opacity-90">Works on all devices • Camera + Gyroscope</p>
              </div>
            </Button>

            <Button
              onClick={() => {
                console.log("[v0] User selected WebXR AR mode")
                setArMode("webxr")
              }}
              variant="outline"
              className="w-full h-auto py-6 flex flex-col items-center gap-3"
            >
              <Smartphone className="w-8 h-8" />
              <div className="text-center">
                <p className="font-bold text-lg">WebXR AR</p>
                <p className="text-xs text-muted-foreground">Requires Chrome/Safari with AR support</p>
              </div>
            </Button>

            <Button variant="ghost" onClick={handleClose} className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (showDesktopViewer && !isMobile) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={handleClose}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-xl font-bold text-foreground">{meshData.name || "3D Model Viewer"}</h1>
                <p className="text-sm text-muted-foreground">Desktop Preview Mode</p>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-6">
          <div className="grid lg:grid-cols-[1fr_300px] gap-6">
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

            <div className="space-y-6">
              <Card className="bg-gradient-to-br from-medical-blue/10 to-medical-teal/10 border-medical-blue/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Monitor className="w-5 h-5 text-medical-blue" />
                    Desktop Mode
                  </CardTitle>
                  <CardDescription>AR requires a mobile device</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-card/50 backdrop-blur-sm rounded-lg p-4">
                    <p className="text-sm text-muted-foreground mb-3">To experience AR:</p>
                    <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                      <li>Open this page on your mobile device</li>
                      <li>Or scan the QR code from the 3D viewer</li>
                      <li>Choose Web AR for universal support</li>
                      <li>Grant camera permissions</li>
                    </ol>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full justify-start gap-2 bg-transparent"
                    onClick={() => router.push("/viewer/3d")}
                  >
                    <Smartphone className="w-4 h-4" />
                    Get QR Code for Mobile
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Model Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Name</p>
                      <p className="text-lg font-semibold text-foreground">{meshData.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Vertices</p>
                      <p className="text-lg font-semibold text-foreground">
                        {(meshData.vertices.length / 3).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Faces</p>
                      <p className="text-lg font-semibold text-foreground">
                        {(meshData.indices.length / 3).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (meshData && arMode === "web") {
    return (
      <WebARViewer
        vertices={meshData.vertices}
        indices={meshData.indices}
        normals={meshData.normals}
        color={meshData.color}
        onClose={handleClose}
      />
    )
  }

  if (meshData && arMode === "webxr") {
    return (
      <>
        <ARViewer
          vertices={meshData.vertices}
          indices={meshData.indices}
          normals={meshData.normals}
          color={meshData.color}
          onClose={handleClose}
        />

        <div className="absolute top-6 left-6 z-20">
          <Button
            variant="secondary"
            size="icon"
            onClick={handleClose}
            className="bg-card/90 backdrop-blur-xl border border-border/50 shadow-xl rounded-xl w-12 h-12"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </div>
      </>
    )
  }

  return null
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
