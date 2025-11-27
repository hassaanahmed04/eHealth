import { Upload, Cable as Cube, Eye, Layers, Sparkles } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
              <Cube className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground">MedAR Viewer</h1>
              <p className="text-xs text-muted-foreground">Medical Imaging in Augmented Reality</p>
            </div>
          </div>
          <nav className="flex items-center gap-4">
            <Button variant="ghost" size="sm">
              Documentation
            </Button>
            <Button variant="ghost" size="sm">
              About
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground text-balance">
            Visualize Medical Imaging in Augmented Reality
          </h2>
          <p className="text-lg text-muted-foreground text-pretty leading-relaxed">
            Transform MRI and CT scans into interactive 3D models. Explore anatomical structures with advanced
            segmentation and immersive AR visualization—all in your browser.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <Button size="lg" className="gap-2" asChild>
              <Link href="/demo">
                <Sparkles className="w-4 h-4" />
                Try Demo
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/viewer">
                <Upload className="w-4 h-4" />
                Upload Scan
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="border-border">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-medical-blue/10 flex items-center justify-center mb-4">
                <Upload className="w-6 h-6 text-medical-blue" />
              </div>
              <CardTitle className="text-foreground">Load Medical Data</CardTitle>
              <CardDescription className="text-muted-foreground">
                Support for NIfTI and DICOM formats with automated preprocessing and normalization
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-medical-teal/10 flex items-center justify-center mb-4">
                <Layers className="w-6 h-6 text-medical-teal" />
              </div>
              <CardTitle className="text-foreground">Automated Segmentation</CardTitle>
              <CardDescription className="text-muted-foreground">
                Isolate anatomical structures using classical and deep learning segmentation techniques
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-medical-coral/10 flex items-center justify-center mb-4">
                <Eye className="w-6 h-6 text-medical-coral" />
              </div>
              <CardTitle className="text-foreground">AR Visualization</CardTitle>
              <CardDescription className="text-muted-foreground">
                Interactive 3D models with layer control, transparency, annotations, and measurements
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-foreground mb-12">How It Works</h3>
          <div className="space-y-8">
            {[
              {
                step: "01",
                title: "Upload Medical Scan",
                description:
                  "Load your MRI or CT scan in NIfTI or DICOM format. Our system handles preprocessing automatically.",
              },
              {
                step: "02",
                title: "Segment Structures",
                description:
                  "Apply automated segmentation to isolate organs, tissues, and anatomical regions of interest.",
              },
              {
                step: "03",
                title: "Generate 3D Mesh",
                description: "Convert segmented volumes into optimized 3D meshes ready for visualization.",
              },
              {
                step: "04",
                title: "Explore in AR",
                description:
                  "View and interact with your 3D models in augmented reality using any device with a camera.",
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-6 items-start">
                <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-medical-blue text-background flex items-center justify-center text-2xl font-bold">
                  {item.step}
                </div>
                <div className="flex-1 pt-2">
                  <h4 className="text-xl font-semibold text-foreground mb-2">{item.title}</h4>
                  <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="border-border bg-card">
          <CardContent className="p-12 text-center">
            <h3 className="text-3xl font-bold text-foreground mb-4">Ready to Get Started?</h3>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
              Upload your first medical scan and experience the future of medical imaging visualization
            </p>
            <Button size="lg" className="gap-2" asChild>
              <Link href="/viewer">
                <Upload className="w-4 h-4" />
                Start Visualizing
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">© 2025 MedAR Viewer. For educational and research purposes.</p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Privacy
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Terms
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
