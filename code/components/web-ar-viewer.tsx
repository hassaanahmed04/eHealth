"use client"

import type React from "react"

import { useRef, useState, useEffect } from "react"
import { Canvas } from "@react-three/fiber"
import { PerspectiveCamera } from "@react-three/drei"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  RotateCcw,
  Maximize2,
  Minimize2,
  Palette,
  Camera,
  Sun,
  Grid3x3,
  X,
  RotateCw,
  ZoomIn,
  AlertCircle,
  Ruler,
  MapPin,
  Play,
  Pause,
  Scissors,
} from "lucide-react"
import * as THREE from "three"

interface WebARViewerProps {
  vertices: number[]
  indices: number[]
  normals: number[]
  color?: string
  onClose?: () => void
}

function MeshComponent({
  vertices,
  indices,
  normals,
  color,
  scale,
  rotation,
  position,
  xrayMode,
  wireframeMode,
}: {
  vertices: number[]
  indices: number[]
  normals: number[]
  color: string
  scale: number
  rotation: [number, number, number]
  position: [number, number, number]
  xrayMode: boolean
  wireframeMode: boolean
}) {
  const meshRef = useRef<THREE.Mesh>(null)

  useEffect(() => {
    const geom = new THREE.BufferGeometry()
    geom.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3))
    geom.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3))
    geom.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1))

    geom.computeBoundingBox()
    const center = new THREE.Vector3()
    geom.boundingBox?.getCenter(center)
    geom.translate(-center.x, -center.y, -center.z)

    if (meshRef.current) {
      meshRef.current.geometry = geom
    }

    return () => {
      geom.dispose()
    }
  }, [vertices, indices, normals])

  return (
    <mesh ref={meshRef} scale={scale} rotation={rotation} position={position}>
      <meshPhongMaterial
        color={color}
        shininess={30}
        side={THREE.DoubleSide}
        transparent={xrayMode}
        opacity={xrayMode ? 0.3 : 1}
        wireframe={wireframeMode}
      />
    </mesh>
  )
}

function DeviceOrientationController({
  enabled,
  onOrientationChange,
}: {
  enabled: boolean
  onOrientationChange: (alpha: number, beta: number, gamma: number) => void
}) {
  useEffect(() => {
    if (!enabled) return

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const alpha = event.alpha || 0
      const beta = event.beta || 0
      const gamma = event.gamma || 0
      onOrientationChange(alpha, beta, gamma)
    }

    window.addEventListener("deviceorientation", handleOrientation)
    return () => window.removeEventListener("deviceorientation", handleOrientation)
  }, [enabled, onOrientationChange])

  return null
}

