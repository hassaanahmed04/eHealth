"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageSquare, X, Plus } from "lucide-react"

export interface Annotation {
  id: string
  position: [number, number, number]
  text: string
  color: string
  createdAt: Date
}

interface AnnotationToolProps {
  annotations: Annotation[]
  onAdd: (annotation: Omit<Annotation, "id" | "createdAt">) => void
  onDelete: (id: string) => void
  onSelect: (id: string) => void
}

export function AnnotationTool({ annotations, onAdd, onDelete, onSelect }: AnnotationToolProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [newAnnotation, setNewAnnotation] = useState("")

  const handleAdd = () => {
    if (newAnnotation.trim()) {
      onAdd({
        position: [0, 0, 0],
        text: newAnnotation,
        color: "#4a90e2",
      })
      setNewAnnotation("")
      setIsAdding(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Annotations</CardTitle>
          <Button size="icon-sm" variant="ghost" onClick={() => setIsAdding(!isAdding)}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isAdding && (
          <div className="mb-4 space-y-2">
            <textarea
              className="w-full px-3 py-2 text-sm rounded-md border border-input bg-background text-foreground resize-none"
              placeholder="Enter annotation text..."
              rows={3}
              value={newAnnotation}
              onChange={(e) => setNewAnnotation(e.target.value)}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleAdd}>
                Add
              </Button>
              <Button size="sm" variant="outline" onClick={() => setIsAdding(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {annotations.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No annotations yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {annotations.map((annotation) => (
              <div
                key={annotation.id}
                className="flex items-start gap-2 p-2 rounded-lg border border-border hover:bg-accent/50 cursor-pointer transition-colors"
                onClick={() => onSelect(annotation.id)}
              >
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0 mt-1"
                  style={{ backgroundColor: annotation.color }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">{annotation.text}</p>
                  <p className="text-xs text-muted-foreground">{annotation.createdAt.toLocaleTimeString()}</p>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(annotation.id)
                  }}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
