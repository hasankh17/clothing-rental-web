import { useEffect, useState } from "react"
import {
  Tag,
  Plus,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Power,
  Calendar,
} from "lucide-react"
import { promoService } from "@/services/promoService"
import { formatPkr } from "@/lib/format"
import type { PromoCodeDto, PromoDiscountType } from "@/types/promo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function PromoCodeManager() {
  const [promos, setPromos] = useState<PromoCodeDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  // Create form state
  const [showForm, setShowForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [code, setCode] = useState("")
  const [description, setDescription] = useState("")
  const [discountType, setDiscountType] =
    useState<PromoDiscountType>("Percentage")
  const [discountValue, setDiscountValue] = useState<number>(15)
  const [maxDiscountPkr, setMaxDiscountPkr] = useState<string>("")
  const [minOrderPkr, setMinOrderPkr] = useState<string>("")
  const [maxTotalRedemptions, setMaxTotalRedemptions] = useState<string>("")
  const [expiresAt, setExpiresAt] = useState<string>("")
  const [isFirstOrderOnly, setIsFirstOrderOnly] = useState(false)
  const [oneTimePerUser, setOneTimePerUser] = useState(true)
  const [isActive, setIsActive] = useState(true)

  const loadPromos = async () => {
    try {
      setIsLoading(true)
      setErrorMessage(null)
      const list = await promoService.getAll()
      setPromos(list)
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to load promo codes."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    promoService
      .getAll()
      .then((list) => {
        if (active) setPromos(list)
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorMessage(
            err instanceof Error ? err.message : "Failed to load promo codes."
          )
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      setIsSubmitting(true)
      const created = await promoService.create({
        code: code.trim().toUpperCase(),
        description: description.trim() || undefined,
        discountType,
        discountValue: Number(discountValue),
        maxDiscountPkr: maxDiscountPkr ? Number(maxDiscountPkr) : undefined,
        minOrderPkr: minOrderPkr ? Number(minOrderPkr) : undefined,
        maxTotalRedemptions: maxTotalRedemptions
          ? Number(maxTotalRedemptions)
          : undefined,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
        isFirstOrderOnly,
        oneTimePerUser,
        isActive,
      })

      setPromos((prev) => [created, ...prev])
      setSuccessMessage(`Promo code "${created.code}" created!`)
      setCode("")
      setDescription("")
      setMaxDiscountPkr("")
      setMinOrderPkr("")
      setMaxTotalRedemptions("")
      setExpiresAt("")
      setShowForm(false)
      setTimeout(() => setSuccessMessage(null), 4000)
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to create promo code."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggle = async (promo: PromoCodeDto) => {
    try {
      setTogglingId(promo.id)
      setErrorMessage(null)
      const updated = await promoService.toggleStatus(promo.id, !promo.isActive)
      setPromos((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      setSuccessMessage(
        `Promo code "${updated.code}" is now ${updated.isActive ? "enabled" : "disabled"}.`
      )
      setTimeout(() => setSuccessMessage(null), 3500)
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not update promo status."
      )
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.18em] font-semibold bg-blush text-rose-editorial border border-rose-editorial/20 mb-2">
            <Tag className="w-3.5 h-3.5" /> Promotions &amp; Discounts
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            Promo Code Manager
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Create seasonal discount codes in PKR or percentage and enable or disable them anytime.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <Button
            type="button"
            variant="outline"
            onClick={loadPromos}
            className="rounded-full text-xs"
          >
            Refresh
          </Button>
          <Button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="rounded-full gap-1.5 text-xs px-5"
          >
            <Plus className="w-4 h-4" />
            {showForm ? "Close Form" : "New Promo Code"}
          </Button>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 rounded-2xl bg-sage/10 border border-sage/25 text-sage flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-2.5 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Create Promo Form */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="p-6 sm:p-8 rounded-3xl bg-card border border-border shadow-sm space-y-5 animate-in fade-in duration-200"
        >
          <h3 className="font-serif text-2xl font-semibold text-foreground">
            Create New Promo Code
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Promo Code *
              </label>
              <Input
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. EID20, SHADI1000"
                className="h-11 rounded-xl uppercase font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Discount Type *
              </label>
              <select
                value={discountType}
                onChange={(e) =>
                  setDiscountType(e.target.value as PromoDiscountType)
                }
                className="w-full h-11 px-3 rounded-xl border border-border bg-background text-xs text-foreground"
              >
                <option value="Percentage">Percentage (%)</option>
                <option value="FixedPkr">Fixed Amount (PKR)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {discountType === "Percentage"
                  ? "Discount (%) *"
                  : "Discount (PKR) *"}
              </label>
              <Input
                type="number"
                required
                min={1}
                max={discountType === "Percentage" ? 100 : undefined}
                value={discountValue}
                onChange={(e) => setDiscountValue(Number(e.target.value))}
                className="h-11 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Max Discount Cap (PKR)
              </label>
              <Input
                type="number"
                min={1}
                value={maxDiscountPkr}
                onChange={(e) => setMaxDiscountPkr(e.target.value)}
                placeholder="Optional (e.g. 5000)"
                className="h-11 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Minimum Order (PKR)
              </label>
              <Input
                type="number"
                min={0}
                value={minOrderPkr}
                onChange={(e) => setMinOrderPkr(e.target.value)}
                placeholder="Optional (e.g. 4000)"
                className="h-11 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Expiry Date (Optional)
              </label>
              <Input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="h-11 rounded-xl"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Description
              </label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Eid Festive 15% Off"
                className="h-11 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Max Total Uses (Optional)
              </label>
              <Input
                type="number"
                min={1}
                value={maxTotalRedemptions}
                onChange={(e) => setMaxTotalRedemptions(e.target.value)}
                placeholder="Unlimited if blank"
                className="h-11 rounded-xl"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2 text-xs font-medium text-foreground">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isFirstOrderOnly}
                onChange={(e) => setIsFirstOrderOnly(e.target.checked)}
                className="w-4 h-4 accent-rose-editorial"
              />
              <span>First Order Only</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={oneTimePerUser}
                onChange={(e) => setOneTimePerUser(e.target.checked)}
                className="w-4 h-4 accent-rose-editorial"
              />
              <span>One Time Per Customer</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-rose-editorial"
              />
              <span>Enabled Immediately</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
              className="rounded-full text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full text-xs px-6"
            >
              {isSubmitting ? "Creating..." : "Save Promo Code"}
            </Button>
          </div>
        </form>
      )}

      {/* Promo List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 rounded-3xl bg-secondary animate-pulse" />
          ))}
        </div>
      ) : promos.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-3xl border border-dashed border-border space-y-3">
          <Tag className="w-10 h-10 text-muted-foreground mx-auto" />
          <h3 className="font-serif text-2xl font-semibold text-foreground">
            No promo codes yet
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Create your first discount code above to offer promotions to shoppers.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {promos.map((promo) => (
            <div
              key={promo.id}
              className={`p-6 rounded-3xl bg-card border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-opacity ${
                promo.isActive ? "border-border" : "border-border/60 opacity-75"
              }`}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3 py-1 rounded-xl bg-secondary font-mono text-sm font-bold text-foreground tracking-wide">
                    {promo.code}
                  </span>

                  <span className="px-2.5 py-0.5 rounded-full bg-blush text-rose-editorial text-xs font-semibold">
                    {promo.discountType === "Percentage"
                      ? `${promo.discountValue}% OFF`
                      : `${formatPkr(promo.discountValue)} OFF`}
                  </span>

                  {promo.isActive ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sage/15 text-sage">
                      <CheckCircle2 className="w-3 h-3" /> Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-secondary text-muted-foreground">
                      <XCircle className="w-3 h-3" /> Disabled
                    </span>
                  )}
                </div>

                {promo.description && (
                  <p className="text-xs text-foreground">{promo.description}</p>
                )}

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                  <span>
                    Used: <strong className="text-foreground">{promo.timesUsed}</strong>
                    {promo.maxTotalRedemptions
                      ? ` / ${promo.maxTotalRedemptions}`
                      : ""}
                  </span>
                  {promo.isFirstOrderOnly && <span>· First Order Only</span>}
                  {promo.oneTimePerUser && <span>· 1× Per User</span>}
                  {promo.minOrderPkr != null && (
                    <span>· Min {formatPkr(promo.minOrderPkr)}</span>
                  )}
                  {promo.maxDiscountPkr != null && (
                    <span>· Cap {formatPkr(promo.maxDiscountPkr)}</span>
                  )}
                  {promo.expiresAt && (
                    <span className="inline-flex items-center gap-1">
                      · <Calendar className="w-3 h-3" /> Expires{" "}
                      {new Date(promo.expiresAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              <div className="shrink-0">
                <Button
                  type="button"
                  disabled={togglingId === promo.id}
                  onClick={() => handleToggle(promo)}
                  variant={promo.isActive ? "outline" : "default"}
                  className="rounded-full text-xs gap-1.5 px-5"
                >
                  <Power className="w-3.5 h-3.5" />
                  {togglingId === promo.id
                    ? "Updating..."
                    : promo.isActive
                      ? "Disable Code"
                      : "Enable Code"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
