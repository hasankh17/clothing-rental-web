import { useEffect, useState } from "react"
import {
  ArrowRight,
  Sparkles,
  Package,
  RefreshCw,
  ShieldCheck,
  Star,
  Check,
  Heart,
  Calendar,
} from "lucide-react"

import { productService } from "@/services/productService"
import { CategoryService } from "@/services/categoryServices"
import type { CategoryDto, ProductSummaryDto } from "@/types/api"
import ProductCard from "@/components/ProductCard"
import ProductDetailModal from "@/components/ProductDetailModal"
import { Button } from "@/components/ui/button"

interface HomePageProps {
  onNavigateBrowse: (options?: { categoryId?: string; tag?: string | null }) => void
  onNavigateHowItWorks: () => void
  onNavigatePlans: () => void
  onNavigatePartner: () => void
  canAccessStudio: boolean
  onNavigateListItem: () => void
}

const FEATURED_DESIGNERS = [
  "Sana Safinaz",
  "Élan",
  "Faraz Manan",
  "HSY",
  "Zara Shahjahan",
  "Sania Maskatiya",
  "Suffuse",
  "Maria.B",
  "Khaadi Khas",
  "Asim Jofa",
]

const OCCASION_EDITS = [
  {
    title: "Barat & Walima",
    subtitle: "Hand-embellished bridal lehengas, pishwas & zardozi formals",
    tag: "Bridal",
    image:
      "https://images.unsplash.com/photo-1583391733956-6c78276477e2?q=80&w=900&auto=format&fit=crop",
  },
  {
    title: "Mehndi & Mayun",
    subtitle: "Vibrant gota, mirror-work shararas & festive hues",
    tag: "Mehndi",
    image:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop",
  },
  {
    title: "Nikkah & Engagement",
    subtitle: "Ivory, champagne & pastel chikankari, tissue and organza",
    tag: "Formal",
    image:
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=900&auto=format&fit=crop",
  },
  {
    title: "Eid, Dawat & Pret",
    subtitle: "Luxury silk kaftans, velvet shawls & tailored festive sets",
    tag: "Festive",
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=900&auto=format&fit=crop",
  },
]

const REVIEWS = [
  {
    name: "Ayesha M.",
    location: "DHA, Lahore",
    plan: "Wedding Season Pro",
    quote:
      "Wore a Rs. 185,000 heavily embellished Walima pishwas for a fraction of the price—delivered to DHA Lahore steamed in a garment box with zero dry-cleaning stress.",
  },
  {
    name: "Zoya H.",
    location: "Clifton, Karachi",
    plan: "Single Event Renter",
    quote:
      "Finding a last-minute Mehndi outfit in Karachi used to mean Rs. 40,000+ spent for one night. RentMyFit made it effortless and Cash on Delivery was super convenient.",
  },
  {
    name: "Maham S.",
    location: "F-7, Islamabad",
    plan: "Dawat & Festive Pass",
    quote:
      "Every dawat, Eid, and family dinner feels fresh now without filling my wardrobe with outfits I only wear once.",
  },
]

const HERO_FALLBACK =
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=1000&auto=format&fit=crop"

