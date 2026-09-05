import { Calendar, CheckCircle2, XCircle } from "lucide-react"
import { getFullImageUrl } from "@/utils/apiClient"
import type { ProductSummaryDto } from "@/types/api"

interface ProductCardProps {
    product: ProductSummaryDto
    onSelect?: (product: ProductSummaryDto) => void
}

export default function ProductCard({ product, onSelect }: ProductCardProps) {
    const isInStock = product.totalQuantityAvailable > 0
    const imageUrl = getFullImageUrl(product.primaryImageUrl)

    return (
        <div
            onClick={() => onSelect?.(product)}
            className="group relative flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer"
        >
            {/* 1. Image & Badges Container */}
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                    src={imageUrl}
                    alt={product.name}
                    className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                    onError={(e) => {
                        // Fallback placeholder if image fails to load
                        (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop"
                    }}
                />

                {/* Brand Pill */}
                <div className="absolute top-3 left-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-slate-900 dark:text-white shadow-sm">
                        {product.brand}
                    </span>
                </div>

                {/* Stock Status Badge */}
                <div className="absolute top-3 right-3">
                    {isInStock ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/90 text-white backdrop-blur-md shadow-sm">
                            <CheckCircle2 className="w-3 h-3" /> In Stock
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/90 text-white backdrop-blur-md shadow-sm">
                            <XCircle className="w-3 h-3" /> Rented Out
                        </span>
                    )}
                </div>

                {/* Category & Variant Count Pill (Bottom overlay) */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                    <span className="px-2 py-0.5 rounded-md bg-black/50 backdrop-blur-md font-medium">
                        {product.categoryName}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-black/50 backdrop-blur-md font-medium">
                        {product.variantCount} {product.variantCount === 1 ? "size" : "sizes"}
                    </span>
                </div>
            </div>

            {/* 2. Product Details */}
            <div className="flex flex-1 flex-col p-5 justify-between space-y-4">
                <div>
                    <h3 className="font-semibold text-base text-slate-900 dark:text-white group-hover:text-primary transition-colors line-clamp-1">
                        {product.name}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                        {product.description}
                    </p>
                </div>

                {/* 3. Pricing Matrix */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                        <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Rental Price</div>
                        <div className="flex items-baseline gap-1">
                            <span className="text-lg font-extrabold text-primary">${product.rentalPriceDaily}</span>
                            <span className="text-xs text-muted-foreground font-medium">/day</span>
                        </div>
                    </div>

                    <div className="text-right">
                        <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Weekly Rate</div>
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            ${product.rentalPriceWeekly}<span className="text-muted-foreground font-normal">/wk</span>
                        </div>
                    </div>
                </div>

                {/* 4. Action Button */}
                <button
                    type="button"
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold hover:bg-primary dark:hover:bg-primary hover:text-white dark:hover:text-white transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                >
                    <Calendar className="w-3.5 h-3.5" /> Check Availability
                </button>
            </div>
        </div>
    )
}
