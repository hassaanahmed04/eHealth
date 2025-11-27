"use client"

import { useEffect, useRef, useState } from "react"
import QRCode from "qrcode"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Download, Copy, Check, Smartphone } from "lucide-react"

interface QRCodeGeneratorProps {
  url: string
  title?: string
  description?: string
}

export function QRCodeGenerator({ url, title = "Scan to View in AR", description }: QRCodeGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [copied, setCopied] = useState(false)
  const [qrGenerated, setQrGenerated] = useState(false)

  useEffect(() => {
    if (canvasRef.current && url) {
      QRCode.toCanvas(
        canvasRef.current,
        url,
        {
          width: 256,
          margin: 2,
          color: {
            dark: "#1e293b",
            light: "#ffffff",
          },
          errorCorrectionLevel: "H",
        },
        (error) => {
          if (error) {
            console.error("[v0] QR Code generation error:", error)
          } else {
            setQrGenerated(true)
          }
        },
      )
    }
  }, [url])

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error("[v0] Failed to copy URL:", error)
    }
  }

  const handleDownloadQR = () => {
    if (canvasRef.current) {
      const dataUrl = canvasRef.current.toDataURL("image/png")
      const link = document.createElement("a")
      link.download = `medar-qr-${Date.now()}.png`
      link.href = dataUrl
      link.click()
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-medical-blue" />
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-white p-4 rounded-xl border-2 border-border inline-block">
          <canvas ref={canvasRef} className="w-64 h-64" />
        </div>

        {qrGenerated && (
          <div className="space-y-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <p className="text-sm text-muted-foreground">Scan with your mobile device to view in AR</p>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCopyUrl} className="flex-1 bg-transparent">
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Link
                  </>
                )}
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownloadQR} className="flex-1 bg-transparent">
                <Download className="w-4 h-4 mr-2" />
                Download QR
              </Button>
            </div>

            <div className="bg-muted/50 rounded-lg p-3 mt-3">
              <p className="text-xs text-muted-foreground font-mono break-all">{url}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
