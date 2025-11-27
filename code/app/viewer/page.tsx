"use client"

import type React from "react"

import { useState } from "react"
import { Upload, FileText, Trash2, Eye, Download, Loader2, Cable as Cube } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"

interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  uploadedAt: Date
  status: "uploading" | "processing" | "ready" | "error"
  file?: File
}

interface ProcessedMesh {
  vertices: number[]
  indices: number[]
  normals: number[]
  vertexCount: number
  faceCount: number
}

export default function ViewerPage() {
  const router = useRouter()
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null)
  const [processedMesh, setProcessedMesh] = useState<ProcessedMesh | null>(null)
  const [segmentationMethod, setSegmentationMethod] = useState("threshold")
  const [targetStructure, setTargetStructure] = useState("brain")
  const [meshQuality, setMeshQuality] = useState("medium")

  const handleFileUpload = async (uploadedFiles: FileList | null) => {
    if (!uploadedFiles) return

    const newFiles: UploadedFile[] = Array.from(uploadedFiles).map((file) => ({
      id: Math.random().toString(36).substring(7),
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
      uploadedAt: new Date(),
      status: "uploading" as const,
      file,
    }))

    setFiles((prev) => [...prev, ...newFiles])

    // Upload files
    for (const fileData of newFiles) {
      try {
        const formData = new FormData()
        formData.append("file", fileData.file!)

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })

        if (response.ok) {
          setFiles((prev) => prev.map((f) => (f.id === fileData.id ? { ...f, status: "ready" as const } : f)))
        } else {
          setFiles((prev) => prev.map((f) => (f.id === fileData.id ? { ...f, status: "error" as const } : f)))
        }
      } catch (error) {
        console.error("[v0] Upload failed:", error)
        setFiles((prev) => prev.map((f) => (f.id === fileData.id ? { ...f, status: "error" as const } : f)))
      }
    }
  }

  const handleProcessFile = async () => {
    if (!selectedFile || !selectedFile.file) return

    setSelectedFile({ ...selectedFile, status: "processing" })

    try {
      const formData = new FormData()
      formData.append("file", selectedFile.file)
      formData.append("method", segmentationMethod)
      formData.append("targetStructure", targetStructure)
      formData.append("meshQuality", meshQuality)

      const response = await fetch("/api/process", {
        method: "POST",
        body: formData,
      })

      if (response.ok) {
        const data = await response.json()
        setProcessedMesh(data.mesh)
        setSelectedFile({ ...selectedFile, status: "ready" })

        // Navigate to 3D viewer
        router.push("/viewer/3d")
      } else {
        setSelectedFile({ ...selectedFile, status: "error" })
      }
    } catch (error) {
      console.error("[v0] Processing failed:", error)
      setSelectedFile({ ...selectedFile, status: "error" })
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleFileUpload(e.dataTransfer.files)
  }

  const handleDelete = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
    if (selectedFile?.id === id) {
      setSelectedFile(null)
      setProcessedMesh(null)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i]
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-foreground">Medical Scan Viewer</h1>
          <p className="text-sm text-muted-foreground">Upload and manage your medical imaging data</p>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Upload Section */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload Medical Scans</CardTitle>
                <CardDescription>Supported formats: NIfTI (.nii, .nii.gz), DICOM (.dcm)</CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`
                    border-2 border-dashed rounded-lg p-12 text-center transition-colors
                    ${
                      isDragging
                        ? "border-medical-blue bg-medical-blue/5"
                        : "border-border hover:border-medical-blue/50"
                    }
                  `}
                >
                  <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Drop files here or click to browse</h3>
                  <p className="text-sm text-muted-foreground mb-4">Maximum file size: 500MB</p>
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    multiple
                    accept=".nii,.nii.gz,.dcm"
                    onChange={(e) => handleFileUpload(e.target.files)}
                  />
                  <Button asChild>
                    <label htmlFor="file-upload" className="cursor-pointer">
                      Select Files
                    </label>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* File List */}
            <Card>
              <CardHeader>
                <CardTitle>Uploaded Files ({files.length})</CardTitle>
                <CardDescription>Manage your uploaded medical scans</CardDescription>
              </CardHeader>
              <CardContent>
                {files.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No files uploaded yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {files.map((file) => (
                      <div
                        key={file.id}
                        onClick={() => setSelectedFile(file)}
                        className={`
                          flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors
                          ${
                            selectedFile?.id === file.id
                              ? "border-medical-blue bg-medical-blue/5"
                              : "border-border bg-card hover:bg-accent/50"
                          }
                        `}
                      >
                        <FileText className="w-8 h-8 text-medical-blue flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">{file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatFileSize(file.size)} •{" "}
                            {file.status === "uploading"
                              ? "Uploading..."
                              : file.status === "processing"
                                ? "Processing..."
                                : file.status === "error"
                                  ? "Error"
                                  : "Ready"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {file.status === "processing" && (
                            <Loader2 className="w-4 h-4 animate-spin text-medical-blue" />
                          )}
                          {file.status === "ready" && (
                            <>
                              <Button size="icon-sm" variant="ghost">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button size="icon-sm" variant="ghost">
                                <Download className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDelete(file.id)
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Preview/Info Section */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>File Information</CardTitle>
                <CardDescription>Details about the selected scan</CardDescription>
              </CardHeader>
              <CardContent>
                {!selectedFile ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <p>Select a file to view details</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">File Name</p>
                        <p className="font-medium text-foreground text-sm">{selectedFile.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">File Size</p>
                        <p className="font-medium text-foreground">{formatFileSize(selectedFile.size)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Status</p>
                        <p className="font-medium text-foreground capitalize">{selectedFile.status}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Uploaded</p>
                        <p className="font-medium text-foreground text-sm">
                          {selectedFile.uploadedAt.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    {processedMesh && (
                      <div className="pt-4 border-t border-border">
                        <p className="text-sm text-muted-foreground mb-2">Mesh Statistics</p>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-muted-foreground">Vertices</p>
                            <p className="font-medium text-foreground">{processedMesh.vertexCount.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Faces</p>
                            <p className="font-medium text-foreground">{processedMesh.faceCount.toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Processing Options</CardTitle>
                <CardDescription>Configure segmentation and visualization</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Segmentation Method</label>
                    <select
                      className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground"
                      value={segmentationMethod}
                      onChange={(e) => setSegmentationMethod(e.target.value)}
                    >
                      <option value="threshold">Threshold-based</option>
                      <option value="region-growing">Region Growing</option>
                      <option value="deep-learning">Deep Learning (U-Net)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Target Structure</label>
                    <select
                      className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground"
                      value={targetStructure}
                      onChange={(e) => setTargetStructure(e.target.value)}
                    >
                      <option value="brain">Brain</option>
                      <option value="skull">Skull</option>
                      <option value="tumor">Tumor</option>
                      <option value="custom">Custom</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Mesh Quality</label>
                    <select
                      className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground"
                      value={meshQuality}
                      onChange={(e) => setMeshQuality(e.target.value)}
                    >
                      <option value="low">Low (Fast)</option>
                      <option value="medium">Medium</option>
                      <option value="high">High (Detailed)</option>
                    </select>
                  </div>
                  <div className="pt-2">
                    <Button
                      className="w-full gap-2"
                      size="lg"
                      disabled={!selectedFile || selectedFile.status !== "ready"}
                      onClick={handleProcessFile}
                    >
                      {selectedFile?.status === "processing" ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Cube className="w-4 h-4" />
                          Process & View in 3D
                        </>
                      )}
                    </Button>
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
