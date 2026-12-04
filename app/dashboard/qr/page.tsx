import { requireBusinessContext } from "@/lib/get-business-context";
import { QRCodeDisplay } from "@/components/dashboard/qr-code-display";
export default async function QRPage() {
  const { business } = await requireBusinessContext();
  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold text-text-dark">QR Code</h1><p className="text-sm text-muted-foreground mt-0.5">Share your business profile with a QR code</p></div>
      <QRCodeDisplay businessName={business.name} slug={business.slug} />
    </div>
  );
}
