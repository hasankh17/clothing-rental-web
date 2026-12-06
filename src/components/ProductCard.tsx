import { Heart, Sparkles, ShoppingBag } from "lucide-react"
import { getFullImageUrl } from "@/utils/apiClient"
import { formatPkr } from "@/lib/format"
import { useCart } from "@/context/cartUtils"
import type { ProductSummaryDto } from "@/types/api"

interface ProductCardProps {
    product: ProductSummaryDto
    onSelect?: (product: ProductSummaryDto) => void
}

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop"

export default function ProductCard({ product, onSelect }: ProductCardProps) {
    const { isSaved, toggleSaved } = useCart()
    const saved = isSaved(product.id)
    const isInStock = product.totalQuantityAvailable > 0
    const imageUrl = getFullImageUrl(product.primaryImageUrl)
    const savingsPercent =
        product.retailPrice > 0
            ? Math.max(0, Math.round((1 - product.rentalPriceDaily / product.retailPrice) * 100))
            : 0

    return (
        <article
            onClick={() => onSelect?.(product)}
            className="group relative flex flex-col rounded-2xl overflow-hidden bg-card border border-border/90 hover:border-rose-editorial/40 shadow-[0_6px_24px_-12px_rgba(26,22,20,0.08)] hover:shadow-[0_18px_40px_-16px_rgba(26,22,20,0.16)] transition-all duration-300 cursor-pointer"
        >
            {/* 1. Portrait Image & Editorial Overlays */}
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-secondary">
                <img
                    src={imageUrl}
                    alt={product.name}
                    className="h-full w-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = FALLBACK_IMAGE
                    }}
                />

                {/* Subtle bottom gradient for legibility */}
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 via-black/15 to-transparent pointer-events-none" />

                {/* Top Row: Brand Kicker + Wishlist Heart */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] uppercase tracking-[0.14em] font-semibold bg-white/92 dark:bg-card/90 backdrop-blur-md text-foreground shadow-xs">
                        {product.brand}
                    </span>

                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation()
                            toggleSaved(product)
                        }}
                        aria-label={saved ? "Remove from saved closet" : "Save to closet"}
                        className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all shadow-xs ${
                            saved
                                ? "bg-rose-editorial text-white scale-105"
                                : "bg-white/90 dark:bg-card/90 text-foreground hover:bg-white hover:text-rose-editorial"
                        }`}
                    >
                        <Heart className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
                    </button>
                </div>

                {/* Bottom Overlay: Availability + Sizes + Quick CTA on hover */}
                <div className="absolute bottom-3 left-3 right-3 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-white">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-md font-medium">
                            <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                    isInStock ? "bg-emerald-400" : "bg-rose-400"
                                }`}
                            />
                            {isInStock ? "Available Now" : "Waitlist / Out"}
                        </span>

                        <span className="px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-md font-medium">
                            {product.variantCount} {product.variantCount === 1 ? "size" : "sizes"}
                        </span>
                    </div>

                    <div className="opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                        <div className="w-full py-2 px-3 rounded-full bg-white/95 text-espresso text-[11px] font-semibold flex items-center justify-center gap-1.5 shadow-md">
                            <ShoppingBag className="w-3.5 h-3.5 text-rose-editorial" />
                            Quick View &amp; Reserve
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Product Info */}
            <div className="flex flex-1 flex-col p-4 sm:p-5 justify-between gap-3">
                <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] uppercase tracking-[0.16em] font-semibold text-muted-foreground truncate">
                            {product.categoryName}
                        </span>
                        {savingsPercent >= 50 && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-rose-editorial shrink-0">
                                <Sparkles className="w-2.5 h-2.5" /> Save {savingsPercent}%
                            </span>
                        )}
                    </div>

                    <h3 className="font-medium text-[15px] text-foreground group-hover:text-rose-editorial transition-colors line-clamp-1">
                        {product.name}
                    </h3>

                    <p className="text-xs text-muted-foreground line-clamp-1">
                        {product.description}
                    </p>
                </div>

                {/* 3. Pricing Row */}
                <div className="pt-3 border-t border-border/70 flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-base font-bold text-foreground">
                            {formatPkr(product.rentalPriceDaily)}
                        </span>
                        <span className="text-[11px] text-muted-foreground">/day</span>
                        {product.retailPrice > 0 && (
                            <span className="text-[11px] text-muted-foreground line-through ml-1">
                                {formatPkr(product.retailPrice)} retail
                            </span>
                        )}
                    </div>

                    <span className="text-[11px] font-medium text-muted-foreground shrink-0">
                        {formatPkr(product.rentalPriceWeekly)}/wk
                    </span>
                </div>
            </div>
        </article>
    )
}
