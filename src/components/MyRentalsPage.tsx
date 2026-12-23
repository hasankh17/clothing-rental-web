import { useEffect, useState } from "react"
import {
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  AlertCircle,
  Calendar,
  MapPin,
  ArrowRight,
  Lock,
} from "lucide-react"
import { rentalService } from "@/services/rentalService"
import { formatPkr } from "@/lib/format"
import { getFullImageUrl } from "@/utils/apiClient"
import type { RentalOrderDto } from "@/types/rental"
import { Button } from "@/components/ui/button"

interface MyRentalsPageProps {
  onBrowseCloset: () => void
}

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop"

export default function MyRentalsPage({ onBrowseCloset }: MyRentalsPageProps) {
  const [orders, setOrders] = useState<RentalOrderDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const loadOrders = async () => {
    try {
      setIsLoading(true)
      setErrorMessage(null)
      const data = await rentalService.getMyRentals()
      setOrders(data)
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not load your rentals."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    rentalService
      .getMyRentals()
      .then((data) => {
        if (active) setOrders(data)
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorMessage(
            err instanceof Error ? err.message : "Could not load your rentals."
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

  const handleRequestReturn = async (id: string) => {
    try {
      setBusyId(id)
      const updated = await rentalService.requestReturn(
        id,
        "Customer requested rider return pickup"
      )
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)))
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not request return."
      )
    } finally {
      setBusyId(null)
    }
  }

  const handleCancel = async (id: string) => {
    try {
      setBusyId(id)
      const updated = await rentalService.cancelRental(id)
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)))
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not cancel booking."
      )
    } finally {
      setBusyId(null)
    }
  }

  const activeOrder = orders.find(
    (o) => o.status === "Active" || o.status === "ReturnRequested"
  )
  const pastOrders = orders.filter(
    (o) => o.status === "Returned" || o.status === "Cancelled"
  )

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-10">
      <div className="pb-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush text-rose-editorial border border-rose-editorial/20 text-[11px] uppercase tracking-[0.18em] font-semibold mb-2">
            <Package className="w-3.5 h-3.5" /> Rental Tracker
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-foreground">
            My Rentals
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            You can rent 1 outfit at a time. Once your active outfit is returned and confirmed, you can immediately book the next one.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={loadOrders}
          className="rounded-full text-xs self-start sm:self-center"
        >
          Refresh Status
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
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-36 rounded-3xl bg-secondary animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-3xl border border-dashed border-border space-y-4 px-6">
          <Package className="w-10 h-10 text-muted-foreground mx-auto" />
          <h2 className="font-serif text-2xl font-semibold text-foreground">
            No rental bookings yet
          </h2>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Browse the closet to reserve your first Mehndi, Walima, or festive outfit.
          </p>
          <Button type="button" onClick={onBrowseCloset} className="rounded-full text-xs px-6">
            Browse Closet <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
      ) : (
        <>
          {/* Active Rental Section */}
          <section className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-muted-foreground">
              Current Active Rental
            </h2>

            {activeOrder ? (
              <div className="p-6 rounded-3xl bg-card border-2 border-rose-editorial/30 shadow-md space-y-5">
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center gap-2.5 text-xs text-amber-800 dark:text-amber-300">
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>
                    {activeOrder.status === "ReturnRequested"
                      ? "Pickup requested! Waiting for the boutique/admin to confirm receipt so you can rent your next outfit."
                      : "New rentals are paused until this outfit is returned and confirmed by the store."}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-5">
                  <img
                    src={
                      activeOrder.imageUrl
                        ? getFullImageUrl(activeOrder.imageUrl)
                        : FALLBACK_IMAGE
                    }
                    alt={activeOrder.productName}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = FALLBACK_IMAGE
                    }}
                    className="w-24 h-32 object-cover rounded-2xl bg-secondary shrink-0"
                  />

                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-rose-editorial">
                        {activeOrder.brand}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold ${
                          activeOrder.status === "ReturnRequested"
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                            : "bg-blush text-rose-editorial"
                        }`}
                      >
                        {activeOrder.status === "ReturnRequested" ? (
                          <>
                            <Truck className="w-3.5 h-3.5" /> Return Requested
                          </>
                        ) : (
                          <>
                            <Clock className="w-3.5 h-3.5" /> Rented Out
                          </>
                        )}
                      </span>
                    </div>

                    <h3 className="font-serif text-2xl font-semibold text-foreground">
                      {activeOrder.productName}
                    </h3>

                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                      <span>
                        Size {activeOrder.size} · {activeOrder.color}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(activeOrder.rentalStartDate).toLocaleDateString()} →{" "}
                        {new Date(activeOrder.rentalEndDate).toLocaleDateString()} ({activeOrder.rentalDays}d)
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {activeOrder.deliveryCity}
                      </span>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-border/70">
                      <div className="text-sm font-bold text-foreground">
                        {formatPkr(activeOrder.totalAmount)}{" "}
                        <span className="text-xs font-normal text-muted-foreground">
                          ({activeOrder.paymentMethod})
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {activeOrder.status === "Active" && (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              disabled={busyId === activeOrder.id}
                              onClick={() => handleRequestReturn(activeOrder.id)}
                              className="rounded-full text-xs gap-1.5"
                            >
                              <Truck className="w-3.5 h-3.5" />
                              {busyId === activeOrder.id
                                ? "Updating..."
                                : "Request Return Pickup"}
                            </Button>

                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={busyId === activeOrder.id}
                              onClick={() => handleCancel(activeOrder.id)}
                              className="rounded-full text-xs"
                            >
                              Cancel Booking
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-3xl bg-sage/10 border border-sage/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-sage">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-foreground">
                      You have no unreturned items
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Your account is unlocked and ready to rent your next outfit.
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={onBrowseCloset}
                  className="rounded-full text-xs px-5 shrink-0"
                >
                  Rent Next Outfit
                </Button>
              </div>
            )}
          </section>

          {/* Past Rentals */}
          {pastOrders.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-muted-foreground">
                Completed &amp; Returned History
              </h2>

              <div className="space-y-3">
                {pastOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-5 rounded-2xl bg-card border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={
                          order.imageUrl
                            ? getFullImageUrl(order.imageUrl)
                            : FALLBACK_IMAGE
                        }
                        alt={order.productName}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = FALLBACK_IMAGE
                        }}
                        className="w-14 h-20 object-cover rounded-xl bg-secondary shrink-0"
                      />
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-rose-editorial">
                          {order.brand}
                        </span>
                        <h3 className="font-semibold text-sm text-foreground">
                          {order.productName} ({order.size})
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {new Date(order.rentalStartDate).toLocaleDateString()} ·{" "}
                          {order.rentalDays} days · {formatPkr(order.totalAmount)}
                        </p>
                        {order.returnNotes && (
                          <p className="text-[11px] text-muted-foreground italic">
                            Note: {order.returnNotes}
                          </p>
                        )}
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold self-start sm:self-center ${
                        order.status === "Returned"
                          ? "bg-sage/15 text-sage"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {order.status === "Returned" ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Returned
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Cancelled
                        </>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
