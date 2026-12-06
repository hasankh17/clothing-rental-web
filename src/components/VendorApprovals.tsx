import { useEffect, useState } from "react"
import {
  ShieldCheck,
  Store,
  CheckCircle2,
  Clock,
  AlertCircle,
  MapPin,
  Phone,
  Mail,
} from "lucide-react"
import { authService } from "@/services/authService"
import type { VendorStoreSummary } from "@/types/auth"
import { Button } from "@/components/ui/button"

export default function VendorApprovals() {
  const [vendors, setVendors] = useState<VendorStoreSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const loadVendors = async () => {
    try {
      setIsLoading(true)
      setErrorMessage(null)
      const list = await authService.getVendorStores()
      setVendors(list)
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to load vendor stores."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    authService
      .getVendorStores()
      .then((list) => {
        if (active) setVendors(list)
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorMessage(
            err instanceof Error ? err.message : "Failed to load vendor stores."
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

  const handleToggleApproval = async (store: VendorStoreSummary) => {
    try {
      setUpdatingId(store.id)
      const updated = await authService.setVendorApproval(
        store.id,
        !store.isApproved
      )
      setVendors((prev) =>
        prev.map((v) => (v.id === updated.id ? updated : v))
      )
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not update store approval."
      )
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.18em] font-semibold bg-blush text-rose-editorial border border-rose-editorial/20 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Admin Governance
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            Brand &amp; Store Approvals
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Verify clothing brands before they can publish outfits or adjust stock.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={loadVendors}
          className="rounded-full text-xs self-start sm:self-auto"
        >
          Refresh List
        </Button>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-2 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-28 rounded-3xl bg-secondary animate-pulse" />
          ))}
        </div>
      ) : vendors.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-3xl border border-dashed border-border space-y-3">
          <Store className="w-10 h-10 text-muted-foreground mx-auto" />
          <h3 className="font-serif text-2xl font-semibold text-foreground">
            No brand stores registered yet
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            When boutiques apply via the Brand Partner Portal, they will appear here for approval.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {vendors.map((store) => (
            <div
              key={store.id}
              className="p-6 rounded-3xl bg-card border border-border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-serif text-2xl font-semibold text-foreground">
                    {store.storeName}
                  </h3>
                  {store.isApproved ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sage/15 text-sage">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-600">
                      <Clock className="w-3.5 h-3.5" /> Pending Review
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {store.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" /> {store.ownerName} ({store.ownerEmail})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> {store.phoneNumber}
                  </span>
                </div>

                {store.description && (
                  <p className="text-xs text-muted-foreground max-w-2xl">
                    {store.description}
                  </p>
                )}
              </div>

              <div className="shrink-0">
                <Button
                  type="button"
                  disabled={updatingId === store.id}
                  onClick={() => handleToggleApproval(store)}
                  variant={store.isApproved ? "outline" : "default"}
                  className="rounded-full text-xs px-5"
                >
                  {updatingId === store.id
                    ? "Updating..."
                    : store.isApproved
                      ? "Revoke Access"
                      : "Approve Store"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
