// Core types for medical imaging data structures

export interface MedicalScan {
  id: string
  name: string
  format: "nifti" | "dicom"
  uploadDate: Date
  fileSize: number
  dimensions: {
    width: number
    height: number
    depth: number
  }
  voxelSize: {
    x: number
    y: number
    z: number
  }
  status: "uploaded" | "processing" | "segmented" | "ready" | "error"
  thumbnailUrl?: string
}

export interface SegmentationResult {
  scanId: string
  structures: AnatomicalStructure[]
  processingTime: number
  method: "classical" | "deep-learning"
}

export interface AnatomicalStructure {
  id: string
  name: string
  type: string
  color: string
  meshUrl: string
  volume: number
  visible: boolean
  opacity: number
}

export interface ViewerSettings {
  backgroundColor: string
  lightingIntensity: number
  cameraPosition: [number, number, number]
  showGrid: boolean
  showAxes: boolean
}

export interface ARSettings {
  markerBased: boolean
  scale: number
  position: [number, number, number]
  rotation: [number, number, number]
}

export interface MeasurementTool {
  type: "distance" | "angle" | "volume"
  points: Array<[number, number, number]>
  value: number
  unit: string
}

export interface Annotation {
  id: string
  structureId: string
  position: [number, number, number]
  label: string
  description?: string
}
