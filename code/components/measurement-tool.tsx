"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Ruler, X, Plus } from "lucide-react"

export interface Measurement {
  id: string
  start: [number, number, number]
  end: [number, number, number]
  distance: number
  unit: "mm" | "cm"
  createdAt: Date
}

interface MeasurementToolProps {
  measurements: Measurement[]
  onAdd: () => void
  onDelete: (id: string) => void
  onSelect: (id: string) => void
}

export function MeasurementTool({ measurements, onAdd, onDelete, onSelect }: MeasurementToolProps) {
  const [unit, setUnit] = useState<"mm" | "cm">("mm")

  const formatDistance = (distance: number, measurementUnit: "mm" | "cm") => {
    return `${distance.toFixed(2)} ${measurementUnit}`
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Measurements</CardTitle>
          <Button size="icon-sm" variant="ghost" onClick={onAdd}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <label className="text-sm font-medium text-foreground mb-2 block">Unit</label>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={unit === "mm" ? "default" : "outline"}
              onClick={() => setUnit("mm")}
              className="flex-1"
            >
              mm
            </Button>
            <Button
              size="sm"
              variant={unit === "cm" ? "default" : "outline"}
              onClick={() => setUnit("cm")}
              className="flex-1"
            >
              cm
            </Button>
          </div>
        </div>

        {measurements.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <Ruler className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No measurements yet</p>
            <p className="text-xs mt-1">Click + to start measuring</p>
          </div>
        ) : (
          <div className="space-y-2">
            {measurements.map((measurement) => (
              <div
                key={measurement.id}
                className="flex items-center gap-2 p-2 rounded-lg border border-border hover:bg-accent/50 cursor-pointer transition-colors"
                onClick={() => onSelect(measurement.id)}
              >
                <Ruler className="w-4 h-4 text-medical-teal flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {formatDistance(measurement.distance, measurement.unit)}
                  </p>
                  <p className="text-xs text-muted-foreground">{measurement.createdAt.toLocaleTimeString()}</p>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(measurement.id)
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
