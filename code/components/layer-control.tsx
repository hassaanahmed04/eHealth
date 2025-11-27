"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Layers, Eye, EyeOff } from "lucide-react"

export interface Layer {
  id: string
  name: string
  visible: boolean
  opacity: number
  color: string
}

interface LayerControlProps {
  layers: Layer[]
  onToggleVisibility: (id: string) => void
  onChangeOpacity: (id: string, opacity: number) => void
  onChangeColor: (id: string, color: string) => void
}

export function LayerControl({ layers, onToggleVisibility, onChangeOpacity, onChangeColor }: LayerControlProps) {
  const [expandedLayer, setExpandedLayer] = useState<string | null>(null)

  const colors = [
    { name: "Blue", value: "#4a90e2" },
    { name: "Teal", value: "#5fb3b3" },
    { name: "Coral", value: "#ec7063" },
    { name: "Green", value: "#52c41a" },
    { name: "Purple", value: "#9b59b6" },
    { name: "Yellow", value: "#f39c12" },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Layers</CardTitle>
      </CardHeader>
      <CardContent>
        {layers.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <Layers className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No layers available</p>
          </div>
        ) : (
          <div className="space-y-2">
            {layers.map((layer) => (
              <div key={layer.id} className="border border-border rounded-lg overflow-hidden">
                <div className="flex items-center gap-2 p-2 bg-card">
                  <Button size="icon-sm" variant="ghost" onClick={() => onToggleVisibility(layer.id)}>
                    {layer.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 opacity-50" />}
                  </Button>
                  <div className="w-4 h-4 rounded flex-shrink-0" style={{ backgroundColor: layer.color }} />
                  <button
                    className="flex-1 text-left text-sm font-medium text-foreground hover:text-medical-blue transition-colors"
                    onClick={() => setExpandedLayer(expandedLayer === layer.id ? null : layer.id)}
                  >
                    {layer.name}
                  </button>
                  <span className="text-xs text-muted-foreground">{Math.round(layer.opacity * 100)}%</span>
                </div>

                {expandedLayer === layer.id && (
                  <div className="p-3 bg-muted/30 space-y-3">
                    <div>
                      <label className="text-xs font-medium text-foreground mb-2 block">Opacity</label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={layer.opacity * 100}
                        onChange={(e) => onChangeOpacity(layer.id, Number(e.target.value) / 100)}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-foreground mb-2 block">Color</label>
                      <div className="grid grid-cols-6 gap-2">
                        {colors.map((color) => (
                          <button
                            key={color.value}
                            className={`w-6 h-6 rounded border-2 transition-all ${
                              layer.color === color.value
                                ? "border-foreground scale-110"
                                : "border-border hover:scale-105"
                            }`}
                            style={{ backgroundColor: color.value }}
                            onClick={() => onChangeColor(layer.id, color.value)}
                            title={color.name}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
