import { useState } from "react"
import {
  Sparkles,
  RefreshCw,
  ShieldCheck,
  Truck,
  ChevronDown,
  ArrowRight,
  CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface HowItWorksPageProps {
  onBrowseCloset: () => void
  onViewPlans: () => void
}

const STEPS = [
  {
    number: "01",
    title: "Select Your Designer Jora & Dates",
    desc: "Browse bridal lehengas, pishwas, ghararas, and luxury pret from top Pakistani houses. Filter by function, size, or daily PKR rate with live stock checks.",
    highlights: ["Real-time variant availability", "Detailed chest/length fit notes", "Save favorites to your closet"],
  },
  {
    number: "02",
    title: "Doorstep Delivery Across Pakistan",
    desc: "Your outfit arrives steamed, inspected, and sealed in a protective garment bag—1 to 2 days in Lahore, Karachi & Islamabad, and 2–3 days nationwide.",
    highlights: ["Cash on Delivery, Card & Wallet accepted", "Protective hanger & garment bag", "Same-day urgent dispatch in metro hubs"],
  },
  {
    number: "03",
    title: "Shine at Every Function Worry-Free",
    desc: "Wear your outfit for a 1–14 day shadi window or rotate monthly on a pass. Minor spills, loose gota/tassels, and normal wear are covered.",
    highlights: ["Minor wear & tear protection", "Zero dry-cleaning hassle", "Alteration-free temporary tacking tips"],
  },
  {
    number: "04",
    title: "Schedule Rider Pickup & Repeat",
    desc: "When the festivities end, pack the outfit back in the return pouch and book our courier pickup. Once scanned, your next booking unlocks instantly.",
    highlights: ["Prepaid return pickup included", "Professional eco-safe dry cleaning", "Instant next-rental unlock"],
  },
]

const FAQS = [
  {
    q: "Do I need to wash or dry clean the outfit before returning it?",
    a: "Never! Delicate handwork, tissue, organza, and velvet require specialist care—we include professional dry cleaning and sanitization in every single rental at zero extra charge.",
  },
  {
    q: "Can I pay via Cash on Delivery (COD)?",
    a: "Yes! We accept Cash on Delivery across Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, and Multan, alongside bank transfer, JazzCash/Easypaisa, and debit/credit cards.",
  },
  {
    q: "What if an outfit doesn't fit right or a stone/hook comes loose?",
    a: "Minor wear, small food/mehndi smudges, and loose hooks or tassels are covered under our Rental Care guarantee. If the size isn't right, contact support within 24 hours of delivery for an urgent exchange.",
  },
  {
    q: "Can I rent for just one Mehndi or Walima without a monthly plan?",
    a: "Absolutely! Every piece in our Browse Closet can be booked on a flexible 1-day, 3-day (weekend), 7-day, or 14-day pay-per-rental basis with no subscription needed.",
  },
]

export default function HowItWorksPage({
  onBrowseCloset,
  onViewPlans,
}: HowItWorksPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="space-y-16 pb-10">
      {/* Header */}
      <section className="rounded-3xl bg-gradient-to-br from-blush via-card to-champagne border border-border px-6 py-12 md:px-14 md:py-16 text-center space-y-5">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-card border border-rose-editorial/20 text-[11px] uppercase tracking-[0.2em] font-semibold text-rose-editorial">
          <Sparkles className="w-3.5 h-3.5" /> Seamless Circular Couture
        </span>

        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold text-foreground tracking-tight max-w-3xl mx-auto">
          Shadi &amp; Festive Glam Without Buying Rs. 150k Outfits
        </h1>

        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Whether you need one show-stopping bridal jora for a sibling&apos;s Walima
          or fresh festive outfits for every Eid and dawat, renting with RentMyFit
          takes minutes.
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button
            type="button"
            onClick={onBrowseCloset}
            className="h-11 px-7 rounded-full text-sm font-semibold"
          >
            Browse the Closet <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onViewPlans}
            className="h-11 px-7 rounded-full text-sm font-semibold bg-card"
          >
            Explore PKR Passes
          </Button>
        </div>
      </section>

      {/* 4 Detailed Steps */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {STEPS.map((step) => (
          <div
            key={step.number}
            className="p-8 rounded-3xl bg-card border border-border shadow-xs space-y-5"
          >
            <div className="flex items-center justify-between">
              <span className="font-serif text-4xl italic text-rose-editorial">
                {step.number}
              </span>
              <span className="px-3 py-1 rounded-full bg-secondary text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Step {step.number}
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
                {step.title}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {step.desc}
              </p>
            </div>

            <ul className="space-y-2 pt-2 border-t border-border/70">
              {step.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <CheckCircle2 className="w-4 h-4 text-sage shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* Guarantee Perks */}
      <section className="rounded-3xl bg-secondary/70 border border-border p-8 sm:p-10 grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          {
            icon: Truck,
            title: "Nationwide Courier & Pickup",
            desc: "Fast doorstep delivery and scheduled rider pickup across Lahore, Karachi, Islamabad & nationwide.",
          },
          {
            icon: ShieldCheck,
            title: "Expert Dry Cleaning Included",
            desc: "Specialist cleaning for delicate zardozi, velvet, raw silk, and organza after every wear.",
          },
          {
            icon: RefreshCw,
            title: "COD & Flexible Rental Dates",
            desc: "Book 1 to 14 days per event with Cash on Delivery, or swap outfits monthly on a pass.",
          },
        ].map((perk) => {
          const Icon = perk.icon
          return (
            <div key={perk.title} className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-card border border-border text-rose-editorial flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-sm text-foreground">{perk.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {perk.desc}
                </p>
              </div>
            </div>
          )
        })}
      </section>

      {/* FAQs */}
      <section className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-rose-editorial">
            Common Questions
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            Everything You Need to Know
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx
            return (
              <div
                key={faq.q}
                className="rounded-2xl bg-card border border-border overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left gap-4"
                >
                  <span className="text-sm font-semibold text-foreground">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed border-t border-border/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