export default function HomePage({
  onNavigateBrowse,
  onNavigateHowItWorks,
  onNavigatePlans,
  onNavigatePartner,
  canAccessStudio,
  onNavigateListItem,
}: HomePageProps) {
  const [products, setProducts] = useState<ProductSummaryDto[]>([])
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showcaseFilter, setShowcaseFilter] = useState<"all" | "in-stock" | "under-5000">("all")
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const [newsletterEmail, setNewsletterEmail] = useState("")
  const [newsletterSent, setNewsletterSent] = useState(false)

  useEffect(() => {
    let active = true
    async function loadHomeData() {
      try {
        setIsLoading(true)
        const [prodRes, catRes] = await Promise.allSettled([
          productService.searchProducts({ pageSize: 8, sortBy: "Newest" }),
          CategoryService.getCategories(false),
        ])
        if (!active) return
        if (prodRes.status === "fulfilled") {
          setProducts(prodRes.value.items)
        }
        if (catRes.status === "fulfilled") {
          setCategories(catRes.value.slice(0, 6))
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }
    loadHomeData()
    return () => {
      active = false
    }
  }, [])

  const filteredProducts = products
    .filter((p) => {
      if (showcaseFilter === "in-stock") return p.totalQuantityAvailable > 0
      if (showcaseFilter === "under-5000") return p.rentalPriceDaily <= 5000
      return true
    })
    .slice(0, 4)

  const liveBrands = Array.from(
    new Set([
      ...products.map((p) => p.brand).filter(Boolean),
      ...FEATURED_DESIGNERS,
    ])
  )

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newsletterEmail.trim()) return
    setNewsletterSent(true)
    setNewsletterEmail("")
  }

  return (
    <div className="space-y-20 md:space-y-28 pb-12">
      {/* ======================================================= */}
      {/* 1. EDITORIAL HERO SECTION */}
      {/* ======================================================= */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blush via-card to-champagne border border-border px-6 py-12 sm:px-10 md:px-14 md:py-16 shadow-[0_24px_70px_-30px_rgba(26,22,20,0.16)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-7 relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-card/90 border border-rose-editorial/25 text-[11px] uppercase tracking-[0.2em] font-semibold text-rose-editorial shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              Pakistan&apos;s Luxury Rental Closet · Shadi &amp; Festive Edit
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-foreground leading-[1.05]">
              Designer Couture,{" "}
              <span className="italic font-medium text-rose-editorial">
                Effortlessly
              </span>{" "}
              Rented.
            </h1>

            <p className="text-base text-muted-foreground max-w-xl leading-relaxed">
              Wear Pakistan&apos;s finest bridal, Mehndi, Walima, and festive formals
              at up to 85% off retail. Express delivery across Lahore, Karachi &amp;
              Islamabad with complimentary dry cleaning and Cash on Delivery.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="button"
                onClick={() => onNavigateBrowse()}
                className="h-12 px-8 rounded-full text-sm font-semibold shadow-md"
              >
                Explore the Closet <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={onNavigateHowItWorks}
                className="h-12 px-7 rounded-full text-sm font-semibold bg-card/80 hover:bg-card"
              >
                See How It Works
              </Button>
            </div>

            {/* Trust Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-border/80 max-w-lg">
              <div>
                <div className="font-serif text-2xl font-semibold text-foreground">
                  4.9★
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Verified Renters
                </div>
              </div>
              <div>
                <div className="font-serif text-2xl font-semibold text-foreground">
                  Rs. 0
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Dry Cleaning Fee
                </div>
              </div>
              <div>
                <div className="font-serif text-2xl font-semibold text-foreground">
                  COD
                </div>
                <div className="text-[11px] text-muted-foreground">
                  &amp; Card Accepted
                </div>
              </div>
            </div>
          </div>

          {/* Right Editorial Visual Collage */}
          <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-center">
            <div className="col-span-7 relative">
              <div className="aspect-[3/4] rounded-3xl overflow-hidden border border-border shadow-xl bg-secondary">
                <img
                  src="https://images.unsplash.com/photo-1583391733956-6c78276477e2?q=80&w=1000&auto=format&fit=crop"
                  alt="Pakistani festive bridal couture rental"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = HERO_FALLBACK
                  }}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              {/* Floating Pill */}
              <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-4 -left-4 bg-card/95 backdrop-blur-md border border-border rounded-2xl px-4 py-3 shadow-lg">
                <div className="w-9 h-9 rounded-full bg-blush text-rose-editorial flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-foreground">
                    1–14 Day Shadi Windows
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Or rotate monthly with a Pass
                  </div>
                </div>
              </div>
            </div>

            <div className="col-span-5 space-y-4">
              <div className="aspect-[3/4] rounded-3xl overflow-hidden border border-border shadow-lg bg-secondary">
                <img
                  src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop"
                  alt="Embroidered formal lehenga rental"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = HERO_FALLBACK
                  }}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="p-4 rounded-2xl bg-card/90 border border-border shadow-xs space-y-1">
                <div className="flex items-center gap-1 text-rose-editorial text-[10px] uppercase tracking-[0.18em] font-semibold">
                  <Heart className="w-3 h-3 fill-current" /> Conscious Couture
                </div>
                <p className="text-xs text-muted-foreground leading-snug">
                  Look unforgettable at every Mehndi, Barat &amp; Dawat without Rs. 100k+ wardrobe waste.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================= */}
      {/* 2. DESIGNER BRAND MARQUEE */}
      {/* ======================================================= */}
      <section className="space-y-4">
        <p className="text-center text-[11px] uppercase tracking-[0.25em] font-semibold text-muted-foreground">
          Curated Pakistani Couture &amp; Luxury Pret Houses
        </p>
        <div className="relative overflow-hidden py-4 border-y border-border bg-card/50">
          <div className="animate-marquee items-center gap-12 px-6">
            {[...liveBrands, ...liveBrands].map((brand, idx) => (
              <span
                key={`${brand}-${idx}`}
                className="font-serif text-xl sm:text-2xl tracking-wide text-foreground/75 hover:text-rose-editorial transition-colors whitespace-nowrap"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================= */}
      {/* 3. HOW IT WORKS (3-STEP EDITORIAL STRIP) */}
      {/* ======================================================= */}
      <section className="space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-rose-editorial">
              The Rental Ritual
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground tracking-tight">
              Your Wedding &amp; Festive Closet in 3 Steps
            </h2>
          </div>

          <button
            type="button"
            onClick={onNavigateHowItWorks}
            className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground hover:text-rose-editorial inline-flex items-center gap-1.5 transition-colors self-start md:self-auto"
          >
            Full Guide &amp; FAQs <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              icon: Sparkles,
              title: "Pick Your Jora",
              desc: "Filter by event, size, or designer. Check live availability for your wedding or dawat dates and reserve in PKR.",
            },
            {
              step: "02",
              icon: Package,
              title: "Delivered Ready to Wear",
              desc: "Arrives pressed and sealed in a protective garment bag in Lahore, Karachi, Islamabad & nationwide—pay via COD or card.",
            },
            {
              step: "03",
              icon: RefreshCw,
              title: "Pickup & Free Dry Clean",
              desc: "Once the event wraps, schedule our rider pickup or drop-off. Skip the laundry—expert dry cleaning is on us.",
            },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.step}
                className="p-7 rounded-3xl bg-card border border-border space-y-4 shadow-xs hover:border-rose-editorial/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-3xl italic text-rose-editorial/80">
                    {item.step}
                  </span>
                  <div className="w-10 h-10 rounded-full bg-blush text-rose-editorial flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* ======================================================= */}
      {/* 4. CURATED BY OCCASION + LIVE CATEGORIES */}
      {/* ======================================================= */}
      <section className="space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-rose-editorial">
            Dressed For Every Function
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-foreground tracking-tight">
            Shop by Occasion
          </h2>
          <p className="text-sm text-muted-foreground">
            Tap any function edit to jump straight into matching designer rentals.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {OCCASION_EDITS.map((edit) => (
            <button
              key={edit.tag}
              type="button"
              onClick={() => onNavigateBrowse({ tag: edit.tag })}
              className="group relative aspect-[3/4] rounded-3xl overflow-hidden text-left border border-border shadow-sm bg-secondary"
            >
              <img
                src={edit.image}
                alt={edit.title}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = HERO_FALLBACK
                }}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 space-y-1 text-white">
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-white/80">
                  #{edit.tag}
                </span>
                <h3 className="font-serif text-2xl font-semibold">{edit.title}</h3>
                <p className="text-xs text-white/80 line-clamp-2">{edit.subtitle}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Dynamic Categories Pill Strip from Backend */}
        {categories.length > 0 && (
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <span className="text-xs font-medium text-muted-foreground mr-1">
              Collections:
            </span>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigateBrowse({ categoryId: cat.id })}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-card border border-border hover:border-rose-editorial hover:text-rose-editorial transition-colors shadow-2xs"
              >
                {cat.name}
                {cat.productCount > 0 && (
                  <span className="ml-1.5 text-[10px] text-muted-foreground">
                    ({cat.productCount})
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* ======================================================= */}
      {/* 5. TRENDING IN THE CLOSET (LIVE API PRODUCTS) */}
      {/* ======================================================= */}
      <section className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-rose-editorial">
              Just Landed
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground tracking-tight">
              Trending in the Closet
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: "All New" },
              { id: "in-stock", label: "Ready to Dispatch" },
              { id: "under-5000", label: "Under Rs. 5,000/day" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setShowcaseFilter(tab.id as typeof showcaseFilter)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  showcaseFilter === tab.id
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigateBrowse()}
              className="rounded-full text-xs ml-1 bg-card"
            >
              View All <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-[420px] rounded-2xl bg-secondary animate-pulse" />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={(p) => setSelectedProductId(String(p.id))}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-card border border-dashed border-border p-12 text-center space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-foreground">
              Ready to stock your Pakistani designer closet
            </h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              {canAccessStudio
                ? "Start the API server or publish your first bridal, formal, or festive piece in Studio to feature live arrivals here."
                : "Start the API server or check back shortly as partner boutiques add new bridal, formal, and festive arrivals."}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {canAccessStudio ? (
                <Button
                  type="button"
                  onClick={onNavigateListItem}
                  className="rounded-full px-6 text-xs"
                >
                  List First Designer Piece
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={onNavigatePartner}
                  className="rounded-full px-6 text-xs"
                >
                  Partner as a Brand
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => onNavigateBrowse()}
                className="rounded-full px-6 text-xs"
              >
                Open Catalog
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* ======================================================= */}
      {/* 6. MEMBERSHIP VALUE SPOTLIGHT */}
      {/* ======================================================= */}
      <section className="rounded-[2rem] bg-primary text-primary-foreground p-8 sm:p-12 md:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center shadow-xl">
        <div className="lg:col-span-7 space-y-5">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] font-semibold text-[#E89A90]">
            <ShieldCheck className="w-4 h-4" /> Shadi &amp; Festive Season Pass
          </span>

          <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight leading-tight">
            One Monthly Pass. Endless New Looks.
          </h2>

          <p className="text-sm sm:text-base text-primary-foreground/75 max-w-xl leading-relaxed">
            Packed wedding calendar or back-to-back dawats? Choose a monthly
            wardrobe pass to rotate 4 to 6 luxury designer outfits per month—saving
            over Rs. 100,000 in retail purchases.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
            {[
              "Express rider delivery across major cities",
              "Eco-friendly dry cleaning included",
              "Cash on Delivery, JazzCash / Easypaisa & Cards",
              "Pause or cancel anytime between seasons",
            ].map((perk) => (
              <div key={perk} className="flex items-center gap-2 text-primary-foreground/90">
                <Check className="w-4 h-4 text-[#E89A90] shrink-0" />
                <span>{perk}</span>
              </div>
            ))}
          </div>

          <div className="pt-3 flex flex-wrap gap-3">
            <Button
              type="button"
              onClick={onNavigatePlans}
              className="h-12 px-8 rounded-full bg-background text-foreground hover:bg-background/90 text-sm font-semibold"
            >
              Compare PKR Plans
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onNavigatePartner}
              className="h-12 px-7 rounded-full border-primary-foreground/25 text-primary-foreground bg-transparent hover:bg-primary-foreground/10 text-sm font-semibold"
            >
              Partner With Us (For Brands)
            </Button>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="p-6 rounded-2xl bg-primary-foreground/8 border border-primary-foreground/12 space-y-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#E89A90] font-semibold">
              Most Popular
            </span>
            <div className="font-serif text-3xl font-semibold">Rs. 14,900</div>
            <div className="text-xs font-medium">Dawat &amp; Festive · 4 Outfits/mo</div>
            <p className="text-[11px] text-primary-foreground/70">
              Access Rs. 120,000+ in luxury pret &amp; formals.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-primary-foreground/8 border border-primary-foreground/12 space-y-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-primary-foreground/60 font-semibold">
              Shadi Season
            </span>
            <div className="font-serif text-3xl font-semibold">Rs. 24,900</div>
            <div className="text-xs font-medium">Wedding Pro · 6 Heavy Outfits</div>
            <p className="text-[11px] text-primary-foreground/70">
              Includes bridal/formal wear &amp; priority dispatch.
            </p>
          </div>
        </div>
      </section>

      {/* ======================================================= */}
      {/* 7. MEMBER REVIEWS & NEWSLETTER */}
      {/* ======================================================= */}
      <section className="space-y-12">
        <div className="text-center space-y-2">
          <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-rose-editorial">
            Loved Across Pakistan
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            Seen on RentMyFit Members
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {REVIEWS.map((review) => (
            <div
              key={review.name}
              className="p-6 rounded-3xl bg-card border border-border space-y-4 shadow-xs"
            >
              <div className="flex items-center gap-1 text-[#C89D54]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <p className="text-sm text-foreground leading-relaxed italic font-serif text-[17px]">
                &ldquo;{review.quote}&rdquo;
              </p>
              <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">{review.name}</span>
                <span className="text-muted-foreground">
                  {review.plan} · {review.location}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Editorial Newsletter Strip */}
        <div className="rounded-3xl bg-blush border border-rose-editorial/20 p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
              Get 20% Off Your First Rental Box
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Join for early access to new bridal &amp; festive drops across Lahore, Karachi &amp; Islamabad.
            </p>
          </div>

          {newsletterSent ? (
            <div className="px-5 py-3 rounded-full bg-card border border-sage/30 text-sage text-xs font-semibold">
              Shukriya! Use code <span className="font-bold">WELCOME20</span> in your Rental Bag.
            </div>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              className="flex w-full md:w-auto max-w-md gap-2"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 h-11 px-4 rounded-full bg-card border border-border text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-rose-editorial/40"
              />
              <Button type="submit" className="h-11 px-6 rounded-full text-xs font-semibold">
                Unlock 20% Off
              </Button>
            </form>
          )}
        </div>
      </section>

      <ProductDetailModal
        productIdOrSlug={selectedProductId}
        onClose={() => setSelectedProductId(null)}
      />
    </div>
  )
}