export function WebARViewer({ vertices, indices, normals, color = "#4a90e2", onClose }: WebARViewerProps) {
  const [scale, setScale] = useState(1)
  const [rotation, setRotation] = useState<[number, number, number]>([0, 0, 0])
  const [position, setPosition] = useState<[number, number, number]>([0, 0, 0])
  const [autoRotate, setAutoRotate] = useState(false)
  const [xrayMode, setXrayMode] = useState(false)
  const [currentColor, setCurrentColor] = useState(color)
  const [showGrid, setShowGrid] = useState(true)
  const [lightIntensity, setLightIntensity] = useState(1)
  const [showControls, setShowControls] = useState(true)
  const [gyroEnabled, setGyroEnabled] = useState(false)
  const [permissionGranted, setPermissionGranted] = useState(false)
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null)
  const [lastDistance, setLastDistance] = useState<number | null>(null)
  const [cameraPermission, setCameraPermission] = useState<"loading" | "granted" | "denied">("loading")
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null)
  const [measurementMode, setMeasurementMode] = useState(false)
  const [annotations, setAnnotations] = useState<Array<{ x: number; y: number; label: string }>>([])
  const [showAnnotations, setShowAnnotations] = useState(true)
  const [sliceMode, setSliceMode] = useState(false)
  const [slicePosition, setSlicePosition] = useState(0)
  const [animationSpeed, setAnimationSpeed] = useState(1)
  const [wireframeMode, setWireframeMode] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const colors = ["#4a90e2", "#e74c3c", "#2ecc71", "#f39c12", "#9b59b6", "#1abc9c"]

  useEffect(() => {
    console.log("[v0] WebARViewer mounted, requesting camera permission automatically...")
    requestCameraPermission()
  }, [])

  useEffect(() => {
    if (autoRotate) {
      const interval = setInterval(() => {
        setRotation((prev) => [prev[0], prev[1] + 0.01 * animationSpeed, prev[2]])
      }, 16)
      return () => clearInterval(interval)
    }
  }, [autoRotate, animationSpeed])

  const requestGyroPermission = async () => {
    if (
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof (DeviceOrientationEvent as any).requestPermission === "function"
    ) {
      try {
        const permission = await (DeviceOrientationEvent as any).requestPermission()
        if (permission === "granted") {
          setPermissionGranted(true)
          setGyroEnabled(true)
        }
      } catch (error) {
        console.error("Permission denied:", error)
      }
    } else {
      setPermissionGranted(true)
      setGyroEnabled(true)
    }
  }

  const handleOrientationChange = (alpha: number, beta: number, gamma: number) => {
    setRotation([THREE.MathUtils.degToRad(beta - 90), THREE.MathUtils.degToRad(alpha), THREE.MathUtils.degToRad(gamma)])
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setTouchStart({ x: e.touches[0].clientX, y: e.touches[0].clientY })
    } else if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      setLastDistance(Math.sqrt(dx * dx + dy * dy))
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && touchStart && !gyroEnabled) {
      const deltaX = e.touches[0].clientX - touchStart.x
      const deltaY = e.touches[0].clientY - touchStart.y
      setRotation((prev) => [prev[0] + deltaY * 0.01, prev[1] + deltaX * 0.01, prev[2]])
      setTouchStart({ x: e.touches[0].clientX, y: e.touches[0].clientY })
    } else if (e.touches.length === 2 && lastDistance) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      const distance = Math.sqrt(dx * dx + dy * dy)
      const delta = distance - lastDistance
      setScale((prev) => Math.max(0.2, Math.min(3, prev + delta * 0.01)))
      setLastDistance(distance)
    }
  }

  const handleTouchEnd = () => {
    setTouchStart(null)
    setLastDistance(null)
  }

  const handleReset = () => {
    setScale(1)
    setRotation([0, 0, 0])
    setPosition([0, 0, 0])
    setAutoRotate(false)
    setXrayMode(false)
    setGyroEnabled(false)
    setMeasurementMode(false)
    setAnnotations([])
    setShowAnnotations(true)
    setSliceMode(false)
    setSlicePosition(0)
    setWireframeMode(false)
  }

  const cycleColor = () => {
    const currentIndex = colors.indexOf(currentColor)
    const nextIndex = (currentIndex + 1) % colors.length
    setCurrentColor(colors[nextIndex])
  }

  const addAnnotation = (e: React.TouchEvent) => {
    if (!measurementMode) return

    const touch = e.touches[0]
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((touch.clientX - rect.left) / rect.width) * 100
    const y = ((touch.clientY - rect.top) / rect.height) * 100

    const label = `Point ${annotations.length + 1}`
    setAnnotations([...annotations, { x, y, label }])
    console.log("[v0] Added annotation:", label, "at", x, y)
  }

  const clearAnnotations = () => {
    setAnnotations([])
    console.log("[v0] Cleared all annotations")
  }

  const takeScreenshot = () => {
    console.log("[v0] Taking screenshot...")
    const canvas = document.querySelector("canvas")
    if (canvas) {
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob)
          const a = document.createElement("a")
          a.href = url
          a.download = `ar-model-${Date.now()}.png`
          a.click()
          URL.revokeObjectURL(url)
          console.log("[v0] Screenshot saved")
        }
      })
    }
  }

  const requestCameraPermission = async () => {
    try {
      console.log("[v0] Requesting camera permission...")
      setCameraPermission("loading")

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      })

      console.log("[v0] Camera permission granted successfully")
      setCameraPermission("granted")
      setCameraStream(stream)
      setCameraError(null)

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        console.log("[v0] Camera stream attached to video element")
      }
    } catch (error) {
      console.error("[v0] Camera permission error:", error)
      setCameraPermission("denied")

      if (error instanceof Error) {
        if (error.name === "NotAllowedError") {
          const errorMsg = "Camera access denied. Please grant camera permissions in your browser settings."
          console.error("[v0]", errorMsg)
          setCameraError(errorMsg)
        } else if (error.name === "NotFoundError") {
          const errorMsg = "No camera found on this device."
          console.error("[v0]", errorMsg)
          setCameraError(errorMsg)
        } else if (error.name === "NotReadableError") {
          const errorMsg = "Camera is already in use by another application."
          console.error("[v0]", errorMsg)
          setCameraError(errorMsg)
        } else {
          const errorMsg = `Camera error: ${error.message}`
          console.error("[v0]", errorMsg)
          setCameraError(errorMsg)
        }
      } else {
        const errorMsg = "Failed to access camera. Please check your browser permissions."
        console.error("[v0]", errorMsg)
        setCameraError(errorMsg)
      }
    }
  }

  useEffect(() => {
    return () => {
      if (cameraStream) {
        console.log("[v0] Cleaning up camera stream")
        cameraStream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [cameraStream])

  if (cameraPermission === "loading") {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-medical-blue/10 via-background to-medical-teal/10 flex items-center justify-center p-4 z-50">
        <Card className="bg-card/95 backdrop-blur-xl border-border shadow-2xl p-6 max-w-sm">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-medical-blue to-medical-teal rounded-full flex items-center justify-center mx-auto animate-pulse">
              <Camera className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-foreground">Requesting Camera Access</h3>
            <p className="text-sm text-muted-foreground">
              Please allow camera access when prompted by your browser. This is required for the AR experience.
            </p>
            <div className="w-12 h-12 border-4 border-medical-blue border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        </Card>
      </div>
    )
  }

  if (cameraPermission === "denied" || cameraError) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-medical-blue/10 via-background to-medical-teal/10 flex items-center justify-center p-4 z-50">
        <Card className="bg-card/95 backdrop-blur-xl border-border shadow-2xl p-6 max-w-sm">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-8 h-8 text-destructive" />
            </div>
            <h3 className="text-xl font-bold text-foreground">Camera Access Required</h3>
            <p className="text-sm text-muted-foreground">
              {cameraError ||
                "Camera access is required for Web AR. Please enable camera permissions in your browser settings and try again."}
            </p>
            <div className="bg-muted/50 rounded-lg p-4 text-left">
              <p className="text-xs font-semibold text-foreground mb-2">How to enable camera:</p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Tap the lock/info icon in your browser's address bar</li>
                <li>• Find "Camera" permissions</li>
                <li>• Change to "Allow"</li>
                <li>• Refresh this page</li>
              </ul>
            </div>
            <div className="space-y-2">
              <Button onClick={requestCameraPermission} className="w-full">
                Try Again
              </Button>
              {onClose && (
                <Button onClick={onClose} variant="outline" className="w-full bg-transparent">
                  Go Back
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 bg-black"
      onTouchStart={(e) => {
        handleTouchStart(e)
        if (measurementMode) addAnnotation(e)
      }}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover" />

      {showAnnotations && annotations.length > 0 && (
        <div className="absolute inset-0 z-5 pointer-events-none">
          {annotations.map((annotation, index) => (
            <div key={index} className="absolute" style={{ left: `${annotation.x}%`, top: `${annotation.y}%` }}>
              <div className="relative">
                <MapPin className="w-6 h-6 text-medical-blue drop-shadow-lg" fill="currentColor" />
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 bg-card/90 backdrop-blur-sm px-2 py-1 rounded text-xs whitespace-nowrap">
                  {annotation.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="absolute inset-0 z-10">
        <Canvas>
          <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={75} />
          <color attach="background" args={["transparent"]} />

          <ambientLight intensity={0.5 * lightIntensity} />
          <directionalLight position={[5, 5, 5]} intensity={lightIntensity} />
          <directionalLight position={[-5, -5, -5]} intensity={0.3 * lightIntensity} />
          <pointLight position={[0, 10, 0]} intensity={0.5 * lightIntensity} />

          {showGrid && <gridHelper args={[10, 10, "#ffffff", "#666666"]} position={[0, -2, 0]} />}

          <MeshComponent
            vertices={vertices}
            indices={indices}
            normals={normals}
            color={currentColor}
            scale={scale}
            rotation={rotation}
            position={position}
            xrayMode={xrayMode}
            wireframeMode={wireframeMode}
          />

          {sliceMode && (
            <mesh position={[0, slicePosition, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[10, 10]} />
              <meshBasicMaterial color="#ff0000" transparent opacity={0.2} side={THREE.DoubleSide} />
            </mesh>
          )}

          <DeviceOrientationController enabled={gyroEnabled} onOrientationChange={handleOrientationChange} />
        </Canvas>
      </div>

      {onClose && (
        <Button
          size="icon"
          variant="secondary"
          onClick={onClose}
          className="absolute top-4 left-4 z-20 bg-card/90 backdrop-blur-xl border border-border/50 shadow-xl rounded-xl w-12 h-12"
        >
          <X className="w-5 h-5" />
        </Button>
      )}

      <div className="absolute top-4 right-4 z-20">
        <Button
          size="icon"
          variant="secondary"
          onClick={() => {
            setShowControls(!showControls)
            console.log("[v0] Controls visibility toggled:", !showControls)
          }}
          className="bg-card/90 backdrop-blur-xl border border-border/50 shadow-xl rounded-xl w-12 h-12"
        >
          {showControls ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
        </Button>
      </div>

      {showControls && (
        <Card className="absolute bottom-4 left-4 right-4 z-20 bg-card/90 backdrop-blur-xl border-border/50 shadow-2xl max-h-[70vh] overflow-y-auto">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <Button
                size="sm"
                variant={measurementMode ? "default" : "outline"}
                onClick={() => {
                  setMeasurementMode(!measurementMode)
                  console.log("[v0] Measurement mode:", !measurementMode)
                }}
                className="flex-1"
              >
                <Ruler className="w-4 h-4 mr-2" />
                {measurementMode ? "Measuring" : "Measure"}
              </Button>
              <Button
                size="sm"
                variant={showAnnotations ? "default" : "outline"}
                onClick={() => {
                  setShowAnnotations(!showAnnotations)
                  console.log("[v0] Annotations visibility:", !showAnnotations)
                }}
                className="flex-1"
              >
                <MapPin className="w-4 h-4 mr-2" />
                Markers
              </Button>
            </div>

            {annotations.length > 0 && (
              <Button size="sm" variant="outline" onClick={clearAnnotations} className="w-full bg-transparent">
                Clear {annotations.length} Marker{annotations.length > 1 ? "s" : ""}
              </Button>
            )}

            <div className="flex items-center justify-between gap-2">
              <Button
                size="sm"
                variant={gyroEnabled ? "default" : "outline"}
                onClick={gyroEnabled ? () => setGyroEnabled(false) : requestGyroPermission}
                className="flex-1"
              >
                <RotateCw className="w-4 h-4 mr-2" />
                {gyroEnabled ? "Gyro ON" : "Enable Gyro"}
              </Button>
              <Button
                size="sm"
                variant={autoRotate ? "default" : "outline"}
                onClick={() => {
                  setAutoRotate(!autoRotate)
                  console.log("[v0] Auto-rotate:", !autoRotate)
                }}
                className="flex-1"
              >
                {autoRotate ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                Auto Rotate
              </Button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <Button size="icon" variant="outline" onClick={handleReset} title="Reset">
                <RotateCcw className="w-4 h-4" />
              </Button>
              <Button size="icon" variant="outline" onClick={cycleColor} title="Change color">
                <Palette className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant={xrayMode ? "default" : "outline"}
                onClick={() => {
                  setXrayMode(!xrayMode)
                  console.log("[v0] X-ray mode:", !xrayMode)
                }}
                title="X-ray mode"
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
              <Button size="icon" variant="outline" onClick={takeScreenshot} title="Screenshot">
                <Camera className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-2">
              <Button
                size="sm"
                variant={sliceMode ? "default" : "outline"}
                onClick={() => {
                  setSliceMode(!sliceMode)
                  console.log("[v0] Slice mode:", !sliceMode)
                }}
                className="w-full"
              >
                <Scissors className="w-4 h-4 mr-2" />
                {sliceMode ? "Slice ON" : "Cross-Section"}
              </Button>

              {sliceMode && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Slice Position</span>
                    <span className="font-mono text-foreground">{slicePosition.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="-3"
                    max="3"
                    step="0.1"
                    value={slicePosition}
                    onChange={(e) => setSlicePosition(Number.parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" variant="outline" onClick={() => setShowGrid(!showGrid)}>
                <Grid3x3 className="w-4 h-4 mr-2" />
                {showGrid ? "Hide" : "Show"} Grid
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const newIntensity = lightIntensity === 1 ? 2 : 1
                  setLightIntensity(newIntensity)
                  console.log("[v0] Light intensity:", newIntensity)
                }}
              >
                <Sun className="w-4 h-4 mr-2" />
                Light {lightIntensity === 1 ? "+" : "-"}
              </Button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Scale</span>
                <span className="font-mono text-foreground">{scale.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="3"
                step="0.1"
                value={scale}
                onChange={(e) => setScale(Number.parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="text-xs text-muted-foreground space-y-1 bg-muted/50 rounded-lg p-3">
              <p className="font-semibold text-foreground mb-1">Touch Controls:</p>
              <p>• One finger: Rotate model</p>
              <p>• Two fingers: Pinch to scale</p>
              <p>• Measure mode: Tap to add markers</p>
              <p>• Enable Gyroscope: Move device to rotate</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
