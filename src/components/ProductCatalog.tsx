import { useState, useEffect } from "react"
import {
    Search,
    SlidersHorizontal,
    X,
    Check,
    RotateCcw,
    Tag as TagIcon,
    Sparkles,
    ChevronLeft,
    ChevronRight,
    ShoppingBag,
    ArrowUpDown,
} from "lucide-react"

import { productService } from "@/services/productService"
import { CategoryService } from "@/services/categoryServices"
import type { ProductSummaryDto, CategoryDto, PagedResult } from "@/types/api"
import ProductCard from "@/components/ProductCard"
import ProductDetailModal from "@/components/ProductDetailModal"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

const AVAILABLE_SIZES = ["XS", "S", "M", "L", "XL", "XXL"]
const POPULAR_TAGS = ["Bridal", "Walima", "Mehndi", "Festive", "Velvet", "Organza", "Formal", "Pret"]

interface ProductCatalogProps {
    initialCategoryId?: string
    initialTag?: string | null
    initialSearchTerm?: string
}

export default function ProductCatalog({
    initialCategoryId = "all",
    initialTag = null,
    initialSearchTerm = "",
}: ProductCatalogProps) {
    // Search & Filter States
    const [searchTerm, setSearchTerm] = useState(initialSearchTerm)
    const [debouncedSearch, setDebouncedSearch] = useState(initialSearchTerm)
    const [selectedCategory, setSelectedCategory] = useState<string>(initialCategoryId)
    const [selectedSize, setSelectedSize] = useState<string | null>(null)
    const [selectedTag, setSelectedTag] = useState<string | null>(initialTag)
    const [minPrice, setMinPrice] = useState<string>("")
    const [maxPrice, setMaxPrice] = useState<string>("")
    const [inStockOnly, setInStockOnly] = useState(false)
    const [sortBy, setSortBy] = useState<"Newest" | "PriceAsc" | "PriceDesc" | "Name">("Newest")

    // Data & Modal States
    const [categories, setCategories] = useState<CategoryDto[]>([])
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
    const [pagedData, setPagedData] = useState<PagedResult<ProductSummaryDto>>({
        items: [],
        pageNumber: 1,
        pageSize: 9,
        totalCount: 0,
        totalPages: 1,
        hasPreviousPage: false,
        hasNextPage: false,
    })
    const [isLoading, setIsLoading] = useState(true)
    const [apiError, setApiError] = useState(false)
    const [showMobileFilters, setShowMobileFilters] = useState(false)

    // 1. Debounce Search Input
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(searchTerm)
            setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
        }, 350)
        return () => clearTimeout(handler)
    }, [searchTerm])

    // 2. Fetch Categories on Mount
    useEffect(() => {
        async function loadCategories() {
            try {
                const data = await CategoryService.getCategories(false)
                setCategories(data)
            } catch (err) {
                console.error("Failed to load categories:", err)
            }
        }
        loadCategories()
    }, [])

    // 3. Fetch Catalog Products
    useEffect(() => {
        async function fetchCatalog() {
            try {
                setIsLoading(true)
                setApiError(false)
                const res = await productService.searchProducts({
                    searchTerm: debouncedSearch.trim() || undefined,
                    categoryId: selectedCategory === "all" ? undefined : selectedCategory,
                    size: selectedSize || undefined,
                    tag: selectedTag || undefined,
                    minPrice: minPrice ? Number(minPrice) : undefined,
                    maxPrice: maxPrice ? Number(maxPrice) : undefined,
                    inStockOnly: inStockOnly ? true : undefined,
                    pageNumber: pagedData.pageNumber,
                    pageSize: pagedData.pageSize,
                    sortBy: sortBy,
                })
                setPagedData(res)
            } catch (err) {
                console.error("Failed to fetch products:", err)
                setApiError(true)
            } finally {
                setIsLoading(false)
            }
        }

        fetchCatalog()
    }, [
        debouncedSearch,
        selectedCategory,
        selectedSize,
        selectedTag,
        minPrice,
        maxPrice,
        inStockOnly,
        sortBy,
        pagedData.pageNumber,
        pagedData.pageSize,
    ])

    const handleCategoryChange = (catId: string) => {
        setSelectedCategory(catId)
        setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
    }

    const handleClearAll = () => {
        setSearchTerm("")
        setDebouncedSearch("")
        setSelectedCategory("all")
        setSelectedSize(null)
        setSelectedTag(null)
        setMinPrice("")
        setMaxPrice("")
        setInStockOnly(false)
        setSortBy("Newest")
        setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
    }

    const hasActiveFilters =
        debouncedSearch !== "" ||
        selectedCategory !== "all" ||
        selectedSize !== null ||
        selectedTag !== null ||
        minPrice !== "" ||
        maxPrice !== "" ||
        inStockOnly

    return (
        <div className="space-y-8">
            {/* Editorial Closet Header */}
            <div className="rounded-3xl bg-gradient-to-br from-blush via-card to-champagne/60 border border-border px-6 py-10 md:px-12 md:py-12 text-center space-y-5 shadow-xs">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] uppercase tracking-[0.2em] font-semibold bg-card text-rose-editorial border border-rose-editorial/20">
                    <Sparkles className="w-3.5 h-3.5" /> The Curated Closet
                </div>

                <h1 className="font-serif text-4xl md:text-6xl font-semibold tracking-tight text-foreground">
                    Browse Designer Styles
                </h1>

                <p className="text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
                    Discover Pakistani bridal lehengas, Mehndi shararas, Walima pishwas, and luxury pret—professionally dry-cleaned and delivered to your doorstep.
                </p>

                {/* Search Input */}
                <div className="relative max-w-2xl mx-auto pt-1">
                    <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by designer, outfit, or event (e.g. Élan, Velvet, Walima, Mehndi)..."
                        className="h-12 pl-11 pr-10 text-sm rounded-full shadow-sm border-border bg-card focus-visible:ring-rose-editorial"
                    />
                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => setSearchTerm("")}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Category Pills Bar & Desktop Sort */}
            <div className="flex items-center justify-between gap-4 overflow-x-auto pb-3 border-b border-border scrollbar-none">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => handleCategoryChange("all")}
                        className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                            selectedCategory === "all"
                                ? "bg-primary text-primary-foreground shadow-xs"
                                : "bg-secondary text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        All Styles
                    </button>

                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => handleCategoryChange(cat.id)}
                            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                                selectedCategory === cat.id
                                    ? "bg-primary text-primary-foreground shadow-xs"
                                    : "bg-secondary text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>

                {/* Desktop Sort */}
                <div className="hidden lg:flex items-center gap-2 shrink-0">
                    <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
                    </span>
                    <Select value={sortBy} onValueChange={(val: unknown) => setSortBy(val as typeof sortBy)}>
                        <SelectTrigger className="w-[175px] h-9 text-xs rounded-full bg-card">
                            <SelectValue>
                                {sortBy === "Newest" && "Newest Arrivals"}
                                {sortBy === "PriceAsc" && "Price: Low to High"}
                                {sortBy === "PriceDesc" && "Price: High to Low"}
                                {sortBy === "Name" && "Name (A-Z)"}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Newest">Newest Arrivals</SelectItem>
                            <SelectItem value="PriceAsc">Price: Low to High</SelectItem>
                            <SelectItem value="PriceDesc">Price: High to Low</SelectItem>
                            <SelectItem value="Name">Name (A-Z)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Sidebar Filters + Product Results */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Mobile Filter Toggle */}
                <div className="lg:hidden flex items-center justify-between col-span-12">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowMobileFilters(!showMobileFilters)}
                        className="rounded-full gap-2 text-xs bg-card"
                    >
                        <SlidersHorizontal className="w-4 h-4" /> Filters {hasActiveFilters && "(Active)"}
                    </Button>

                    <Select value={sortBy} onValueChange={(val: unknown) => setSortBy(val as typeof sortBy)}>
                        <SelectTrigger className="w-[160px] h-9 text-xs rounded-full bg-card">
                            <SelectValue>
                                {sortBy === "Newest" && "Newest"}
                                {sortBy === "PriceAsc" && "Price: Low to High"}
                                {sortBy === "PriceDesc" && "Price: High to Low"}
                                {sortBy === "Name" && "Name"}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Newest">Newest</SelectItem>
                            <SelectItem value="PriceAsc">Price: Low to High</SelectItem>
                            <SelectItem value="PriceDesc">Price: High to Low</SelectItem>
                            <SelectItem value="Name">Name</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Filter Sidebar */}
                <aside
                    className={`lg:col-span-3 space-y-6 ${
                        showMobileFilters ? "block" : "hidden lg:block"
                    } bg-card p-6 rounded-2xl border border-border shadow-xs lg:sticky lg:top-24`}
                >
                    <div className="flex items-center justify-between pb-4 border-b border-border">
                        <h3 className="font-semibold text-xs tracking-[0.16em] uppercase text-foreground flex items-center gap-2">
                            <SlidersHorizontal className="w-3.5 h-3.5 text-rose-editorial" /> Refine Closet
                        </h3>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleClearAll}
                                className="text-xs text-rose-editorial font-semibold hover:underline flex items-center gap-1"
                            >
                                <RotateCcw className="w-3 h-3" /> Reset
                            </button>
                        )}
                    </div>

                    {/* Size Filter */}
                    <div className="space-y-2.5">
                        <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                            Size
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {AVAILABLE_SIZES.map((size) => {
                                const isSelected = selectedSize === size
                                return (
                                    <button
                                        key={size}
                                        type="button"
                                        onClick={() => {
                                            setSelectedSize(isSelected ? null : size)
                                            setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
                                        }}
                                        className={`py-2 text-xs font-semibold rounded-full border transition-all ${
                                            isSelected
                                                ? "bg-primary text-primary-foreground border-primary shadow-xs"
                                                : "bg-background border-border text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        {size}
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    {/* Occasion & Tags Filter */}
                    <div className="space-y-2.5">
                        <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                            Occasion &amp; Vibe
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                            {POPULAR_TAGS.map((tag) => {
                                const isSelected = selectedTag === tag
                                return (
                                    <button
                                        key={tag}
                                        type="button"
                                        onClick={() => {
                                            setSelectedTag(isSelected ? null : tag)
                                            setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
                                        }}
                                        className={`px-3 py-1 text-xs font-medium rounded-full border flex items-center gap-1 transition-all ${
                                            isSelected
                                                ? "bg-rose-editorial text-white border-rose-editorial shadow-xs"
                                                : "bg-background border-border text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        <TagIcon className="w-3 h-3" /> {tag}
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    {/* Price Range */}
                    <div className="space-y-2.5">
                        <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                            Daily Rate (PKR)
                        </label>
                        <div className="flex items-center gap-2">
                            <Input
                                type="number"
                                placeholder="Min"
                                value={minPrice}
                                onChange={(e) => {
                                    setMinPrice(e.target.value)
                                    setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
                                }}
                                className="h-9 text-xs rounded-xl bg-background"
                            />
                            <span className="text-muted-foreground text-xs">—</span>
                            <Input
                                type="number"
                                placeholder="Max"
                                value={maxPrice}
                                onChange={(e) => {
                                    setMaxPrice(e.target.value)
                                    setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
                                }}
                                className="h-9 text-xs rounded-xl bg-background"
                            />
                        </div>
                    </div>

                    {/* In-Stock Toggle */}
                    <div className="pt-3 border-t border-border">
                        <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer text-foreground">
                            <input
                                type="checkbox"
                                checked={inStockOnly}
                                onChange={(e) => {
                                    setInStockOnly(e.target.checked)
                                    setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
                                }}
                                className="w-4 h-4 rounded border-border accent-rose-editorial"
                            />
                            <span>Ready to Ship Now</span>
                        </label>
                    </div>
                </aside>

                {/* Results Grid */}
                <section className="lg:col-span-9 space-y-6">
                    {/* Active Filters & Result Count */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-muted-foreground">
                            Showing <span className="font-semibold text-foreground">{pagedData.totalCount}</span> curated pieces
                        </p>

                        {hasActiveFilters && (
                            <div className="flex flex-wrap items-center gap-1.5">
                                {debouncedSearch && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-secondary text-foreground">
                                        &ldquo;{debouncedSearch}&rdquo;
                                        <button type="button" onClick={() => setSearchTerm("")}><X className="w-3 h-3" /></button>
                                    </span>
                                )}
                                {selectedCategory !== "all" && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-secondary text-foreground">
                                        {categories.find((c) => c.id === selectedCategory)?.name || "Category"}
                                        <button type="button" onClick={() => setSelectedCategory("all")}><X className="w-3 h-3" /></button>
                                    </span>
                                )}
                                {selectedSize && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-secondary text-foreground">
                                        Size {selectedSize}
                                        <button type="button" onClick={() => setSelectedSize(null)}><X className="w-3 h-3" /></button>
                                    </span>
                                )}
                                {selectedTag && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-blush text-rose-editorial">
                                        #{selectedTag}
                                        <button type="button" onClick={() => setSelectedTag(null)}><X className="w-3 h-3" /></button>
                                    </span>
                                )}
                                {inStockOnly && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-sage/15 text-sage">
                                        <Check className="w-3 h-3" /> Available Now
                                        <button type="button" onClick={() => setInStockOnly(false)}><X className="w-3 h-3" /></button>
                                    </span>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Product Grid */}
                    {isLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="rounded-2xl bg-secondary/70 h-[430px] animate-pulse" />
                            ))}
                        </div>
                    ) : pagedData.items.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                            {pagedData.items.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    onSelect={(p) => setSelectedProductId(String(p.id))}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-border space-y-4 px-6">
                            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
                                <ShoppingBag className="w-7 h-7" />
                            </div>
                            <h3 className="font-serif text-2xl font-semibold text-foreground">
                                {apiError ? "Connecting to your closet..." : "No matching pieces found"}
                            </h3>
                            <p className="text-sm text-muted-foreground max-w-md mx-auto">
                                {apiError
                                    ? "Start the ClothingRental.API backend or check your connection to view live catalog inventory."
                                    : "Try adjusting your search keywords or clearing a few filters to explore more looks."}
                            </p>
                            {!apiError && (
                                <Button type="button" onClick={handleClearAll} variant="outline" className="rounded-full">
                                    Reset All Filters
                                </Button>
                            )}
                        </div>
                    )}

                    {/* Pagination */}
                    {pagedData.totalPages > 1 && (
                        <div className="flex items-center justify-between pt-8 border-t border-border">
                            <div className="text-xs text-muted-foreground">
                                Showing{" "}
                                <span className="font-semibold text-foreground">
                                    {(pagedData.pageNumber - 1) * pagedData.pageSize + 1}
                                </span>{" "}
                                to{" "}
                                <span className="font-semibold text-foreground">
                                    {Math.min(pagedData.pageNumber * pagedData.pageSize, pagedData.totalCount)}
                                </span>{" "}
                                of <span className="font-semibold text-foreground">{pagedData.totalCount}</span> items
                            </div>

                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={!pagedData.hasPreviousPage}
                                    onClick={() => setPagedData((prev) => ({ ...prev, pageNumber: prev.pageNumber - 1 }))}
                                    className="rounded-full gap-1 text-xs"
                                >
                                    <ChevronLeft className="w-4 h-4" /> Previous
                                </Button>

                                <span className="text-xs font-semibold px-3 py-1 bg-secondary rounded-full">
                                    {pagedData.pageNumber} / {pagedData.totalPages}
                                </span>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={!pagedData.hasNextPage}
                                    onClick={() => setPagedData((prev) => ({ ...prev, pageNumber: prev.pageNumber + 1 }))}
                                    className="rounded-full gap-1 text-xs"
                                >
                                    Next <ChevronRight className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    )}
                </section>
            </div>

            <ProductDetailModal
                productIdOrSlug={selectedProductId}
                onClose={() => setSelectedProductId(null)}
            />
        </div>
    )
}
