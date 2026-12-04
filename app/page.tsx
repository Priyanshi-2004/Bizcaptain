import Link from "next/link";
import { BizCaptainLogo } from "@/components/brand/bizcaptain-logo";
import {
  Store, Package, Users, MessageSquare, ShoppingCart, BarChart3, QrCode,
  ArrowRight, CheckCircle, ChevronRight, Star, Zap, Shield, TrendingUp,
  Clock, Smartphone,
} from "lucide-react";

const features = [
  { icon: Store,        title: "Digital Business Profile",  desc: "A beautiful, shareable public page with your brand, products and contact info." },
  { icon: Package,      title: "Product Catalogue",         desc: "Showcase products and services with images, prices and availability status." },
  { icon: Users,        title: "Customer Management",       desc: "Save and organise all your customer contacts in one searchable database." },
  { icon: MessageSquare,title: "Enquiry Management",        desc: "Track every customer enquiry from first contact to closed deal." },
  { icon: ShoppingCart, title: "Order Tracking",            desc: "Create orders, update statuses and keep customers informed automatically." },
  { icon: BarChart3,    title: "Business Insights",         desc: "Understand your performance with charts, conversion rates and trends." },
  { icon: QrCode,       title: "QR Profile",                desc: "Generate a scannable QR code for your profile. Share it anywhere." },
  { icon: Zap,          title: "5-Minute Setup",            desc: "Go from signup to a live business profile in under 5 minutes." },
];

const problems = [
  "Customer info scattered across WhatsApp chats, notebooks and spreadsheets",
  "No way to track enquiries or follow up with potential buyers",
  "Product catalogue shared as blurry images on WhatsApp",
  "Order status managed in your head or on paper",
  "Zero visibility into how your business is actually performing",
];

const steps = [
  { n: "1", title: "Create your free account", desc: "Sign up in 30 seconds. No credit card, no technical skills needed." },
  { n: "2", title: "Set up your business",     desc: "Add your name, logo, description, photos and contact details." },
  { n: "3", title: "Add your catalogue",       desc: "Upload products and services with images, prices and descriptions." },
  { n: "4", title: "Share your profile",       desc: "Send your store link or QR code to customers on WhatsApp, Instagram and beyond." },
  { n: "5", title: "Manage and grow",          desc: "Track enquiries, handle orders and watch your business insights grow." },
];

const industries = [
  "Retail & Shops", "Furniture & Interior", "Salons & Spas",
  "Coaching & Tuition", "Healthcare Clinics", "Restaurants & Cafes",
  "Service Providers", "Wholesale & Distributors",
];

