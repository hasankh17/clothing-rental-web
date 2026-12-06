import { useState } from "react"
import { Check, Sparkles, Crown, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatPkr } from "@/lib/format"

interface PlansPageProps {
  onBrowseCloset: () => void
  onOpenSignIn: () => void
}

const PLANS = [
  {
    name: "Single Function Edit",
    badge: "Pay Per Rental",
    price: "Rs. 2,500+",
    cadence: "per rental",
    description:
      "Ideal for one-off Mehndis, Nikkahs, Eid dinners, or Valima evenings. Pick your exact dates with zero commitment.",
    features: [
      "1, 3, 7, or 14-day flexible windows",
      "Complimentary specialist dry cleaning",
      "Minor wear & tear protection",
      "Cash on Delivery & Card accepted",
    ],
    cta: "Browse Single Rentals",
    highlighted: false,
    action: "browse" as const,
  },
  {
    name: "Dawat & Festive Pass",
    badge: "Most Popular",
    price: "Rs. 14,900",
    cadence: "per month",
    description:
      "Our signature monthly pass—rotate 4 luxury pret & semi-formal designer outfits each month with free courier swaps.",
    features: [
      "4 designer outfits/month (Rs. 120,000+ retail value)",
      "Express delivery in Lahore, Karachi & Islamabad",
      "Free rider pickup & dry cleaning",
      "Up to 60% off member buyouts",
      "Pause anytime between wedding seasons",
    ],
    cta: "Start Dawat Pass",
    highlighted: true,
    action: "signup" as const,
  },
  {
    name: "Wedding Season Pro",
    badge: "Heavy Couture",
    price: "Rs. 24,900",
    cadence: "per month",
    description:
      "Built for peak shadi season, close family weddings, and creators who want heavy bridal/formal variety.",
    features: [
      "6 heavy formals + 2 shawl/clutch add-ons",
      "Early access to new bridal & couture drops",
      "Priority same-day dispatch in major cities",
      "Up to 70% off member buyouts",
      "Dedicated styling assistance via WhatsApp",
    ],
    cta: "Start Wedding Pro",
    highlighted: false,
    action: "signup" as const,
  },
]

export default function PlansPage({
  onBrowseCloset,
  onOpenSignIn,
}: PlansPageProps) {
  const [monthlyOutfits, setMonthlyOutfits] = useState(4)
  const avgRetailPerOutfit = 35000
  const retailSpend = monthlyOutfits * avgRetailPerOutfit
  const passSpend = monthlyOutfits <= 4 ? 14900 : 24900
  const monthlySavings = Math.max(0, retailSpend - passSpend)

  return (
    <div className="space-y-16 pb-10">
      {/* Header */}
      <section className="text-center space-y-4 max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blush border border-rose-editorial/20 text-[11px] uppercase tracking-[0.2em] font-semibold text-rose-editorial">
          <Crown className="w-3.5 h-3.5" /> Flexible PKR Plans
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold text-foreground tracking-tight">
          Plans Built Around Pakistan&apos;s Event Calendar
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          Book single-function outfits on demand or unlock a rotating luxury
          wardrobe every month—always with dry cleaning and doorstep pickup included.
        </p>
      </section>

      {/* Plans Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-3xl p-8 flex flex-col justify-between border transition-all ${
              plan.highlighted
                ? "bg-primary text-primary-foreground border-primary shadow-2xl lg:-translate-y-2"
                : "bg-card text-foreground border-border shadow-xs"
            }`}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[10px] uppercase tracking-[0.2em] font-semibold px-3 py-1 rounded-full ${
                    plan.highlighted
                      ? "bg-[#E89A90]/20 text-[#E89A90]"
                      : "bg-blush text-rose-editorial"
                  }`}
                >
                  {plan.badge}
                </span>
              </div>

              <div>
                <h2 className="font-serif text-3xl font-semibold">{plan.name}</h2>
                <div className="flex items-baseline gap-1.5 mt-3">
                  <span className="font-serif text-4xl sm:text-5xl font-semibold">{plan.price}</span>
                  <span
                    className={`text-xs ${
                      plan.highlighted
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    }`}
                  >
                    {plan.cadence}
                  </span>
                </div>
                <p
                  className={`text-xs mt-3 leading-relaxed ${
                    plan.highlighted
                      ? "text-primary-foreground/80"
                      : "text-muted-foreground"
                  }`}
                >
                  {plan.description}
                </p>
              </div>

              <ul className="space-y-3 pt-4 border-t border-current/10">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-xs">
                    <Check
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        plan.highlighted ? "text-[#E89A90]" : "text-sage"
                      }`}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Button
              type="button"
              onClick={plan.action === "browse" ? onBrowseCloset : onOpenSignIn}
              className={`mt-8 w-full h-12 rounded-full text-xs font-semibold ${
                plan.highlighted
                  ? "bg-background text-foreground hover:bg-background/90"
                  : ""
              }`}
              variant={plan.highlighted ? "default" : "outline"}
            >
              {plan.cta} <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </div>
        ))}
      </section>

      {/* Interactive Savings Calculator */}
      <section className="rounded-3xl bg-blush border border-rose-editorial/20 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] font-semibold text-rose-editorial">
            <Sparkles className="w-3.5 h-3.5" /> Wardrobe Savings Calculator
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            See How Much You Save vs. Buying Retail in PKR
          </h2>
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Weddings, dawats &amp; events attended per month:</span>
              <span className="px-3 py-1 rounded-full bg-card border border-border text-rose-editorial">
                {monthlyOutfits} {monthlyOutfits === 1 ? "outfit" : "outfits"}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={8}
              value={monthlyOutfits}
              onChange={(e) => setMonthlyOutfits(Number(e.target.value))}
              className="w-full accent-rose-editorial cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>1 outfit</span>
              <span>4 outfits</span>
              <span>8 outfits</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-card rounded-2xl border border-border p-6 space-y-4 shadow-sm">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Est. Retail Value ({monthlyOutfits} × {formatPkr(avgRetailPerOutfit)})</span>
            <span className="line-through font-medium">{formatPkr(retailSpend)}/mo</span>
          </div>
          <div className="flex justify-between text-xs text-foreground font-semibold">
            <span>Recommended RentMyFit Pass</span>
            <span>{formatPkr(passSpend)}/mo</span>
          </div>
          <div className="pt-3 border-t border-border flex items-baseline justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-editorial">
              Monthly Savings
            </span>
            <span className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
              {formatPkr(monthlySavings)}
            </span>
          </div>
        </div>
      </section>
    </div>
  )
}
