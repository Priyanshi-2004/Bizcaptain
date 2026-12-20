import Link from "next/link";
import { BizCaptainLogo } from "@/components/brand/bizcaptain-logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left decorative panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[50%] relative overflow-hidden gradient-navy flex-col justify-between p-12">
        {/* Background blobs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-bright-blue/10 blur-3xl" />
          <div className="absolute top-1/2 -right-24 w-80 h-80 rounded-full bg-primary-blue/20 blur-3xl" />
          <div className="absolute -bottom-24 left-1/4 w-72 h-72 rounded-full bg-white/5 blur-3xl" />
        </div>

        <div className="relative z-10">
          <BizCaptainLogo variant="white" size="md" showTagline />
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <h2 className="text-3xl font-bold text-white leading-tight mb-3">
              Your Business,<br />
              <span className="text-bright-blue">On Autopilot.</span>
            </h2>
            <p className="text-white/60 text-sm leading-relaxed max-w-sm">
              Manage your digital catalogue, customers, enquiries and orders from one beautiful platform.
            </p>
          </div>

          {/* Feature list */}
          <ul className="space-y-3">
            {[
              "Digital business profile & catalogue",
              "Customer & enquiry management",
              "Order tracking & insights",
              "Team collaboration with roles",
            ].map((f) => (
              <li key={f} className="flex items-center gap-3 text-sm text-white/80">
                <div className="h-5 w-5 rounded-full bg-bright-blue/20 flex items-center justify-center shrink-0">
                  <svg className="h-3 w-3 text-bright-blue" fill="none" viewBox="0 0 12 12">
                    <path d="M2 6l2.5 2.5L10 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10">
          <p className="text-white/40 text-xs">
            © {new Date().getFullYear()} TechYanshi Business Suite · A product by{" "}
            <span className="text-white/60 font-medium">TechYanshi</span>
          </p>
        </div>
      </div>

      {/* Right — form panel */}
      <div className="flex-1 flex flex-col min-h-screen bg-white">
        {/* Mobile header */}
        <header className="lg:hidden px-6 pt-6 pb-2">
          <Link href="/">
            <BizCaptainLogo size="sm" />
          </Link>
        </header>

        <main className="flex-1 flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-sm">
            {children}
          </div>
        </main>

        <footer className="lg:hidden p-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} TechYanshi Business Suite · A TechYanshi Product
        </footer>
      </div>
    </div>
  );
}