const faqs = [
  { q: "Is BizCaptain free to use?",         a: "Yes. BizCaptain has a generous free plan. As your business grows, you can upgrade for more products, team members and advanced features." },
  { q: "Do I need technical knowledge?",     a: "Not at all. If you can use WhatsApp, you can use BizCaptain. We've designed every step to be as simple as possible." },
  { q: "Can customers see my profile without an account?", a: "Yes. Your public store page is accessible to anyone with the link — no signup needed for visitors." },
  { q: "Can I add team members?",            a: "Yes. Add team members with custom roles — Admin, Manager or Staff — so the right people have the right access." },
  { q: "Is my business data secure?",        a: "Absolutely. All data is encrypted, isolated per business, and protected by row-level security. Your data is never shared." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-text-dark overflow-x-hidden">

      {/* ── Navbar ───────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
          <BizCaptainLogo size="sm" showTagline={false} />
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="#features"    className="hover:text-primary-blue transition-colors">Features</Link>
            <Link href="#how-it-works"className="hover:text-primary-blue transition-colors">How it works</Link>
            <Link href="#industries"  className="hover:text-primary-blue transition-colors">Industries</Link>
            <Link href="#faq"         className="hover:text-primary-blue transition-colors">FAQ</Link>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link href="/login"
              className="hidden sm:flex h-9 px-4 items-center rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors">
              Sign in
            </Link>
            <Link href="/register"
              className="flex h-9 px-4 items-center rounded-xl bg-primary-blue text-white text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm">
              Get started free
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-20 pb-24 sm:pt-28 sm:pb-32">
        {/* Background gradients */}
        <div className="absolute inset-0 gradient-hero pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full bg-primary-blue/5 blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-xs font-medium text-primary-blue mb-8">
            <Star className="h-3.5 w-3.5 fill-current" />
            A product by TechYanshi
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-text-dark tracking-tight leading-[1.1] mb-6">
            Run Your Business.<br />
            <span className="text-gradient">Not Your Busywork.</span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-10">
            Manage your business profile, products, customers, enquiries and orders from one simple, beautiful platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/register"
              className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl bg-primary-blue text-white font-semibold text-base hover:bg-blue-700 transition-colors shadow-hover">
              Get started free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="#features"
              className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold text-base hover:bg-slate-50 transition-colors shadow-xs">
              Explore features
            </Link>
          </div>

          <p className="text-xs text-muted-foreground mt-4">Free to start · No credit card required · Setup in 5 minutes</p>

          {/* Dashboard preview mockup */}
          <div className="mt-16 relative">
            <div className="mx-auto max-w-4xl rounded-2xl overflow-hidden border border-slate-200 shadow-xl bg-white">
              {/* Fake browser chrome */}
              <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-400" />
                  <div className="h-3 w-3 rounded-full bg-yellow-400" />
                  <div className="h-3 w-3 rounded-full bg-green-400" />
                </div>
                <div className="flex-1 mx-4 h-5 bg-slate-200 rounded-md text-xs text-slate-400 flex items-center justify-center">
                  bizcaptain.in/dashboard
                </div>
              </div>
              {/* Dashboard preview content */}
              <div className="bg-[#F8FAFF] p-6 min-h-[280px] flex gap-4">
                {/* Fake sidebar */}
                <div className="w-36 bg-white rounded-xl border border-slate-100 p-3 space-y-1 shrink-0 hidden sm:block">
                  <div className="flex items-center gap-2 mb-3">
                    <BizCaptainLogo size="sm" />
                  </div>
                  {["Overview","Enquiries","Orders","Customers","Catalogue"].map((item, i) => (
                    <div key={item} className={`text-xs px-2 py-1.5 rounded-lg font-medium ${i === 0 ? "bg-primary-blue text-white" : "text-slate-500"}`}>
                      {item}
                    </div>
                  ))}
                </div>
                {/* Fake content */}
                <div className="flex-1 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="h-5 w-48 bg-slate-200 rounded-md" />
                      <div className="h-3 w-32 bg-slate-100 rounded-md mt-1.5" />
                    </div>
                    <div className="h-8 w-24 bg-primary-blue rounded-lg" />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: "Products",  val: "24", bg: "bg-blue-50"  },
                      { label: "Customers", val: "128",bg: "bg-emerald-50"},
                      { label: "Enquiries", val: "12", bg: "bg-amber-50" },
                      { label: "Orders",    val: "56", bg: "bg-purple-50"},
                    ].map(c => (
                      <div key={c.label} className={`${c.bg} rounded-xl p-3`}>
                        <p className="text-xl font-bold text-text-dark">{c.val}</p>
                        <p className="text-xs text-muted-foreground">{c.label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-white rounded-xl border border-slate-100 p-3 h-24 flex items-center justify-center">
                    <div className="flex items-end gap-1 h-16">
                      {[40,55,45,70,60,80,65,90,75,85,70,95].map((h, i) => (
                        <div key={i} className="w-4 bg-primary-blue/20 rounded-t-sm" style={{ height: `${h}%` }}>
                          {i === 11 && <div className="w-full h-full bg-primary-blue rounded-t-sm" />}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Problem section ───────────────────────────────────── */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-text-dark mb-4">
              Running a business is hard enough already
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Most small businesses lose customers because they can&apos;t manage the basics efficiently.
            </p>
          </div>
          <div className="space-y-3">
            {problems.map((p, i) => (
              <div key={i} className="flex items-start gap-3 bg-white rounded-xl border border-red-100 p-4 shadow-xs">
                <div className="h-5 w-5 rounded-full bg-red-100 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-red-500 text-xs font-bold">✕</span>
                </div>
                <p className="text-sm text-slate-700">{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Solution ─────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex h-14 w-14 rounded-2xl bg-blue-50 items-center justify-center mb-6 mx-auto">
            <Shield className="h-7 w-7 text-primary-blue" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-text-dark mb-5">
            BizCaptain brings everything together
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed mb-8">
            One dashboard. Your digital business profile, complete product catalogue, customer database, enquiry tracking and order management — connected, organised and always in your control.
          </p>
          <Link href="/register"
            className="inline-flex items-center gap-2 h-12 px-8 rounded-xl bg-primary-blue text-white font-semibold text-base hover:bg-blue-700 transition-colors shadow-hover">
            Start for free <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section id="features" className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-text-dark mb-4">
              Everything you need to run your business
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Built for small businesses that want to operate like a professional brand.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="card-hover p-6 group">
                <div className="h-11 w-11 rounded-xl bg-blue-50 flex items-center justify-center mb-4 group-hover:bg-primary-blue transition-colors">
                  <f.icon className="h-5 w-5 text-primary-blue group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-semibold text-text-dark mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-text-dark mb-4">Up and running in minutes</h2>
            <p className="text-muted-foreground text-lg">Five simple steps to your digital business presence.</p>
          </div>
          <div className="space-y-0">
            {steps.map((s, i) => (
              <div key={s.n} className="flex gap-5 group">
                <div className="flex flex-col items-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-blue text-white font-bold text-sm shrink-0 shadow-sm">
                    {s.n}
                  </div>
                  {i < steps.length - 1 && <div className="w-0.5 flex-1 bg-blue-100 my-1" />}
                </div>
                <div className="pb-8 pt-1 flex-1">
                  <h3 className="font-semibold text-text-dark mb-1">{s.title}</h3>
                  <p className="text-sm text-muted-foreground">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Industries ───────────────────────────────────────── */}
      <section id="industries" className="py-20 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-text-dark mb-4">Built for businesses like yours</h2>
          <p className="text-muted-foreground text-lg mb-10 max-w-xl mx-auto">
            If you serve customers, BizCaptain is designed for you.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {industries.map((b) => (
              <div key={b} className="flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-medium shadow-xs hover:border-primary-blue hover:text-primary-blue transition-colors cursor-default">
                <CheckCircle className="h-3.5 w-3.5 text-primary-blue" />
                {b}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats strip ──────────────────────────────────────── */}
      <section className="py-14 bg-gradient-navy text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
            {[
              { val: "5 min",  label: "Setup time" },
              { val: "Free",   label: "To get started" },
              { val: "100%",   label: "Data ownership" },
              { val: "24/7",   label: "Profile availability" },
            ].map(s => (
              <div key={s.label}>
                <p className="text-3xl font-extrabold text-white mb-1">{s.val}</p>
                <p className="text-sm text-white/60">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────── */}
      <section id="faq" className="py-20 bg-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-text-dark mb-4">Frequently asked questions</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <details key={i} className="group rounded-xl border border-slate-200 bg-white p-5 cursor-pointer">
                <summary className="flex items-center justify-between font-semibold text-sm text-text-dark list-none">
                  {f.q}
                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-90 shrink-0 ml-4" />
                </summary>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────── */}
      <section className="py-24 gradient-navy text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 right-20 w-72 h-72 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-10 left-20 w-96 h-96 rounded-full bg-bright-blue blur-3xl" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6">
          <div className="inline-flex h-14 w-14 rounded-2xl bg-white/10 items-center justify-center mb-6 mx-auto">
            <TrendingUp className="h-7 w-7 text-bright-blue" />
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold mb-5 leading-tight">
            Ready to take control<br />of your business?
          </h2>
          <p className="text-lg text-white/70 mb-10 max-w-xl mx-auto">
            Join thousands of businesses using BizCaptain to work smarter and grow faster.
          </p>
          <Link href="/register"
            className="inline-flex items-center gap-2 h-12 px-10 rounded-xl bg-white text-navy font-bold text-base hover:bg-blue-50 transition-colors shadow-hover">
            Create your free account <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="text-xs text-white/40 mt-4">No credit card required · Setup in 5 minutes</p>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="border-t bg-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid gap-8 md:grid-cols-4 mb-10">
            <div className="md:col-span-2">
              <BizCaptainLogo size="sm" showTagline className="mb-3" />
              <p className="text-sm text-muted-foreground max-w-xs mb-4 leading-relaxed">
                Your Business. In Control. A digital business management platform for small businesses and local brands across India.
              </p>
              <p className="text-xs text-muted-foreground">
                BizCaptain is a product by{" "}
                <span className="font-semibold text-primary-blue">TechYanshi</span>
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm text-text-dark">Product</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><Link href="#features" className="hover:text-primary-blue transition-colors">Features</Link></li>
                <li><Link href="/register" className="hover:text-primary-blue transition-colors">Get Started</Link></li>
                <li><Link href="/login"    className="hover:text-primary-blue transition-colors">Sign In</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm text-text-dark">Company</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><span className="cursor-not-allowed">About BizCaptain</span></li>
                <li><span className="cursor-not-allowed">Contact Us</span></li>
                <li><span className="cursor-not-allowed">Privacy Policy</span></li>
                <li><span className="cursor-not-allowed">Terms of Service</span></li>
              </ul>
            </div>
          </div>
          <div className="border-t pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <p>© {new Date().getFullYear()} BizCaptain. A TechYanshi Product. All rights reserved.</p>
            <p>Built with ♥ for small businesses across India</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
