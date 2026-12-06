import { useState, useEffect } from "react"
import {
  X,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  Heart,
  Ruler,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  Calendar,
} from "lucide-react"

import { productService } from "@/services/productService"
import { getFullImageUrl } from "@/utils/apiClient"
import { formatPkr } from "@/lib/format"
import { useCart, calculateItemRentalPrice } from "@/context/cartUtils"
import type {
  ProductDetailDto,
  ProductAvailabilitySummaryDto,
} from "@/types/api"
import { Button } from "@/components/ui/button"

interface ProductDetailModalProps {
  productIdOrSlug: string | null
  onClose: () => void
}

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop"

const DURATION_OPTIONS = [
  { days: 1, label: "1 Day", sub: "Single Event" },
  { days: 3, label: "3 Days", sub: "Weekend" },
  { days: 7, label: "7 Days", sub: "Weekly Saver" },
  { days: 14, label: "14 Days", sub: "Extended" },
]

function getTomorrowIso(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().split("T")[0]
}

export default function ProductDetailModal({ productIdOrSlug, onClose }: ProductDetailModalProps) {
  const { addToBag, isSaved, toggleSaved } = useCart()

  const [product, setProduct] = useState<ProductDetailDto | null>(null)
  const [availability, setAvailability] = useState<ProductAvailabilitySummaryDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  // Selection states
  const [selectedSize, setSelectedSize] = useState<string>("")
  const [selectedColor, setSelectedColor] = useState<string>("")
  const [rentalDays, setRentalDays] = useState<number>(3)
  const [startDate, setStartDate] = useState<string>(getTomorrowIso)
  const [showSizeGuide, setShowSizeGuide] = useState(false)
  const [showCareInfo, setShowCareInfo] = useState(false)

  // 1. Fetch Full Product Details
  useEffect(() => {
    if (!productIdOrSlug) return

    async function loadProduct() {
      try {
        setIsLoading(true)
        setSelectedImageIndex(0)
        setShowSizeGuide(false)
        setShowCareInfo(false)
        const data = await productService.getProductByIdOrSlug(productIdOrSlug!)
        setProduct(data)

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

  const availableSizes = Array.from(new Set(product?.variants.map((v) => v.size) || []))
  const availableColors = Array.from(new Set(product?.variants.map((v) => v.color) || []))

  const images = product?.images && product.images.length > 0
    ? product.images
    : [{ id: "default", productId: product?.id || "", url: FALLBACK_IMAGE, sortOrder: 0, isPrimary: true, altText: product?.name || "", createdAt: "" }]

  const matchingVariant = availability?.variants.find(
    (v) => v.size === selectedSize && (!selectedColor || v.color === selectedColor)
  )
  const isAvailable = matchingVariant
    ? matchingVariant.quantityAvailable > 0
    : availability?.availabilityStatus === "InStock"
  const availableQty = matchingVariant
    ? matchingVariant.quantityAvailable
    : availability?.totalQuantityAvailable || 0

  const dailyRate = product?.rentalPriceDaily || 0
  const weeklyRate = product?.rentalPriceWeekly || dailyRate * 7
  const totalPrice = calculateItemRentalPrice(dailyRate, weeklyRate, rentalDays)
  const retailSavings = product ? Math.max(0, product.retailPrice - totalPrice) : 0

  const saved = product ? isSaved(product.id) : false

  const handleAddToBag = () => {
    if (!product) return
    const matchedDetailVariant = product.variants.find(
      (v) => v.size === selectedSize && (!selectedColor || v.color === selectedColor)
    )
    addToBag({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      categoryName: product.categoryName,
      imageUrl: images[0]?.url,
      variantId: matchedDetailVariant?.id,
      size: selectedSize || "Standard",
      color: selectedColor || "Default",
      sku: matchedDetailVariant?.sku,
      rentalDays,
      startDate,
      dailyRate,
      weeklyRate,
      retailPrice: product.retailPrice,
    })
    onClose()
  }

  const handleToggleSave = () => {
    if (!product) return
    toggleSaved({
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      categoryId: product.categoryId,
      categoryName: product.categoryName,
      categorySlug: product.categorySlug,
      brand: product.brand,
      retailPrice: product.retailPrice,
      rentalPriceDaily: product.rentalPriceDaily,
      rentalPriceWeekly: product.rentalPriceWeekly,
      status: product.status,
      primaryImageUrl: images[0]?.url,
      variantCount: product.variants.length,
      totalQuantityAvailable: availableQty,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 bg-black/55 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-card rounded-3xl shadow-2xl border border-border animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Right Controls */}
        <div className="absolute top-5 right-5 z-20 flex items-center gap-2">
          {product && (
            <button
              type="button"
              onClick={handleToggleSave}
              aria-label={saved ? "Remove from saved" : "Save to closet"}
              className={`w-10 h-10 rounded-full border border-border backdrop-blur-md flex items-center justify-center transition-colors shadow-xs ${
                saved
                  ? "bg-rose-editorial text-white border-rose-editorial"
                  : "bg-card/90 text-foreground hover:text-rose-editorial"
              }`}
            >
              <Heart className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 rounded-full bg-card/90 backdrop-blur-md border border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors shadow-xs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isLoading || !product ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 p-8 animate-pulse">
            <div className="md:col-span-6 aspect-[3/4] bg-secondary rounded-2xl" />
            <div className="md:col-span-6 space-y-6">
              <div className="h-8 bg-secondary rounded-lg w-3/4" />
              <div className="h-4 bg-secondary rounded-lg w-1/2" />
              <div className="h-24 bg-secondary rounded-lg" />
              <div className="h-12 bg-secondary rounded-lg" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 p-6 md:p-10">
            {/* Left: Editorial Gallery */}
            <div className="md:col-span-6 space-y-3">
              <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-secondary border border-border">
                <img
                  src={getFullImageUrl(images[selectedImageIndex]?.url)}
                  alt={product.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = FALLBACK_IMAGE
                  }}
                  className="w-full h-full object-cover object-center"
                />

                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.16em] font-semibold bg-white/92 dark:bg-card/90 backdrop-blur-md text-foreground shadow-xs">
                    {product.brand}
                  </span>
                </div>
              </div>

              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
                  {images.map((img, idx) => (
                    <button
                      key={img.id || idx}
                      type="button"
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-20 aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                        selectedImageIndex === idx
                          ? "border-rose-editorial ring-2 ring-rose-editorial/20"
                          : "border-border opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={getFullImageUrl(img.url)}
                        alt="thumbnail"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = FALLBACK_IMAGE
                        }}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Specifications & Reservation */}
            <div className="md:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                {/* Category & Title */}
                <div className="pr-20">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-editorial">
                    {product.categoryName}
                  </span>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground tracking-tight mt-1 leading-tight">
                    {product.name}
                  </h2>
                </div>

                {/* Pricing Matrix */}
                <div className="p-4 rounded-2xl bg-secondary/70 border border-border flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                      Daily Rate
                    </div>
                    <div className="text-xl sm:text-2xl font-bold text-foreground">
                      {formatPkr(product.rentalPriceDaily)}
                      <span className="text-xs font-normal text-muted-foreground"> /day</span>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                      Weekly Saver
                    </div>
                    <div className="text-base sm:text-lg font-semibold text-foreground">
                      {formatPkr(product.rentalPriceWeekly)}
                      <span className="text-xs font-normal text-muted-foreground"> /wk</span>
                    </div>
                  </div>

                  <div className="text-right border-l pl-4 border-border">
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                      Retail Value
                    </div>
                    <div className="text-sm font-medium text-muted-foreground line-through">
                      {formatPkr(product.retailPrice)}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed">
                  {product.description}
                </p>

                {/* Size Selector */}
                {availableSizes.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        Select Size
                      </label>
                      {product.sizeGuide && (
                        <button
                          type="button"
                          onClick={() => setShowSizeGuide(!showSizeGuide)}
                          className="text-xs text-rose-editorial font-medium hover:underline inline-flex items-center gap-1"
                        >
                          <Ruler className="w-3.5 h-3.5" /> Fit &amp; Size Guide
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {availableSizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-[48px] px-4 py-2 text-xs font-semibold rounded-full border transition-all ${
                            selectedSize === size
                              ? "bg-primary text-primary-foreground border-primary shadow-xs"
                              : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                    {showSizeGuide && product.sizeGuide && (
                      <div className="p-3 rounded-xl bg-blush border border-rose-editorial/20 text-xs text-foreground leading-relaxed animate-in fade-in">
                        {product.sizeGuide}
                      </div>
                    )}
                  </div>
                )}

                {/* Color Selector */}
                {availableColors.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Colorway
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {availableColors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          className={`px-3.5 py-1.5 text-xs font-medium rounded-full border transition-all ${
                            selectedColor === color
                              ? "bg-rose-editorial text-white border-rose-editorial shadow-xs"
                              : "bg-card border-border text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Live Availability Pill */}
                <div>
                  {isAvailable ? (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-sage/10 text-sage border border-sage/20">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        In Stock — {availableQty} {availableQty === 1 ? "piece" : "pieces"} ready to ship
                      </span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Currently booked in this size/color</span>
                    </div>
                  )}
                </div>

                {/* Start Date & Duration */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
                  <div className="sm:col-span-5 space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Delivery Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      min={getTomorrowIso()}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-border bg-card text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-rose-editorial/40"
                    />
                  </div>

                  <div className="sm:col-span-7 space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Rental Window
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {DURATION_OPTIONS.map((opt) => (
                        <button
                          key={opt.days}
                          type="button"
                          onClick={() => setRentalDays(opt.days)}
                          className={`py-2 px-1 rounded-xl border text-center transition-all ${
                            rentalDays === opt.days
                              ? "bg-primary text-primary-foreground border-primary shadow-xs"
                              : "bg-card border-border text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <div className="text-xs font-semibold">{opt.label}</div>
                          <div className="text-[9px] opacity-80 truncate">{opt.sub}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Care Instructions Accordion */}
                {product.careInstructions && (
                  <div className="border-t border-border pt-3">
                    <button
                      type="button"
                      onClick={() => setShowCareInfo(!showCareInfo)}
                      className="w-full flex items-center justify-between text-xs font-semibold text-foreground"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-sage" />
                        Dry Cleaning &amp; Care Included
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-muted-foreground transition-transform ${
                          showCareInfo ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {showCareInfo && (
                      <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                        {product.careInstructions}
                      </p>
                    )}
                  </div>
                )}

                {/* Tags */}
                {product.tags && product.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {product.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-medium text-muted-foreground bg-secondary px-2.5 py-0.5 rounded-full"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Sticky Bottom Reservation Action */}
              <div className="pt-4 border-t border-border flex items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                    {rentalDays}-Day Rental Total
                  </div>
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-2xl font-bold text-foreground">{formatPkr(totalPrice)}</span>
                    {retailSavings > 0 && (
                      <span className="text-[11px] font-semibold text-rose-editorial inline-flex items-center gap-0.5">
                        <Sparkles className="w-3 h-3" /> Save {formatPkr(retailSavings)}
                      </span>
                    )}
                  </div>
                </div>

                <Button
                  type="button"
                  disabled={!isAvailable}
                  onClick={handleAddToBag}
                  className="h-12 px-7 rounded-full text-sm font-semibold shadow-md"
                >
                  <ShoppingBag className="w-4 h-4 mr-2" />
                  {isAvailable ? "Add to Rental Bag" : "Unavailable"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
