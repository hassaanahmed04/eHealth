"use client"

import dynamic from "next/dynamic"

const ARViewerClient = dynamic(() => import("./ar-viewer-client").then((mod) => ({ default: mod.ARViewerClient })), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-screen bg-gradient-to-br from-medical-blue/10 via-background to-medical-teal/10">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-medical-blue border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground font-medium">Loading AR Viewer...</p>
      </div>
    </div>
  ),
})

interface ARViewerProps {
  vertices: number[]
  indices: number[]
  normals: number[]
  color?: string
  onClose?: () => void
}

export function ARViewer(props: ARViewerProps) {
  return <ARViewerClient {...props} />
}
