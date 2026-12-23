import { useEffect, useState } from "react"
import {
  PackageCheck,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  User,
  Phone,
  MapPin,
  Calendar,
} from "lucide-react"
import { rentalService } from "@/services/rentalService"
import { formatPkr } from "@/lib/format"
import { getFullImageUrl } from "@/utils/apiClient"
import type { RentalOrderDto } from "@/types/rental"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop"

export default function VendorRentalsPage() {
  const [orders, setOrders] = useState<RentalOrderDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [filter, setFilter] = useState<"open" | "closed" | "all">("open")
  const [notesById, setNotesById] = useState<Record<string, string>>({})
  const [damagedById, setDamagedById] = useState<Record<string, boolean>>({})
  const [busyId, setBusyId] = useState<string | null>(null)

  const loadOrders = async () => {
    try {
      setIsLoading(true)
      setErrorMessage(null)
      const data = await rentalService.getStoreRentals()
      setOrders(data)
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to load rental orders."
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    rentalService
      .getStoreRentals()
      .then((data) => {
        if (active) setOrders(data)
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorMessage(
            err instanceof Error ? err.message : "Failed to load rental orders."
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

  const handleConfirmReturn = async (id: string) => {
    try {
      setBusyId(id)
      setErrorMessage(null)
      const updated = await rentalService.confirmReturn(id, {
        returnNotes: notesById[id]?.trim() || undefined,
        isDamaged: Boolean(damagedById[id]),
      })
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)))
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to confirm return."
      )
    } finally {
      setBusyId(null)
    }
  }

  const filteredOrders = orders.filter((o) => {
    const isOpen = o.status === "Active" || o.status === "ReturnRequested"
    if (filter === "open") return isOpen
    if (filter === "closed") return !isOpen
    return true
  })

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.18em] font-semibold bg-blush text-rose-editorial border border-rose-editorial/20 mb-2">
            <PackageCheck className="w-3.5 h-3.5" /> Return &amp; Inventory Tracking
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            Rental Orders &amp; Returns
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Confirm when rented outfits arrive back at your store to restore stock and unlock the customer&apos;s next rental.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "open", label: "Active / Out" },
              { id: "closed", label: "Returned" },
              { id: "all", label: "All Orders" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                filter === tab.id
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
            onClick={loadOrders}
            className="rounded-full text-xs"
          >
            Refresh
          </Button>
        </div>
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
            <div key={i} className="h-36 rounded-3xl bg-secondary animate-pulse" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-3xl border border-dashed border-border space-y-3">
          <PackageCheck className="w-10 h-10 text-muted-foreground mx-auto" />
          <h3 className="font-serif text-2xl font-semibold text-foreground">
            No {filter === "open" ? "active" : ""} rental orders found
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            When customers check out outfits from your store, they will appear here for dispatch and return confirmation.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isOpen =
              order.status === "Active" || order.status === "ReturnRequested"

            return (
              <div
                key={order.id}
                className="p-6 rounded-3xl bg-card border border-border shadow-xs space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="flex items-start gap-4">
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
                      className="w-20 h-26 object-cover rounded-2xl bg-secondary shrink-0"
                    />

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-rose-editorial">
                          {order.brand}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            order.status === "ReturnRequested"
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                              : order.status === "Active"
                                ? "bg-blush text-rose-editorial"
                                : order.status === "Returned"
                                  ? "bg-sage/15 text-sage"
                                  : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          {order.status === "ReturnRequested" && (
                            <>
                              <Truck className="w-3 h-3" /> Return Requested
                            </>
                          )}
                          {order.status === "Active" && (
                            <>
                              <Clock className="w-3 h-3" /> Out With Customer
                            </>
                          )}
                          {order.status === "Returned" && (
                            <>
                              <CheckCircle2 className="w-3 h-3" /> Returned
                            </>
                          )}
                          {order.status === "Cancelled" && "Cancelled"}
                        </span>
                      </div>

                      <h3 className="font-serif text-2xl font-semibold text-foreground">
                        {order.productName} · Size {order.size} ({order.color})
                      </h3>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <User className="w-3.5 h-3.5" /> {order.customerName} (
                          {order.customerEmail})
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" /> {order.contactPhone}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {order.deliveryCity} —{" "}
                          {order.deliveryAddress}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> Return due{" "}
                          {new Date(order.rentalEndDate).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="text-xs font-semibold text-foreground pt-1">
                        Total: {formatPkr(order.totalAmount)} · {order.paymentMethod}
                      </div>
                    </div>
                  </div>
                </div>

                {isOpen ? (
                  <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center gap-3">
                    <Input
                      value={notesById[order.id] || ""}
                      onChange={(e) =>
                        setNotesById((prev) => ({
                          ...prev,
                          [order.id]: e.target.value,
                        }))
                      }
                      placeholder="Inspection note (e.g. Received clean & complete)"
                      className="h-10 text-xs rounded-xl flex-1"
                    />

                    <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={Boolean(damagedById[order.id])}
                        onChange={(e) =>
                          setDamagedById((prev) => ({
                            ...prev,
                            [order.id]: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 accent-destructive"
                      />
                      <span>Mark Damaged</span>
                    </label>

                    <Button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => handleConfirmReturn(order.id)}
                      className="rounded-full text-xs px-5 h-10 shrink-0"
                    >
                      {busyId === order.id
                        ? "Confirming..."
                        : "Confirm Item Returned"}
                    </Button>
                  </div>
                ) : (
                  order.returnNotes && (
                    <div className="pt-3 border-t border-border text-xs text-muted-foreground">
                      Return note: {order.returnNotes}{" "}
                      {order.returnedAt &&
                        `(${new Date(order.returnedAt).toLocaleString()})`}
                    </div>
                  )
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
