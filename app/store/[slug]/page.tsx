import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MapPin, Phone, Mail, Globe, MessageCircle, Clock, Share2, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import type { Business, Product } from "@/types/database";
import { EnquiryForm } from "@/components/store/enquiry-form";
import { ShareButton } from "@/components/store/share-button";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const supabase = createClient();
  const { data: business } = await supabase
    .from("businesses").select("name, description").eq("slug", params.slug).eq("is_published", true).maybeSingle();
  if (!business) return { title: "Business not found" };
  return { title: `${business.name} | TechYanshi Business Suite`, description: business.description ?? undefined };
}

export default async function StorePage({ params }: { params: { slug: string } }) {
  const supabase = createClient();

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("slug", params.slug)
    .eq("is_published", true)
    .maybeSingle() as { data: Business | null };

  if (!business) notFound();

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("business_id", business.id)
    .eq("status", "published")
    .eq("is_available", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false }) as { data: Product[] | null };

  const list = products ?? [];
  const featured = list.filter((p) => p.is_featured);
  const regular = list.filter((p) => !p.is_featured);
  const brandColor = business.brand_color ?? "#1264D8";

  const hours = business.working_hours as Record<string, { open: string; close: string; closed: boolean }> | null;
  const social = business.social_links as Record<string, string> | null;

  const days = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];

  return (
    <div className="min-h-screen bg-[#F5F8FF]">
      {/* Cover */}
      <div className="relative h-48 md:h-64 w-full" style={{ backgroundColor: brandColor + "22" }}>
        {business.cover_url && (
          <img src={business.cover_url} alt="Cover" className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${brandColor}44, transparent)` }} />
      </div>

      <div className="max-w-4xl mx-auto px-4">
        {/* Profile header */}
        <div className="relative -mt-16 mb-6 flex items-end gap-4">
          <div className="h-28 w-28 rounded-2xl border-4 border-white shadow-lg bg-white flex items-center justify-center overflow-hidden shrink-0">
            {business.logo_url ? (
              <img src={business.logo_url} alt={business.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-bold" style={{ color: brandColor }}>{business.name[0]}</span>
            )}
          </div>
          <div className="pb-2 flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-text-dark truncate">{business.name}</h1>
            {business.category && <p className="text-sm text-muted-foreground">{business.category}</p>}
            {business.city && (
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="h-3 w-3" />{business.city}{business.state ? `, ${business.state}` : ""}
              </p>
            )}
          </div>
          <div className="pb-2 shrink-0">
            <ShareButton slug={business.slug} businessName={business.name} />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left — products */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            {business.description && (
              <div className="bg-white rounded-xl p-5 shadow-sm border border-blue-50">
                <p className="text-sm text-slate-600 leading-relaxed">{business.description}</p>
              </div>
            )}

            {/* Products */}
            {list.length > 0 ? (
              <div>
                <h2 className="text-lg font-semibold text-text-dark mb-4">
                  Products & Services
                  <span className="ml-2 text-sm font-normal text-muted-foreground">({list.length})</span>
                </h2>

                {featured.length > 0 && (
                  <div className="mb-6">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">Featured</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {featured.map((p) => <ProductCard key={p.id} product={p} brandColor={brandColor} business={business} />)}
                    </div>
                  </div>
                )}

                {regular.length > 0 && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {regular.map((p) => <ProductCard key={p.id} product={p} brandColor={brandColor} business={business} />)}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-xl p-10 text-center shadow-sm border border-blue-50">
                <Package className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">No products listed yet</p>
              </div>
            )}
          </div>

          {/* Right — contact + enquiry */}
          <div className="space-y-4">
            {/* Contact */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-blue-50 space-y-3">
              <h3 className="font-semibold text-sm">Contact</h3>
              {business.phone && (
                <a href={`tel:${business.phone}`} className="flex items-center gap-2 text-sm text-slate-600 hover:text-primary-blue">
                  <Phone className="h-4 w-4 shrink-0" />{business.phone}
                </a>
              )}
              {business.whatsapp_number && (
                <a href={`https://wa.me/${business.whatsapp_number.replace(/\D/g,"")}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-700">
                  <MessageCircle className="h-4 w-4 shrink-0" />WhatsApp
                </a>
              )}
              {business.email && (
                <a href={`mailto:${business.email}`} className="flex items-center gap-2 text-sm text-slate-600 hover:text-primary-blue">
                  <Mail className="h-4 w-4 shrink-0" />{business.email}
                </a>
              )}
              {business.website && (
                <a href={business.website} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-slate-600 hover:text-primary-blue">
                  <Globe className="h-4 w-4 shrink-0" />Website
                </a>
              )}
              {business.address && (
                <p className="flex items-start gap-2 text-sm text-slate-600">
                  <MapPin className="h-4 w-4 shrink-0 mt-0.5" />{business.address}
                </p>
              )}

              {/* Social */}
              {social && Object.keys(social).filter(k => social[k]).length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(social).filter(([, v]) => v).map(([k, v]) => (
                    <a key={k} href={v} target="_blank" rel="noopener noreferrer"
                      className="text-xs px-2 py-1 rounded-full bg-blue-50 text-primary-blue hover:bg-blue-100 capitalize">
                      {k}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Working hours */}
            {hours && (
              <div className="bg-white rounded-xl p-5 shadow-sm border border-blue-50">
                <h3 className="font-semibold text-sm flex items-center gap-2 mb-3">
                  <Clock className="h-4 w-4" /> Working hours
                </h3>
                <div className="space-y-1.5">
                  {days.map((day) => {
                    const h = hours[day];
                    if (!h) return null;
                    return (
                      <div key={day} className="flex justify-between text-xs">
                        <span className="capitalize text-slate-500">{day}</span>
                        <span className={h.closed ? "text-red-400" : "text-slate-700"}>
                          {h.closed ? "Closed" : `${h.open} – ${h.close}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Enquiry form */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-blue-50">
              <h3 className="font-semibold text-sm mb-4">Send an enquiry</h3>
              <EnquiryForm businessId={business.id} products={list} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="py-10 text-center text-xs text-muted-foreground">
          Powered by <span className="font-semibold text-primary-blue">TechYanshi Business Suite</span>
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product, brandColor, business }: { product: Product; brandColor: string; business: Business }) {
  return (
    <div className="bg-white rounded-xl border border-blue-50 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="h-40 bg-light-bg flex items-center justify-center overflow-hidden">
        {product.images && product.images.length > 0 ? (
          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <Package className="h-8 w-8 text-slate-300" />
        )}
      </div>
      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-sm text-text-dark line-clamp-2">{product.name}</h3>
          {product.is_featured && (
            <Badge className="text-xs shrink-0" style={{ backgroundColor: brandColor }}>Featured</Badge>
          )}
        </div>
        {product.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">{product.description}</p>
        )}
        <div className="flex items-center justify-between">
          {product.price != null && business.show_prices_publicly ? (
            <p className="font-semibold text-sm" style={{ color: brandColor }}>{formatCurrency(product.price)}</p>
          ) : (
            <p className="text-xs text-muted-foreground">Price on request</p>
          )}
          <Badge variant="outline" className="text-xs capitalize">{product.type}</Badge>
        </div>
      </div>
    </div>
  );
}
