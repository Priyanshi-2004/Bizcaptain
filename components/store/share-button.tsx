"use client";

import { Share2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { getPublicStoreUrl } from "@/lib/utils";

export function ShareButton({ slug, businessName }: { slug: string; businessName: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = getPublicStoreUrl(slug);
    if (navigator.share) {
      await navigator.share({ title: businessName, url });
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={handleShare}>
      {copied ? <Check className="h-4 w-4 mr-1.5 text-emerald-600" /> : <Share2 className="h-4 w-4 mr-1.5" />}
      {copied ? "Copied!" : "Share"}
    </Button>
  );
}
