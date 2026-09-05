import { useState, useEffect } from "react"
import {
  X,
  CheckCircle2,
  XCircle,
  Calendar,
} from "lucide-react"

import { productService } from "@/services/productService"
import { getFullImageUrl } from "@/utils/apiClient"
import type {
  ProductDetailDto,
  ProductAvailabilitySummaryDto,
} from "@/types/api"
import { Button } from "@/components/ui/button"

interface ProductDetailModalProps {
  productIdOrSlug: string | null
  onClose: () => void
}

export default function ProductDetailModal({ productIdOrSlug, onClose }: ProductDetailModalProps) {
  const [product, setProduct] = useState<ProductDetailDto | null>(null)
  const [availability, setAvailability] = useState<ProductAvailabilitySummaryDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  // Selection states
  const [selectedSize, setSelectedSize] = useState<string>("")
  const [selectedColor, setSelectedColor] = useState<string>("")
  const [rentalDays, setRentalDays] = useState<number>(4)
  const [isBooked, setIsBooked] = useState(false)

  // 1. Fetch Full Product Details on Mount
  useEffect(() => {
    if (!productIdOrSlug) return

    async function loadProduct() {
      try {
        setIsLoading(true)
        const data = await productService.getProductByIdOrSlug(productIdOrSlug!)
        setProduct(data)

        // Set initial variant selection
        if (data.variants && data.variants.length > 0) {
          const first = data.variants[0]
          setSelectedSize(first.size)
          setSelectedColor(first.color)
        }
      } catch (err) {
        console.error("Failed to load product details:", err)
      } finally {
        setIsLoading(false)
      }
    }

    loadProduct()
  }, [productIdOrSlug])

  // 2. Fetch Real-time Availability when size or color changes
  useEffect(() => {
    if (!productIdOrSlug || !selectedSize) return

    async function checkStock() {
      try {
        const avail = await productService.getProductAvailability(
          productIdOrSlug!,
          selectedSize,
          selectedColor || undefined
        )
        setAvailability(avail)
      } catch (err) {
        console.error("Failed to check availability:", err)
      }
    }

    checkStock()
  }, [productIdOrSlug, selectedSize, selectedColor])

  if (!productIdOrSlug) return null

  // Extract distinct sizes & colors
  const availableSizes = Array.from(new Set(product?.variants.map((v) => v.size) || []))
  const availableColors = Array.from(new Set(product?.variants.map((v) => v.color) || []))

  // Images list (fallback to placeholder if empty)
  const images = product?.images && product.images.length > 0
    ? product.images
    : [{ id: "default", url: "/placeholder-dress.jpg", isPrimary: true, altText: product?.name || "" }]

  // Selected variant live stock count
  const matchingVariant = availability?.variants.find(
    (v) => v.size === selectedSize && (!selectedColor || v.color === selectedColor)
  )
  const isAvailable = matchingVariant ? matchingVariant.quantityAvailable > 0 : availability?.availabilityStatus === "InStock"
  const availableQty = matchingVariant ? matchingVariant.quantityAvailable : availability?.totalQuantityAvailable || 0

  // Price Calculation
  const dailyRate = product?.rentalPriceDaily || 0
  const weeklyRate = product?.rentalPriceWeekly || dailyRate * 7
  const totalPrice = rentalDays >= 7
    ? Math.round((rentalDays / 7) * weeklyRate)
    : dailyRate * rentalDays

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">

      {/* Modal Container */}
      <div
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-950 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 z-20 w-10 h-10 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>

        {isLoading || !product ? (
          /* Loading Skeleton */
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 p-8 animate-pulse">
            <div className="md:col-span-6 aspect-[3/4] bg-slate-100 dark:bg-slate-900 rounded-2xl" />
            <div className="md:col-span-6 space-y-6">
              <div className="h-8 bg-slate-100 dark:bg-slate-900 rounded-lg w-3/4" />
              <div className="h-4 bg-slate-100 dark:bg-slate-900 rounded-lg w-1/2" />
              <div className="h-24 bg-slate-100 dark:bg-slate-900 rounded-lg" />
              <div className="h-12 bg-slate-100 dark:bg-slate-900 rounded-lg" />
            </div>
          </div>
        ) : isBooked ? (
          /* Booking Confirmation State */
          <div className="p-12 text-center space-y-6 flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Rental Reservation Confirmed!
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto text-sm">
              You have reserved the <strong>{product.name}</strong> ({selectedSize} / {selectedColor}) for {rentalDays} days.
            </p>
            <Button onClick={onClose} className="rounded-full px-8">
              Back to Catalog
            </Button>
          </div>
        ) : (
          /* Main Product Details Layout */
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 p-6 md:p-10">

            {/* ========================================== */}
            {/* Left: Image Gallery */}
            {/* ========================================== */}
            <div className="md:col-span-6 space-y-4">
              {/* Main Featured Photo */}
              <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-inner">
                <img
                  src={getFullImageUrl(images[selectedImageIndex]?.url)}
                  alt={product.name}
                  className="w-full h-full object-cover object-center"
                />

                {/* Brand Badge */}
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-sm">
                    {product.brand}
                  </span>
                </div>
              </div>

              {/* Thumbnail Strip */}
              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {images.map((img, idx) => (
                    <button
                      key={img.id || idx}
                      type="button"
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-20 aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${selectedImageIndex === idx
                        ? "border-primary ring-2 ring-primary/20 scale-95"
                        : "border-slate-200 dark:border-slate-800 opacity-70 hover:opacity-100"
                        }`}
                    >
                      <img
                        src={getFullImageUrl(img.url)}
                        alt="thumbnail"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ========================================== */}
            {/* Right: Specifications, Variant & Booking */}
            {/* ========================================== */}
            <div className="md:col-span-6 space-y-6 flex flex-col justify-between">

              <div className="space-y-4">
                {/* Category & Title */}
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {product.categoryName}
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
                    {product.name}
                  </h1>
                </div>

                {/* Pricing Banner */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] uppercase font-bold text-muted-foreground">Daily Rental</div>
                    <div className="text-2xl font-black text-primary">
                      ${product.rentalPriceDaily} <span className="text-xs font-normal text-muted-foreground">/ day</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[11px] uppercase font-bold text-muted-foreground">Weekly Rate</div>
                    <div className="text-lg font-bold text-slate-900 dark:text-white">
                      ${product.rentalPriceWeekly} <span className="text-xs font-normal text-muted-foreground">/ week</span>
                    </div>
                  </div>

                  <div className="text-right border-l pl-4 border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] uppercase font-bold text-muted-foreground">Retail Value</div>
                    <div className="text-sm font-semibold text-muted-foreground line-through">
                      ${product.retailPrice}
                    </div>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {product.description}
                </p>

                {/* 1. Size Selector */}
                {availableSizes.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Select Size</label>
                      {product.sizeGuide && (
                        <span className="text-xs text-primary font-medium cursor-pointer hover:underline">
                          Size Guide
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {availableSizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${selectedSize === size
                            ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-slate-900 dark:border-white shadow-sm"
                            : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-muted-foreground hover:text-foreground"
                            }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Color Selector */}
                {availableColors.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Select Color</label>
                    <div className="flex flex-wrap gap-2">
                      {availableColors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          className={`px-3.5 py-1.5 text-xs font-medium rounded-full border transition-all ${selectedColor === color
                            ? "bg-primary text-white border-primary shadow-sm"
                            : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-muted-foreground hover:text-foreground"
                            }`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Real-Time Stock Status */}
                <div className="pt-2">
                  {isAvailable ? (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>In Stock — {availableQty} {availableQty === 1 ? "unit" : "units"} available for rent</span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                      <XCircle className="w-4 h-4" />
                      <span>Currently Rented Out in this size/color</span>
                    </div>
                  )}
                </div>

                {/* 4. Rental Duration Selector & Pricing Calculator */}
                <div className="space-y-2 pt-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Rental Duration</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 3, 7, 14].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setRentalDays(days)}
                        className={`p-3 rounded-xl border text-center transition-all ${rentalDays === days
                          ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-slate-900 dark:border-white shadow-sm"
                          : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-muted-foreground hover:text-foreground"
                          }`}
                      >
                        <div className="text-xs font-bold">{days === 1 ? "1 Day" : `${days} Days`}</div>
                        <div className="text-[10px] opacity-80 mt-0.5">
                          {days === 7 ? "Weekly Saver" : days === 3 ? "Tridumm" : days === 14 ? "Best Deal" : "Standard"}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tags */}
                {product.tags && product.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {product.tags.map((tag) => (
                      <span key={tag} className="text-[11px] font-medium text-muted-foreground bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Bar */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] uppercase font-bold text-muted-foreground">Estimated Total</div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">
                    ${totalPrice}
                  </div>
                </div>

                <Button
                  disabled={!isAvailable}
                  onClick={() => setIsBooked(true)}
                  className="h-12 px-8 rounded-full text-sm font-semibold shadow-lg hover:shadow-primary/25 transition-all"
                >
                  <Calendar className="w-4 h-4 mr-2" /> Reserve &amp; Rent Now
                </Button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  )
}
