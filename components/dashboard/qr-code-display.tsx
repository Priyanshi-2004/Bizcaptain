"use client";

import { useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Download, Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/components/ui/use-toast";
import { getPublicStoreUrl } from "@/lib/utils";
import Link from "next/link";

export function QRCodeDisplay({ businessName, slug }: { businessName: string; slug: string }) {
  const url = getPublicStoreUrl(slug);
  const svgRef = useRef<HTMLDivElement>(null);

  const downloadQR = () => {
    const svg = svgRef.current?.querySelector("svg");
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    canvas.width = 400; canvas.height = 400;
    const ctx = canvas.getContext("2d")!;
    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, 400, 400);
      ctx.drawImage(img, 0, 0, 400, 400);
      const a = document.createElement("a");
      a.download = `${slug}-qr.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  const copyUrl = () => {
    navigator.clipboard.writeText(url);
    toast({ title: "URL copied!" });
  };

  return (
    <div className="space-y-4">
      <Card className="border-0 shadow-sm">
        <CardContent className="pt-6 flex flex-col items-center gap-6">
          <div ref={svgRef} className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
            <QRCodeSVG
              value={url}
              size={200}
              level="H"
              includeMargin={false}
              fgColor="#071B49"
            />
          </div>
          <div className="text-center">
            <p className="font-semibold text-text-dark">{businessName}</p>
            <p className="text-xs text-muted-foreground mt-1 break-all">{url}</p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button onClick={downloadQR}><Download className="h-4 w-4 mr-2" />Download PNG</Button>
            <Button variant="outline" onClick={copyUrl}><Copy className="h-4 w-4 mr-2" />Copy URL</Button>
            <Button variant="outline" asChild>
              <Link href={url} target="_blank"><ExternalLink className="h-4 w-4 mr-2" />Open store</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm bg-blue-50">
        <CardContent className="pt-4 pb-4">
          <p className="text-sm font-medium text-primary-blue mb-1">How to use your QR code</p>
          <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
            <li>Print it on business cards, flyers, or packaging</li>
            <li>Display it at your shop counter</li>
            <li>Share it on WhatsApp or social media</li>
            <li>Add it to invoices or receipts</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
