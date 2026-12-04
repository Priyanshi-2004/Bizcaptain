import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function StoreNotFound() {
  return (
    <div className="min-h-screen bg-light-bg flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-4xl font-bold text-text-dark mb-2">Business not found</h1>
      <p className="text-muted-foreground mb-6">This business profile doesn&apos;t exist or hasn&apos;t been published yet.</p>
      <Button asChild variant="outline"><Link href="/">Go home</Link></Button>
    </div>
  );
}
