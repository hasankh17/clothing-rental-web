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
  Settings,
  Camera,
  Edit3,
  ShieldCheck,
  Flag,
} from "lucide-react"
import { rentalService } from "@/services/rentalService"
import { useAuth } from "@/context/authUtils"
import { formatPkr } from "@/lib/format"
import { getFullImageUrl } from "@/utils/apiClient"
import type {
  DamagePolicyDto,
  DamageSeverity,
  DamageStatus,
  RentalOrderDto,
} from "@/types/rental"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop"

interface ReturnDraft {
  severity: DamageSeverity
  amount: string
  imposePenalty: boolean
  notes: string
  file: File | null
}

interface EditDamageDraft {
  severity: DamageSeverity
  amount: string
  status: DamageStatus
  notes: string
}

export default function VendorRentalsPage() {
  const { isAdmin } = useAuth()

  const [orders, setOrders] = useState<RentalOrderDto[]>([])
  const [policy, setPolicy] = useState<DamagePolicyDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [filter, setFilter] = useState<"open" | "claims" | "closed" | "all">("open")
  const [busyId, setBusyId] = useState<string | null>(null)

  // Admin policy editor state
  const [showPolicyPanel, setShowPolicyPanel] = useState(false)
  const [savingPolicy, setSavingPolicy] = useState(false)

  // Drafts per open order
  const [returnDrafts, setReturnDrafts] = useState<Record<string, ReturnDraft>>({})

  // Post-return damage editor per closed order
  const [editingDamageId, setEditingDamageId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState<EditDamageDraft>({
    severity: "Repairable",
    amount: "0",
    status: "PendingPayment",
    notes: "",
  })

  const loadData = async () => {
    try {
      setIsLoading(true)
      setErrorMessage(null)
      const [ordersData, policyData] = await Promise.all([
        rentalService.getStoreRentals(),
        rentalService.getDamagePolicy().catch(() => null),
      ])
      setOrders(ordersData)
      if (policyData) setPolicy(policyData)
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
    Promise.all([
      rentalService.getStoreRentals(),
      rentalService.getDamagePolicy().catch(() => null),
    ])
      .then(([ordersData, policyData]) => {
        if (!active) return
        setOrders(ordersData)
        if (policyData) setPolicy(policyData)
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

  const getDraft = (order: RentalOrderDto): ReturnDraft =>
    returnDrafts[order.id] ?? {
      severity: "None",
      amount: "0",
      imposePenalty: true,
      notes: "",
      file: null,
    }

  const updateDraft = (orderId: string, patch: Partial<ReturnDraft>) => {
    setReturnDrafts((prev) => {
      const existing = prev[orderId] ?? {
        severity: "None",
        amount: "0",
        imposePenalty: true,
        notes: "",
        file: null,
      }
      return { ...prev, [orderId]: { ...existing, ...patch } }
    })
  }

  const computeSuggestedAmount = (
    order: RentalOrderDto,
    severity: DamageSeverity
  ): string => {
    if (severity === "None") return "0"
    if (severity === "MinorCovered") {
      if (policy?.coverMinorWearFree) return "0"
      return String(policy?.defaultMinorFeePkr ?? 0)
    }
    if (severity === "Repairable") {
      return String(policy?.defaultRepairableFeePkr ?? 2500)
    }
    const pct = policy?.defaultSevereFeePercent ?? 100
    return String(Math.round(((order.retailPrice || 0) * pct) / 100))
  }

  const handleConfirmReturn = async (order: RentalOrderDto) => {
    const draft = getDraft(order)
    try {
      setBusyId(order.id)
      setErrorMessage(null)

      let uploadedUrl: string | undefined
      if (draft.file) {
        uploadedUrl = await rentalService.uploadDamageEvidence(order.id, draft.file)
      }

      const updated = await rentalService.confirmReturn(order.id, {
        returnNotes: draft.notes.trim() || undefined,
        isDamaged: draft.severity !== "None",
        damageSeverity: draft.severity,
        damageAmount:
          draft.severity === "None" || !draft.imposePenalty
            ? 0
            : Number(draft.amount || 0),
        imposePenalty: draft.imposePenalty,
        damagePhotoUrl: uploadedUrl,
      })

      setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)))
      setSuccessMessage(`Return confirmed for "${order.productName}".`)
      setTimeout(() => setSuccessMessage(null), 4000)
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to confirm return."
      )
    } finally {
      setBusyId(null)
    }
  }

  const openDamageEditor = (order: RentalOrderDto) => {
    setEditingDamageId(order.id)
    setEditDraft({
      severity: order.damageSeverity || "Repairable",
      amount: String(order.damageAmount ?? 0),
      status:
        order.damageStatus === "None" ? "PendingPayment" : order.damageStatus,
      notes: order.returnNotes || "",
    })
  }

  const handleSaveDamageEdit = async (orderId: string) => {
    try {
      setBusyId(orderId)
      setErrorMessage(null)
      const updated = await rentalService.updateDamageAssessment(orderId, {
        damageSeverity: editDraft.severity,
        damageAmount: Number(editDraft.amount || 0),
        damageStatus: editDraft.status,
        returnNotes: editDraft.notes.trim() || undefined,
      })
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)))
      setEditingDamageId(null)
      setSuccessMessage("Damage amount & status updated.")
      setTimeout(() => setSuccessMessage(null), 3500)
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not update damage amount."
      )
    } finally {
      setBusyId(null)
    }
  }

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!policy) return

    try {
      setSavingPolicy(true)
      setErrorMessage(null)
      const updated = await rentalService.updateDamagePolicy({
        enableDamagePenalties: policy.enableDamagePenalties,
        coverMinorWearFree: policy.coverMinorWearFree,
        requireAdminApprovalForVendorClaims:
          policy.requireAdminApprovalForVendorClaims,
        requireDamagePhotoProof: policy.requireDamagePhotoProof,
        lockAccountOnUnpaidPenalty: policy.lockAccountOnUnpaidPenalty,
        faultReportWindowHours: Number(policy.faultReportWindowHours),
        defaultMinorFeePkr: Number(policy.defaultMinorFeePkr),
        defaultRepairableFeePkr: Number(policy.defaultRepairableFeePkr),
        defaultSevereFeePercent: Number(policy.defaultSevereFeePercent),
      })
      setPolicy(updated)
      setSuccessMessage("Damage & penalty rules saved.")
      setTimeout(() => setSuccessMessage(null), 3500)
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not save damage policy."
      )
    } finally {
      setSavingPolicy(false)
    }
  }

  const filteredOrders = orders.filter((o) => {
    const isOpen = o.status === "Active" || o.status === "ReturnRequested"
    if (filter === "open") return isOpen
    if (filter === "claims")
      return (
        o.damageStatus === "PendingReview" ||
        o.damageStatus === "PendingPayment"
      )
    if (filter === "closed") return !isOpen
    return true
  })

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-border flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.18em] font-semibold bg-blush text-rose-editorial border border-rose-editorial/20 mb-2">
            <PackageCheck className="w-3.5 h-3.5" /> Return &amp; Damage Control
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            Rental Orders &amp; Returns
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Confirm returned outfits, review customer fault reports, and configure or edit damage charges in PKR.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "open", label: "Active / Out" },
              { id: "claims", label: "Damage Claims" },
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

          {isAdmin && policy && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowPolicyPanel((v) => !v)}
              className="rounded-full text-xs gap-1.5"
            >
              <Settings className="w-3.5 h-3.5 text-rose-editorial" />
              Damage Rules
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadData}
            className="rounded-full text-xs"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Admin Damage & Penalty Policy Settings Panel */}
      {isAdmin && showPolicyPanel && policy && (
        <form
          onSubmit={handleSavePolicy}
          className="p-6 sm:p-8 rounded-3xl bg-card border border-border shadow-sm space-y-5 animate-in fade-in duration-200"
        >
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <h3 className="font-serif text-2xl font-semibold text-foreground">
                Damage &amp; Penalty Policy Rules
              </h3>
              <p className="text-xs text-muted-foreground">
                Configure when damage penalties are imposed, default PKR amounts, and customer protection windows.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <label className="p-3.5 rounded-2xl bg-background border border-border flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={policy.enableDamagePenalties}
                onChange={(e) =>
                  setPolicy({ ...policy, enableDamagePenalties: e.target.checked })
                }
                className="w-4 h-4 accent-rose-editorial"
              />
              <div>
                <div className="font-semibold text-foreground">
                  Impose Damage Penalties
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Turn OFF to waive all damage fees platform-wide
                </div>
              </div>
            </label>

            <label className="p-3.5 rounded-2xl bg-background border border-border flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={policy.coverMinorWearFree}
                onChange={(e) =>
                  setPolicy({ ...policy, coverMinorWearFree: e.target.checked })
                }
                className="w-4 h-4 accent-rose-editorial"
              />
              <div>
                <div className="font-semibold text-foreground">
                  Cover Minor Wear Free
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Minor stains/loose hooks stay Rs. 0
                </div>
              </div>
            </label>

            <label className="p-3.5 rounded-2xl bg-background border border-border flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={policy.requireAdminApprovalForVendorClaims}
                onChange={(e) =>
                  setPolicy({
                    ...policy,
                    requireAdminApprovalForVendorClaims: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-rose-editorial"
              />
              <div>
                <div className="font-semibold text-foreground">
                  Admin Review Required
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Vendor claims stay Pending Review until Admin approves
                </div>
              </div>
            </label>

            <label className="p-3.5 rounded-2xl bg-background border border-border flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={policy.requireDamagePhotoProof}
                onChange={(e) =>
                  setPolicy({
                    ...policy,
                    requireDamagePhotoProof: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-rose-editorial"
              />
              <div>
                <div className="font-semibold text-foreground">
                  Require Photo Proof
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Must upload photo before imposing a penalty
                </div>
              </div>
            </label>

            <label className="p-3.5 rounded-2xl bg-background border border-border flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={policy.lockAccountOnUnpaidPenalty}
                onChange={(e) =>
                  setPolicy({
                    ...policy,
                    lockAccountOnUnpaidPenalty: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-rose-editorial"
              />
              <div>
                <div className="font-semibold text-foreground">
                  Lock Unpaid Accounts
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Block next rental until Pending Payment is settled
                </div>
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Customer Fault Window (Hours)
              </label>
              <Input
                type="number"
                min={1}
                max={168}
                value={policy.faultReportWindowHours}
                onChange={(e) =>
                  setPolicy({
                    ...policy,
                    faultReportWindowHours: Number(e.target.value),
                  })
                }
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Default Minor Fee (PKR)
              </label>
              <Input
                type="number"
                min={0}
                value={policy.defaultMinorFeePkr}
                onChange={(e) =>
                  setPolicy({
                    ...policy,
                    defaultMinorFeePkr: Number(e.target.value),
                  })
                }
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Default Repairable Fee (PKR)
              </label>
              <Input
                type="number"
                min={0}
                value={policy.defaultRepairableFeePkr}
                onChange={(e) =>
                  setPolicy({
                    ...policy,
                    defaultRepairableFeePkr: Number(e.target.value),
                  })
                }
                className="h-10 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Severe / Lost (% of Retail)
              </label>
              <Input
                type="number"
                min={0}
                max={100}
                value={policy.defaultSevereFeePercent}
                onChange={(e) =>
                  setPolicy({
                    ...policy,
                    defaultSevereFeePercent: Number(e.target.value),
                  })
                }
                className="h-10 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowPolicyPanel(false)}
              className="rounded-full text-xs"
            >
              Close
            </Button>
            <Button
              type="submit"
              disabled={savingPolicy}
              className="rounded-full text-xs px-6"
            >
              {savingPolicy ? "Saving..." : "Save Policy Rules"}
            </Button>
          </div>
        </form>
      )}

      {successMessage && (
        <div className="p-4 rounded-2xl bg-sage/10 border border-sage/25 text-sage flex items-center gap-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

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
            No matching rental orders
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Orders placed by customers will appear here for dispatch, inspection, and damage management.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isOpen =
              order.status === "Active" || order.status === "ReturnRequested"
            const draft = getDraft(order)
            const canEditAfterReturn =
              isAdmin || order.damageStatus === "PendingReview" || order.damageStatus === "None"

            return (
              <div
                key={order.id}
                className="p-6 rounded-3xl bg-card border border-border shadow-xs space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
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

                        {order.damageStatus !== "None" && (
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              order.damageStatus === "PendingPayment"
                                ? "bg-destructive/15 text-destructive"
                                : order.damageStatus === "PendingReview"
                                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                  : "bg-sage/15 text-sage"
                            }`}
                          >
                            {order.damageSeverity} · {order.damageStatus}:{" "}
                            {formatPkr(order.damageAmount)}
                          </span>
                        )}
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
                        Rental: {formatPkr(order.totalAmount)} · Retail:{" "}
                        {formatPkr(order.retailPrice)} · {order.paymentMethod}
                      </div>

                      {/* Pre-existing Fault Reported by Customer */}
                      {order.preExistingFaultNote && (
                        <div className="p-2.5 rounded-xl bg-sage/10 border border-sage/25 text-xs space-y-1 mt-1">
                          <div className="font-semibold text-sage flex items-center gap-1.5">
                            <Flag className="w-3.5 h-3.5" /> Customer Reported Pre-Existing Fault on Delivery
                          </div>
                          <p className="text-foreground">{order.preExistingFaultNote}</p>
                          {order.preExistingFaultPhotoUrl && (
                            <a
                              href={getFullImageUrl(order.preExistingFaultPhotoUrl)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block text-[11px] underline text-rose-editorial"
                            >
                              View Customer Delivery Photo
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {isOpen ? (
                  <div className="pt-4 border-t border-border space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                      <div className="sm:col-span-4 space-y-1">
                        <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Return Condition
                        </label>
                        <select
                          value={draft.severity}
                          onChange={(e) => {
                            const sev = e.target.value as DamageSeverity
                            updateDraft(order.id, {
                              severity: sev,
                              amount: computeSuggestedAmount(order, sev),
                            })
                          }}
                          className="w-full h-10 px-3 rounded-xl border border-border bg-background text-xs text-foreground"
                        >
                          <option value="None">Clean Return (No Damage)</option>
                          <option value="MinorCovered">
                            Minor Wear {policy?.coverMinorWearFree ? "(Covered Free)" : ""}
                          </option>
                          <option value="Repairable">Repairable Fault / Stain</option>
                          <option value="SevereOrLost">Severe / Ruined / Lost</option>
                        </select>
                      </div>

                      {draft.severity !== "None" && (
                        <div className="sm:col-span-3 space-y-1">
                          <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Damage Amount (PKR)
                          </label>
                          <Input
                            type="number"
                            min={0}
                            disabled={
                              !draft.imposePenalty ||
                              !policy?.enableDamagePenalties ||
                              (draft.severity === "MinorCovered" &&
                                Boolean(policy?.coverMinorWearFree))
                            }
                            value={draft.amount}
                            onChange={(e) =>
                              updateDraft(order.id, { amount: e.target.value })
                            }
                            className="h-10 text-xs rounded-xl"
                          />
                        </div>
                      )}

                      <div
                        className={
                          draft.severity === "None"
                            ? "sm:col-span-8 space-y-1"
                            : "sm:col-span-5 space-y-1"
                        }
                      >
                        <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Inspection Note
                        </label>
                        <Input
                          value={draft.notes}
                          onChange={(e) =>
                            updateDraft(order.id, { notes: e.target.value })
                          }
                          placeholder="e.g. Received clean & complete, or tear on left hem"
                          className="h-10 text-xs rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-4">
                        {draft.severity !== "None" && (
                          <>
                            <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                              <input
                                type="checkbox"
                                checked={draft.imposePenalty}
                                onChange={(e) =>
                                  updateDraft(order.id, {
                                    imposePenalty: e.target.checked,
                                  })
                                }
                                className="w-4 h-4 accent-rose-editorial"
                              />
                              <span>Impose Penalty</span>
                            </label>

                            <label className="inline-flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
                              <Camera className="w-4 h-4 text-rose-editorial" />
                              <span>
                                {draft.file
                                  ? draft.file.name
                                  : "Attach Damage Photo"}
                              </span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="hidden"
                                onChange={(e) =>
                                  updateDraft(order.id, {
                                    file: e.target.files?.[0] || null,
                                  })
                                }
                              />
                            </label>
                          </>
                        )}
                      </div>

                      <Button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => handleConfirmReturn(order)}
                        className="rounded-full text-xs px-5 h-10"
                      >
                        {busyId === order.id
                          ? "Confirming..."
                          : "Confirm Item Returned"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-border space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-muted-foreground">
                      <div>
                        {order.returnNotes && (
                          <span>
                            Inspection: <strong className="text-foreground">{order.returnNotes}</strong>
                          </span>
                        )}
                        {order.returnedAt && (
                          <span className="ml-2">
                            ({new Date(order.returnedAt).toLocaleString()})
                          </span>
                        )}
                        {order.damagePhotoUrl && (
                          <a
                            href={getFullImageUrl(order.damagePhotoUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="ml-3 underline text-rose-editorial"
                          >
                            View Damage Photo
                          </a>
                        )}
                      </div>

                      {order.status === "Returned" && canEditAfterReturn && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => openDamageEditor(order)}
                          className="rounded-full text-xs gap-1 self-start sm:self-auto"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit Damage Amount / Status
                        </Button>
                      )}
                    </div>

                    {editingDamageId === order.id && (
                      <div className="p-4 rounded-2xl bg-secondary/70 border border-border space-y-3 animate-in fade-in duration-150">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                          <ShieldCheck className="w-4 h-4 text-rose-editorial" />
                          Edit Damage Charge &amp; Status
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-semibold uppercase text-muted-foreground">
                              Severity
                            </label>
                            <select
                              value={editDraft.severity}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  severity: e.target.value as DamageSeverity,
                                })
                              }
                              className="w-full h-9 px-2.5 rounded-xl border border-border bg-card text-xs"
                            >
                              <option value="None">None</option>
                              <option value="MinorCovered">Minor</option>
                              <option value="Repairable">Repairable</option>
                              <option value="SevereOrLost">Severe / Lost</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-semibold uppercase text-muted-foreground">
                              Amount (PKR)
                            </label>
                            <Input
                              type="number"
                              min={0}
                              value={editDraft.amount}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, amount: e.target.value })
                              }
                              className="h-9 text-xs rounded-xl bg-card"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-semibold uppercase text-muted-foreground">
                              Penalty Status
                            </label>
                            <select
                              value={editDraft.status}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  status: e.target.value as DamageStatus,
                                })
                              }
                              className="w-full h-9 px-2.5 rounded-xl border border-border bg-card text-xs"
                            >
                              {isAdmin && (
                                <>
                                  <option value="PendingPayment">
                                    Impose (Pending Payment)
                                  </option>
                                  <option value="Settled">Settled / Paid</option>
                                  <option value="Waived">Waive (Rs. 0)</option>
                                  <option value="None">None</option>
                                </>
                              )}
                              <option value="PendingReview">Pending Review</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-semibold uppercase text-muted-foreground">
                              Note
                            </label>
                            <Input
                              value={editDraft.notes}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, notes: e.target.value })
                              }
                              placeholder="Reason / update note"
                              className="h-9 text-xs rounded-xl bg-card"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingDamageId(null)}
                            className="rounded-full text-xs"
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            disabled={busyId === order.id}
                            onClick={() => handleSaveDamageEdit(order.id)}
                            className="rounded-full text-xs px-5"
                          >
                            {busyId === order.id ? "Saving..." : "Save Damage Update"}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
