"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Smartphone,
  AlertCircle,
  Maximize2,
  Minimize2,
  RotateCw,
  Zap,
  Camera,
  Eye,
  EyeOff,
  Grid3x3,
  Sun,
  Scissors,
  RefreshCw,
  Palette,
} from "lucide-react"

interface ARViewerClientProps {
  vertices: number[]
  indices: number[]
  normals: number[]
  color?: string
  onClose?: () => void
}

export function ARViewerClient({ vertices, indices, normals, color = "#4a90e2", onClose }: ARViewerClientProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isARSupported, setIsARSupported] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [THREE, setTHREE] = useState<any>(null)
  const sceneRef = useRef<any>(null)
  const rendererRef = useRef<any>(null)
  const meshRef = useRef<any>(null)
  const [autoRotate, setAutoRotate] = useState(true)
  const [xrayMode, setXrayMode] = useState(false)
  const [showWireframe, setShowWireframe] = useState(false)
  const [modelScale, setModelScale] = useState(0.01)
  const [isPlaced, setIsPlaced] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [showGrid, setShowGrid] = useState(false)
  const [lightIntensity, setLightIntensity] = useState(1)
  const [sliceMode, setSliceMode] = useState(false)
  const [slicePosition, setSlicePosition] = useState(0)
  const [modelColor, setModelColor] = useState(color)
  const gridRef = useRef<any>(null)
  const lightsRef = useRef<any[]>([])
  const [isARActive, setIsARActive] = useState(false)

  useEffect(() => {
    import("three").then((module) => {
      setTHREE(module)
    })
  }, [])

  useEffect(() => {
    const checkARSupport = async () => {
      console.log("[v0] Checking AR support...")

      if (!("xr" in navigator)) {
        console.error("[v0] WebXR not available in this browser")
        setIsARSupported(false)
        setError("WebXR not available. Please use Chrome on Android (v79+) or Safari on iOS (v13+) with ARKit support.")
        return
      }

      try {
        console.log("[v0] Checking immersive-ar session support...")
        const supported = await navigator.xr?.isSessionSupported("immersive-ar")
        console.log("[v0] AR supported:", supported)

        setIsARSupported(supported)
        if (!supported) {
          console.error("[v0] AR mode not supported on this device")
          setError(
            "AR mode not supported on this device. Requirements: Chrome on Android with ARCore, or Safari on iOS with ARKit.",
          )
        }
      } catch (err) {
        console.error("[v0] AR support check failed:", err)
        setIsARSupported(false)
        setError("Unable to check AR support. Please ensure you're using a compatible browser and device.")
      }
    }

    checkARSupport()
  }, [])

  useEffect(() => {
    if (!containerRef.current || isARSupported === false || !THREE) return

    const scene = new THREE.Scene()
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.01, 20)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    })
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.xr.enabled = true
    containerRef.current.appendChild(renderer.domElement)
    rendererRef.current = renderer

    const arButton = document.createElement("button")
    arButton.textContent = "START AR"
    arButton.style.cssText = `
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      padding: 16px 32px;
      background: rgba(74, 144, 226, 0.95);
      backdrop-filter: blur(12px);
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 12px;
      color: white;
      font-size: 18px;
      font-weight: 700;
      cursor: pointer;
      z-index: 999;
      box-shadow: 0 8px 32px rgba(74, 144, 226, 0.4);
      transition: all 0.3s ease;
      text-transform: uppercase;
      letter-spacing: 1px;
    `

    arButton.addEventListener("mousedown", () => {
      arButton.style.transform = "translateX(-50%) scale(0.95)"
    })

    arButton.addEventListener("mouseup", () => {
      arButton.style.transform = "translateX(-50%) scale(1)"
    })

    arButton.addEventListener("click", async () => {
      if (!isARActive) {
        try {
          console.log("[v0] Requesting AR session...")
          const session = await navigator.xr?.requestSession("immersive-ar", {
            requiredFeatures: ["hit-test"],
            optionalFeatures: ["dom-overlay", "light-estimation"],
            domOverlay: { root: document.body },
          })

          if (session) {
            console.log("[v0] AR session started successfully")
            await renderer.xr.setSession(session)
            setIsARActive(true)
            arButton.textContent = "EXIT AR"
            arButton.style.background = "rgba(226, 74, 74, 0.95)"

            session.addEventListener("end", () => {
              console.log("[v0] AR session ended")
              setIsARActive(false)
              setIsPlaced(false)
              arButton.textContent = "START AR"
              arButton.style.background = "rgba(74, 144, 226, 0.95)"
            })
          }
        } catch (error) {
          console.error("[v0] Failed to start AR session:", error)
          setError(`Failed to start AR: ${error instanceof Error ? error.message : "Unknown error"}`)

          alert(
            `AR Error: ${error instanceof Error ? error.message : "Failed to start AR session. Please ensure camera permissions are granted and try again."}`,
          )
        }
      } else {
        console.log("[v0] Ending AR session...")
        renderer.xr.getSession()?.end()
      }
    })

    containerRef.current.appendChild(arButton)

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambientLight)
    lightsRef.current.push(ambientLight)

    const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight1.position.set(1, 1, 1)
    scene.add(directionalLight1)
    lightsRef.current.push(directionalLight1)

    const directionalLight2 = new THREE.DirectionalLight(0x4a90e2, 0.4)
    directionalLight2.position.set(-1, 0.5, -1)
    scene.add(directionalLight2)
    lightsRef.current.push(directionalLight2)

    const pointLight = new THREE.PointLight(0x00d4ff, 0.5, 10)
    pointLight.position.set(0, 2, 0)
    scene.add(pointLight)
    lightsRef.current.push(pointLight)

    const grid = new THREE.GridHelper(2, 20, 0x4a90e2, 0x888888)
    grid.visible = false
    scene.add(grid)
    gridRef.current = grid

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3))
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3))
    geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1))

    geometry.computeBoundingBox()
    const center = new THREE.Vector3()
    geometry.boundingBox?.getCenter(center)
    geometry.translate(-center.x, -center.y, -center.z)

    const material = new THREE.MeshPhongMaterial({
      color: new THREE.Color(modelColor),
      shininess: 60,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
      emissive: new THREE.Color(modelColor).multiplyScalar(0.2),
      emissiveIntensity: 0.2,
    })

    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(0, 0, -0.5)
    mesh.visible = false
    mesh.scale.set(0.01, 0.01, 0.01)
    scene.add(mesh)
    meshRef.current = mesh

    const reticle = new THREE.Mesh(
      new THREE.RingGeometry(0.15, 0.2, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x4a90e2, opacity: 0.8, transparent: true }),
    )
    reticle.matrixAutoUpdate = false
    reticle.visible = false
    scene.add(reticle)

    const pulseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.2, 0.25, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x00d4ff, opacity: 0.5, transparent: true }),
    )
    pulseRing.matrixAutoUpdate = false
    pulseRing.visible = false
    scene.add(pulseRing)

    let hitTestSource: XRHitTestSource | null = null
    let hitTestSourceRequested = false

    const controller = renderer.xr.getController(0)
    controller.addEventListener("select", () => {
      if (reticle.visible && meshRef.current) {
        meshRef.current.position.setFromMatrixPosition(reticle.matrix)
        meshRef.current.visible = true
        setIsPlaced(true)
      }
    })
    scene.add(controller)

    let pulseTime = 0
    renderer.setAnimationLoop((timestamp: number, frame?: XRFrame) => {
      pulseTime += 0.016

      if (frame) {
        const referenceSpace = renderer.xr.getReferenceSpace()
        const session = renderer.xr.getSession()

        if (hitTestSourceRequested === false && session) {
          session.requestReferenceSpace("viewer").then((referenceSpace: XRReferenceSpace) => {
            session.requestHitTestSource?.({ space: referenceSpace })?.then((source: XRHitTestSource) => {
              hitTestSource = source
            })
          })

          session.addEventListener("end", () => {
            hitTestSourceRequested = false
            hitTestSource = null
            setIsPlaced(false)
          })

          hitTestSourceRequested = true
        }

        if (hitTestSource && frame) {
          const hitTestResults = frame.getHitTestResults(hitTestSource)

          if (hitTestResults.length > 0) {
            const hit = hitTestResults[0]
            const pose = hit.getPose(referenceSpace!)

            if (pose) {
              reticle.visible = true
              pulseRing.visible = true
              reticle.matrix.fromArray(pose.transform.matrix)
              pulseRing.matrix.fromArray(pose.transform.matrix)

              const pulseScale = 1 + Math.sin(pulseTime * 3) * 0.1
              pulseRing.scale.set(pulseScale, pulseScale, 1)
            }
          } else {
            reticle.visible = false
            pulseRing.visible = false
          }
        }
      }

      if (meshRef.current && meshRef.current.visible) {
        if (autoRotate) {
          meshRef.current.rotation.y += 0.01
        }

        meshRef.current.scale.set(modelScale, modelScale, modelScale)

        const mat = meshRef.current.material
        if (xrayMode) {
          mat.opacity = 0.3
          mat.transparent = true
          mat.side = THREE.DoubleSide
          mat.depthWrite = false
        } else {
          mat.opacity = 0.95
          mat.depthWrite = true
        }

        if (sliceMode) {
          const clippingPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), slicePosition)
          mat.clippingPlanes = [clippingPlane]
          renderer.localClippingEnabled = true
        } else {
          mat.clippingPlanes = []
          renderer.localClippingEnabled = false
        }

        const breathe = 1 + Math.sin(pulseTime * 2) * 0.02
        mat.emissiveIntensity = 0.2 * breathe
      }

      if (gridRef.current && meshRef.current && showGrid) {
        gridRef.current.position.copy(meshRef.current.position)
        gridRef.current.position.y = meshRef.current.position.y - 0.2
      }

      renderer.render(scene, camera)
    })

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("resize", handleResize)
      if (rendererRef.current && containerRef.current) {
        const canvas = rendererRef.current.domElement
        if (containerRef.current.contains(canvas)) {
          containerRef.current.removeChild(canvas)
        }
        const button = containerRef.current.querySelector("button")
        if (button) {
          containerRef.current.removeChild(button)
        }
      }
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [
    vertices,
    indices,
    normals,
    isARSupported,
    THREE,
    autoRotate,
    xrayMode,
    modelScale,
    showGrid,
    sliceMode,
    slicePosition,
  ])

  useEffect(() => {
    if (!THREE) return
    lightsRef.current.forEach((light: any) => {
      if (light.isAmbientLight) {
        light.intensity = 0.6 * lightIntensity
      } else if (light.isDirectionalLight) {
        light.intensity = 0.8 * lightIntensity
      } else if (light.isPointLight) {
        light.intensity = 0.5 * lightIntensity
      }
    })
  }, [lightIntensity, THREE])

  useEffect(() => {
    if (!THREE || !meshRef.current) return
    const mat = meshRef.current.material
    mat.color.set(modelColor)
    mat.emissive.set(new THREE.Color(modelColor).multiplyScalar(0.2))
  }, [modelColor, THREE])

  const handleRotateToggle = () => setAutoRotate(!autoRotate)
  const handleXrayToggle = () => setXrayMode(!xrayMode)
  const handleWireframeToggle = () => {
    setShowWireframe(!showWireframe)
    if (meshRef.current) {
      const mat = meshRef.current.material
      mat.wireframe = !showWireframe
    }
  }
  const handleScaleUp = () => setModelScale(Math.min(modelScale + 0.005, 0.03))
  const handleScaleDown = () => setModelScale(Math.max(modelScale - 0.005, 0.002))
  const handleScreenshot = () => {
    if (rendererRef.current) {
      const dataURL = rendererRef.current.domElement.toDataURL("image/png")
      const link = document.createElement("a")
      link.download = `medar-screenshot-${Date.now()}.png`
      link.href = dataURL
      link.click()
    }
  }
  const handleGridToggle = () => {
    setShowGrid(!showGrid)
    if (gridRef.current) {
      gridRef.current.visible = !showGrid
    }
  }
  const handleLightUp = () => setLightIntensity(Math.min(lightIntensity + 0.2, 2))
  const handleLightDown = () => setLightIntensity(Math.max(lightIntensity - 0.2, 0.2))
  const handleSliceToggle = () => setSliceMode(!sliceMode)
  const handleSliceUp = () => setSlicePosition(Math.min(slicePosition + 0.05, 0.5))
  const handleSliceDown = () => setSlicePosition(Math.max(slicePosition - 0.05, -0.5))
  const handleReset = () => {
    setModelScale(0.01)
    setAutoRotate(true)
    setXrayMode(false)
    setShowWireframe(false)
    setShowGrid(false)
    setLightIntensity(1)
    setSliceMode(false)
    setSlicePosition(0)
    if (meshRef.current) {
      meshRef.current.rotation.set(0, 0, 0)
    }
  }
  const handleColorChange = () => {
    const colors = ["#4a90e2", "#e24a4a", "#4ae290", "#e2e24a", "#e24ae2", "#e8e8e8"]
    const currentIndex = colors.indexOf(modelColor)
    const nextIndex = (currentIndex + 1) % colors.length
    setModelColor(colors[nextIndex])
  }

  if (isARSupported === null || !THREE) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-medical-blue/10 via-background to-medical-teal/10">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-medical-blue border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground font-medium">Initializing AR...</p>
        </div>
      </div>
    )
  }

  if (isARSupported === false) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-medical-blue/10 via-background to-medical-teal/10 p-4">
        <div className="max-w-md text-center">
          <div className="bg-destructive/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-12 h-12 text-destructive" />
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-3">AR Not Available</h2>
          <p className="text-muted-foreground mb-6 leading-relaxed">{error}</p>
          <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl p-6 mb-6 text-left">
            <p className="text-sm text-foreground mb-3 font-semibold">Requirements:</p>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-medical-blue mt-0.5">•</span>
                <span>
                  <strong>Android:</strong> Chrome browser v79+ with ARCore support
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-medical-blue mt-0.5">•</span>
                <span>
                  <strong>iOS:</strong> Safari browser v13+ with ARKit support
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-medical-blue mt-0.5">•</span>
                <span>Grant camera permissions when prompted</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-medical-blue mt-0.5">•</span>
                <span>Ensure device supports AR (most phones from 2018+)</span>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <Button
              onClick={() => (window.location.href = "/viewer/3d")}
              variant="default"
              size="lg"
              className="w-full"
            >
              View in 3D Mode Instead
            </Button>
            {onClose && (
              <Button onClick={onClose} variant="outline" size="lg" className="w-full bg-transparent">
                Go Back
              </Button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="w-full h-screen bg-black relative">
      {!isPlaced && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-card/80 backdrop-blur-xl border border-border/50 rounded-2xl p-6 max-w-sm text-center z-10 shadow-2xl">
          <div className="bg-medical-blue/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <Smartphone className="w-8 h-8 text-medical-blue" />
          </div>
          <p className="text-base font-semibold text-foreground mb-2">AR Mode Ready</p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Tap the AR button below to start. Point your camera at a flat surface and tap to place the model.
          </p>
        </div>
      )}

      {isPlaced && (
        <div
          className={`absolute right-6 top-1/2 -translate-y-1/2 z-20 transition-all duration-300 ${showControls ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        >
          <div className="bg-card/90 backdrop-blur-xl border border-border/50 rounded-2xl p-3 space-y-2 shadow-2xl max-h-[80vh] overflow-y-auto">
            <Button
              variant={autoRotate ? "default" : "outline"}
              size="icon"
              onClick={handleRotateToggle}
              className="w-11 h-11 rounded-xl"
              title="Auto Rotate"
            >
              <RotateCw className={`w-4 h-4 ${autoRotate ? "animate-spin" : ""}`} />
            </Button>

            <Button
              variant={xrayMode ? "default" : "outline"}
              size="icon"
              onClick={handleXrayToggle}
              className="w-11 h-11 rounded-xl"
              title="X-Ray Mode"
            >
              {xrayMode ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </Button>

            <div className="border-t border-border/50 pt-2 mt-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handleScaleUp}
                className="w-11 h-11 rounded-xl bg-transparent mb-1"
                title="Scale Up"
              >
                <Maximize2 className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleScaleDown}
                className="w-11 h-11 rounded-xl bg-transparent"
                title="Scale Down"
              >
                <Minimize2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="border-t border-border/50 pt-2 mt-2">
              <Button
                variant={showGrid ? "default" : "outline"}
                size="icon"
                onClick={handleGridToggle}
                className="w-11 h-11 rounded-xl mb-1"
                title="Toggle Grid"
              >
                <Grid3x3 className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleLightUp}
                className="w-11 h-11 rounded-xl bg-transparent mb-1"
                title="Increase Light"
              >
                <Sun className="w-4 h-4" />
              </Button>
              <Button
                variant={sliceMode ? "default" : "outline"}
                size="icon"
                onClick={handleSliceToggle}
                className="w-11 h-11 rounded-xl mb-1"
                title="Slice Mode"
              >
                <Scissors className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleColorChange}
                className="w-11 h-11 rounded-xl bg-transparent mb-1"
                title="Change Color"
              >
                <Palette className="w-4 h-4" />
              </Button>
            </div>

            <div className="border-t border-border/50 pt-2 mt-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handleScreenshot}
                className="w-11 h-11 rounded-xl bg-transparent mb-1"
                title="Screenshot"
              >
                <Camera className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleReset}
                className="w-11 h-11 rounded-xl bg-transparent"
                title="Reset All"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {isPlaced && sliceMode && (
        <div className="absolute left-6 top-1/2 -translate-y-1/2 z-20">
          <div className="bg-card/90 backdrop-blur-xl border border-white/20 rounded-2xl p-3 space-y-2 shadow-2xl">
            <Button
              variant="outline"
              size="icon"
              onClick={handleSliceUp}
              className="w-11 h-11 rounded-xl bg-transparent"
            >
              ▲
            </Button>
            <div className="text-center text-xs font-mono text-foreground px-2">{slicePosition.toFixed(2)}</div>
            <Button
              variant="outline"
              size="icon"
              onClick={handleSliceDown}
              className="w-11 h-11 rounded-xl bg-transparent"
            >
              ▼
            </Button>
          </div>
        </div>
      )}

      {isPlaced && (
        <Button
          variant="secondary"
          size="icon"
          onClick={() => setShowControls(!showControls)}
          className="absolute right-6 bottom-24 z-20 w-12 h-12 rounded-full bg-card/90 backdrop-blur-xl border border-white/20 shadow-xl"
        >
          <Zap className="w-5 h-5" />
        </Button>
      )}

      {isPlaced && (
        <div className="absolute top-6 left-6 z-20 bg-medical-blue/90 backdrop-blur-xl border border-white/20 rounded-full px-4 py-2 shadow-xl">
          <p className="text-xs font-semibold text-white flex items-center gap-2">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
            Model Placed
          </p>
        </div>
      )}
    </div>
  )
}
