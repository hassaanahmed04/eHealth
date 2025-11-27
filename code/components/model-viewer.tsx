"use client"

import { useRef, useState, useMemo } from "react"
import { Canvas } from "@react-three/fiber"
import { OrbitControls, Grid, PerspectiveCamera } from "@react-three/drei"
import { Button } from "@/components/ui/button"
import { RotateCcw, ZoomIn, ZoomOut, Eye, EyeOff } from "lucide-react"
import * as THREE from "three"

interface ModelViewerProps {
  vertices: number[]
  indices: number[]
  normals: number[]
  className?: string
}

function MeshComponent({
  vertices,
  indices,
  normals,
  isWireframe,
}: {
  vertices: number[]
  indices: number[]
  normals: number[]
  isWireframe: boolean
}) {
  const meshRef = useRef<THREE.Mesh>(null)

  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry()
    geom.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3))
    geom.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3))
    geom.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1))

    // Center the geometry
    geom.computeBoundingBox()
    const center = new THREE.Vector3()
    geom.boundingBox?.getCenter(center)
    geom.translate(-center.x, -center.y, -center.z)

    return geom
  }, [vertices, indices, normals])

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshPhongMaterial color="#4a90e2" shininess={30} side={THREE.DoubleSide} wireframe={isWireframe} />
    </mesh>
  )
}

export function ModelViewer({ vertices, indices, normals, className }: ModelViewerProps) {
  const controlsRef = useRef<any>(null)
  const cameraRef = useRef<any>(null)
  const [isWireframe, setIsWireframe] = useState(false)

  const handleReset = () => {
    if (controlsRef.current) {
      controlsRef.current.reset()
    }
    if (cameraRef.current) {
      cameraRef.current.position.set(0, 0, 30)
    }
  }

  const handleZoomIn = () => {
    if (cameraRef.current) {
      cameraRef.current.position.multiplyScalar(0.8)
    }
  }

  const handleZoomOut = () => {
    if (cameraRef.current) {
      cameraRef.current.position.multiplyScalar(1.2)
    }
  }

  return (
    <div className={className}>
      <div className="w-full h-full rounded-lg overflow-hidden">
        <Canvas>
          <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 0, 30]} fov={50} near={0.1} far={1000} />

          <color attach="background" args={["#0a0a0a"]} />

          <ambientLight intensity={0.6} />
          <directionalLight position={[1, 1, 1]} intensity={0.8} />
          <directionalLight position={[-1, -1, -1]} intensity={0.4} />

          <Grid args={[50, 10]} cellColor="#444444" sectionColor="#222222" />
          <axesHelper args={[20]} />

          <MeshComponent vertices={vertices} indices={indices} normals={normals} isWireframe={isWireframe} />

          <OrbitControls ref={controlsRef} enableDamping dampingFactor={0.05} minDistance={10} maxDistance={100} />
        </Canvas>
      </div>

      <div className="absolute bottom-4 left-4 flex items-center gap-2">
        <Button size="icon" variant="secondary" onClick={handleReset} title="Reset view">
          <RotateCcw className="w-4 h-4" />
        </Button>
        <Button size="icon" variant="secondary" onClick={handleZoomIn} title="Zoom in">
          <ZoomIn className="w-4 h-4" />
        </Button>
        <Button size="icon" variant="secondary" onClick={handleZoomOut} title="Zoom out">
          <ZoomOut className="w-4 h-4" />
        </Button>
        <Button size="icon" variant="secondary" onClick={() => setIsWireframe(!isWireframe)} title="Toggle wireframe">
          {isWireframe ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </Button>
      </div>

      <div className="absolute top-4 left-4 bg-card/90 backdrop-blur-sm border border-border rounded-lg p-3 text-sm">
        <p className="text-muted-foreground mb-1">Controls:</p>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• Left click + drag to rotate</li>
          <li>• Right click + drag to pan</li>
          <li>• Scroll to zoom</li>
        </ul>
      </div>
    </div>
  )
}
