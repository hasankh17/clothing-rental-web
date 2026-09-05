import { useState, useEffect } from "react"
import { 
  Boxes, 
  X, 
  CheckCircle2, 
  AlertCircle
} from "lucide-react"

import { productService } from "@/services/productService"
import { inventoryService } from "@/services/inventoryService"
import type { ProductSummaryDto, ProductDetailDto, InventoryLogType } from "@/types/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface InventoryAdjustModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function InventoryAdjustModal({ isOpen, onClose }: InventoryAdjustModalProps) {
  const [products, setProducts] = useState<ProductSummaryDto[]>([])
  const [selectedProductId, setSelectedProductId] = useState<string>("")
  const [selectedProductDetail, setSelectedProductDetail] = useState<ProductDetailDto | null>(null)
  
  const [selectedVariantId, setSelectedVariantId] = useState<string>("")
  const [quantityChange, setQuantityChange] = useState<number>(1)
  const [logType, setLogType] = useState<InventoryLogType>("Restock")
  const [reason, setReason] = useState<string>("")

  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // 1. Fetch products for the dropdown
  useEffect(() => {
    if (!isOpen) return

    async function loadProducts() {
      try {
        setIsLoading(true)
        const res = await productService.getProducts({ pageSize: 50 })
        setProducts(res.items)
        if (res.items.length > 0) {
          setSelectedProductId(res.items[0].id)
        }
      } catch {
        console.error("Failed to load products")
      } finally {
        setIsLoading(false)
      }
    }

    loadProducts()
  }, [isOpen])

  // 2. Fetch full product detail with variants whenever selected product changes
  useEffect(() => {
    if (!selectedProductId) return

    async function loadDetail() {
      try {
        const detail = await productService.getProductByIdOrSlug(selectedProductId)
        setSelectedProductDetail(detail)
        if (detail.variants && detail.variants.length > 0) {
          setSelectedVariantId(detail.variants[0].id)
        }
      } catch {
        console.error("Failed to load product detail")
      }
    }

    loadDetail()
  }, [selectedProductId])

  if (!isOpen) return null

  // Submit Inventory Adjustment
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedVariantId) {
      setErrorMessage("Please select a variant.")
      return
    }

    try {
      setIsSubmitting(true)
      setErrorMessage(null)
      setSuccessMessage(null)

      const res = await inventoryService.adjustInventory({
        variantId: selectedVariantId,
        quantityChange: Number(quantityChange),
        logType: logType,
        reason: reason.trim() || `Manual ${logType} adjustment`,
      })

      setSuccessMessage(`Inventory updated! New available quantity: ${res.quantityAvailable} units.`)
      
      // Refresh detail
      const updatedDetail = await productService.getProductByIdOrSlug(selectedProductId)
      setSelectedProductDetail(updatedDetail)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to adjust inventory."
      setErrorMessage(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedVariant = selectedProductDetail?.variants.find((v) => v.id === selectedVariantId)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
      <div 
        className="relative w-full max-w-lg bg-white dark:bg-slate-950 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-8 space-y-6 animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-4 border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                Adjust Variant Stock
              </h3>
              <p className="text-xs text-muted-foreground">
                Restock or record damaged/lost items with audit logging.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Alerts */}
        {successMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center gap-2.5 text-xs font-semibold animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-2.5 text-xs font-semibold animate-in fade-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* 1. Select Product */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Select Product
            </label>
            <Select 
              value={selectedProductId} 
              onValueChange={(val) => {
                if (val) {
                  setSelectedProductId(val)
                  setSuccessMessage(null)
                }
              }}
              disabled={isLoading}
            >
              <SelectTrigger className="h-11 text-xs">
                <SelectValue placeholder="Choose a product">
                  {products.find((p) => p.id === selectedProductId)?.name}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} ({p.brand})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 2. Select Variant */}
          {selectedProductDetail && selectedProductDetail.variants.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Select Size / Variant
              </label>
              <Select 
                value={selectedVariantId} 
                onValueChange={(val) => {
                  if (val) setSelectedVariantId(val)
                }}
              >
                <SelectTrigger className="h-11 text-xs">
                  <SelectValue placeholder="Choose a size variant">
                    {selectedVariant
                      ? `Size ${selectedVariant.size} (${selectedVariant.color}) — ${selectedVariant.quantityAvailable} available`
                      : undefined}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {selectedProductDetail.variants.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      Size {v.size} ({v.color}) — Available: {v.quantityAvailable} / Total: {v.quantityTotal}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Current Stock Banner */}
          {selectedVariant && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium">Current Available Stock:</span>
              <span className="font-bold text-primary text-sm">{selectedVariant.quantityAvailable} units</span>
            </div>
          )}

          {/* 3. Quantity Change & Reason */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Qty Change (+/-)
              </label>
              <Input
                type="number"
                value={quantityChange}
                onChange={(e) => setQuantityChange(Number(e.target.value))}
                placeholder="+2 or -1"
                className="h-11 text-xs"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Log Type
              </label>
              <Select 
                value={logType} 
                onValueChange={(val) => {
                  if (val) setLogType(val as InventoryLogType)
                }}
              >
                <SelectTrigger className="h-11 text-xs">
                  <SelectValue>
                    {logType === "Restock" && "📦 Restock"}
                    {logType === "Damaged" && "⚠️ Damaged"}
                    {logType === "Lost" && "🔍 Lost"}
                    {logType === "RentalReturned" && "🔄 Returned"}
                    {logType === "Adjustment" && "⚙️ Adjustment"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Restock">📦 Restock</SelectItem>
                  <SelectItem value="Damaged">⚠️ Damaged</SelectItem>
                  <SelectItem value="Lost">🔍 Lost</SelectItem>
                  <SelectItem value="RentalReturned">🔄 Returned</SelectItem>
                  <SelectItem value="Adjustment">⚙️ Adjustment</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 4. Notes / Reason */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Reason / Notes
            </label>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Received new shipment from supplier"
              className="h-11 text-xs"
            />
          </div>

          {/* Submit Buttons */}
          <div className="pt-4 border-t flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-full text-xs"
            >
              Close
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full text-xs px-6 font-semibold"
            >
              {isSubmitting ? "Adjusting..." : "Update Stock"}
            </Button>
          </div>

        </form>

      </div>
    </div>
  )
}
