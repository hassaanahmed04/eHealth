"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Cable as Cube, Eye, Layers, ArrowRight, Sparkles } from "lucide-react"
import Link from "next/link"
import { demoModels, type DemoModel } from "@/lib/demo-models"
import { useRouter } from "next/navigation"
import Image from "next/image"

export default function DemoPage() {
  const router = useRouter()
  const [selectedModel, setSelectedModel] = useState<DemoModel | null>(null)

  const handleViewIn3D = (model: DemoModel) => {
    // Store model data in sessionStorage for the 3D viewer
    sessionStorage.setItem("currentModel", JSON.stringify(model))
    router.push("/viewer/3d")
  }

  const handleViewInAR = (model: DemoModel) => {
    // Store model data in sessionStorage for the AR viewer
    sessionStorage.setItem("currentModel", JSON.stringify(model))
    router.push("/viewer/ar")
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
              <Cube className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground">MedAR Viewer</h1>
              <p className="text-xs text-muted-foreground">Demo Mode</p>
            </div>
          </Link>
          <Button variant="outline" asChild>
            <Link href="/viewer">Upload Real Scan</Link>
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-medical-blue/10 border border-medical-blue/20 mb-4">
            <Sparkles className="w-4 h-4 text-medical-blue" />
            <span className="text-sm font-semibold text-medical-blue">Interactive Demo</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground text-balance">Explore Medical Models in AR</h2>
          <p className="text-lg text-muted-foreground text-pretty leading-relaxed">
            Try out all the features with pre-loaded anatomical models. No upload required—just select a model and start
            exploring in 3D or AR.
          </p>
        </div>

        {/* Model Gallery */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {demoModels.map((model) => (
            <Card
              key={model.id}
              className={`cursor-pointer transition-all hover:shadow-lg hover:scale-105 ${
                selectedModel?.id === model.id ? "ring-2 ring-medical-blue" : ""
              }`}
              onClick={() => setSelectedModel(model)}
            >
              <CardHeader className="pb-3">
                <div className="aspect-square rounded-lg overflow-hidden mb-3 bg-muted">
                  <Image
                    src={model.thumbnail || "/placeholder.svg"}
                    alt={model.name}
                    width={200}
                    height={200}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardTitle className="text-lg">{model.name}</CardTitle>
                <CardDescription className="text-xs">{model.category}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{model.description}</p>
                <div className="flex gap-2">
                  <Button size="sm" className="flex-1 gap-1" onClick={() => handleViewIn3D(model)}>
                    <Eye className="w-3 h-3" />
                    3D
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 gap-1 bg-transparent"
                    onClick={() => handleViewInAR(model)}
                  >
                    <Layers className="w-3 h-3" />
                    AR
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Features Overview */}
        <Card className="bg-gradient-to-br from-medical-blue/5 to-medical-teal/5 border-medical-blue/20">
          <CardHeader>
            <CardTitle className="text-2xl">Available Features</CardTitle>
            <CardDescription>All interactive controls you can use in 3D and AR modes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { icon: "🔄", title: "Auto Rotation", desc: "Automatic model spinning" },
                { icon: "👁️", title: "X-Ray Mode", desc: "See through transparency" },
                { icon: "📏", title: "Measurements", desc: "Distance calculations" },
                { icon: "📝", title: "Annotations", desc: "Add notes to structures" },
                { icon: "🎨", title: "Layer Control", desc: "Toggle visibility & colors" },
                { icon: "📸", title: "Screenshots", desc: "Capture AR moments" },
                { icon: "🔍", title: "Scale Control", desc: "Resize models freely" },
                { icon: "✂️", title: "Cross Sections", desc: "Slice through anatomy" },
                { icon: "💡", title: "Lighting", desc: "Adjust scene lighting" },
              ].map((feature, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-card/50 border border-border/50">
                  <span className="text-2xl">{feature.icon}</span>
                  <div>
                    <p className="font-semibold text-foreground text-sm">{feature.title}</p>
                    <p className="text-xs text-muted-foreground">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-12 border-t border-border">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-foreground mb-12">Complete Workflow</h3>
          <div className="space-y-6">
            {[
              {
                step: "1",
                title: "Select or Upload",
                description: "Choose a demo model or upload your own MRI/CT scan in NIfTI or DICOM format",
                color: "bg-medical-blue",
              },
              {
                step: "2",
                title: "Process (Real Data Only)",
                description:
                  "For uploaded scans: Apply segmentation algorithms to isolate anatomical structures and generate 3D meshes",
                color: "bg-medical-teal",
              },
              {
                step: "3",
                title: "View in 3D",
                description:
                  "Explore the model in an interactive 3D viewer with rotation, zoom, annotations, and measurements",
                color: "bg-medical-coral",
              },
              {
                step: "4",
                title: "Experience in AR",
                description:
                  "Launch AR mode on your mobile device, place the model in your real environment, and interact with it",
                color: "bg-medical-purple",
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-6 items-start">
                <div
                  className={`flex-shrink-0 w-14 h-14 rounded-xl ${item.color} text-white flex items-center justify-center text-xl font-bold shadow-lg`}
                >
                  {item.step}
                </div>
                <div className="flex-1 pt-2">
                  <h4 className="text-xl font-semibold text-foreground mb-2">{item.title}</h4>
                  <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 p-6 rounded-xl bg-card border border-border">
            <h4 className="text-lg font-semibold text-foreground mb-3">AR Requirements</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-medical-blue mt-0.5 flex-shrink-0" />
                <span>Mobile device with ARCore (Android) or ARKit (iOS) support</span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-medical-blue mt-0.5 flex-shrink-0" />
                <span>Chrome browser (Android) or Safari (iOS)</span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-medical-blue mt-0.5 flex-shrink-0" />
                <span>Camera permissions enabled</span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-medical-blue mt-0.5 flex-shrink-0" />
                <span>Well-lit environment with flat surfaces for placement</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
