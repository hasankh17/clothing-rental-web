import { useState, useEffect, useTransition } from "react"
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
  ArrowUpDown
} from "lucide-react"

import { productService } from "@/services/productService"
import { CategoryService } from "@/services/categoryServices"
import type { ProductSummaryDto, CategoryDto, PagedResult } from "@/types/api"
import ProductCard from "@/components/ProductCard"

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
const POPULAR_COLORS = ["Black", "Emerald Green", "Navy", "Red", "Gold", "White", "Pink", "Burgundy"]
const POPULAR_TAGS = ["Velvet", "BlackTie", "Gala", "Formal", "Wedding", "Summer", "Designer", "Silk"]

export default function ProductSearch() {
  const [, startTransition] = useTransition()

  // Filter States
  const [searchTerm, setSearchTerm] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [minPrice, setMinPrice] = useState<string>("")
  const [maxPrice, setMaxPrice] = useState<string>("")
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sortBy, setSortBy] = useState<"Relevance" | "Newest" | "PriceAsc" | "PriceDesc" | "Name">("Relevance")

  // Data States
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [pagedData, setPagedData] = useState<PagedResult<ProductSummaryDto>>({
    items: [],
    pageNumber: 1,
    pageSize: 8,
    totalCount: 0,
    totalPages: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [showMobileFilters, setShowMobileFilters] = useState(false)

  // 1. Debounce Search Term (350ms)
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

  // 3. Fetch Search Results
  useEffect(() => {
    async function executeSearch() {
      try {
        setIsLoading(true)
        const res = await productService.searchProducts({
          searchTerm: debouncedSearch.trim() || undefined,
          categoryId: selectedCategory === "all" ? undefined : selectedCategory,
          size: selectedSize || undefined,
          color: selectedColor || undefined,
          tag: selectedTag || undefined,
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          inStockOnly: inStockOnly ? true : undefined,
          pageNumber: pagedData.pageNumber,
          pageSize: pagedData.pageSize,
          sortBy: sortBy,
        })
        startTransition(() => {
          setPagedData(res)
        })
      } catch (err) {
        console.error("Search failed:", err)
      } finally {
        setIsLoading(false)
      }
    }

    executeSearch()
  }, [
    debouncedSearch,
    selectedCategory,
    selectedSize,
    selectedColor,
    selectedTag,
    minPrice,
    maxPrice,
    inStockOnly,
    sortBy,
    pagedData.pageNumber,
  ])

  // Reset all filters
  const handleClearAll = () => {
    setSearchTerm("")
    setDebouncedSearch("")
    setSelectedCategory("all")
    setSelectedSize(null)
    setSelectedColor(null)
    setSelectedTag(null)
    setMinPrice("")
    setMaxPrice("")
    setInStockOnly(false)
    setSortBy("Relevance")
    setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
  }

  const hasActiveFilters =
    debouncedSearch !== "" ||
    selectedCategory !== "all" ||
    selectedSize !== null ||
    selectedColor !== null ||
    selectedTag !== null ||
    minPrice !== "" ||
    maxPrice !== "" ||
    inStockOnly

  return (
    <div className="space-y-8">
      
      {/* 1. Top Search Header */}
      <div className="max-w-3xl mx-auto text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
          <Sparkles className="w-3.5 h-3.5" /> Instant Search &amp; Discovery
        </div>
        <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Find Your Perfect Fit
        </h2>

        {/* Global Search Bar */}
        <div className="relative pt-2">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by designer, dress title, fabric (e.g. Gucci, Velvet, Gala)..."
            className="h-14 pl-12 pr-10 text-base rounded-2xl shadow-lg border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md focus-visible:ring-primary"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Main Layout: Sidebar Filters (Desktop) + Product Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
        
        {/* Filter Toggle (Mobile) */}
        <div className="lg:hidden flex items-center justify-between col-span-12">
          <Button
            variant="outline"
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="rounded-full gap-2 text-xs"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters {hasActiveFilters && "(Active)"}
          </Button>

          <Select value={sortBy} onValueChange={(val: any) => { if (val) setSortBy(val) }}>
            <SelectTrigger className="w-[160px] h-9 text-xs rounded-full">
              <SelectValue>
                {sortBy === "Relevance" && "Relevance"}
                {sortBy === "Newest" && "Newest"}
                {sortBy === "PriceAsc" && "Price: Low to High"}
                {sortBy === "PriceDesc" && "Price: High to Low"}
                {sortBy === "Name" && "Name"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Relevance">Relevance</SelectItem>
              <SelectItem value="Newest">Newest</SelectItem>
              <SelectItem value="PriceAsc">Price: Low to High</SelectItem>
              <SelectItem value="PriceDesc">Price: High to Low</SelectItem>
              <SelectItem value="Name">Name</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* ========================================== */}
        {/* Filter Sidebar (Desktop + Mobile Collapsible) */}
        {/* ========================================== */}
        <aside className={`lg:col-span-3 space-y-6 ${showMobileFilters ? "block" : "hidden lg:block"} bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm`}>
          
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-sm tracking-wide uppercase text-slate-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-primary" /> Filters
            </h3>
            {hasActiveFilters && (
              <button
                onClick={handleClearAll}
                className="text-xs text-primary font-semibold hover:underline flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            )}
          </div>

          {/* Filter A: Category */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Category</label>
            <Select
              value={selectedCategory}
              onValueChange={(val) => {
                if (val) {
                  setSelectedCategory(val)
                  setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
                }
              }}
            >
              <SelectTrigger className="h-10 text-xs">
                <SelectValue placeholder="All Categories">
                  {selectedCategory === "all"
                    ? "All Categories"
                    : categories.find((c) => c.id === selectedCategory)?.name}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filter B: Sizes */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Size</label>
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
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      isSelected
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-slate-900 dark:border-white shadow-sm"
                        : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {size}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Filter C: Color */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Color</label>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_COLORS.map((color) => {
                const isSelected = selectedColor === color
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => {
                      setSelectedColor(isSelected ? null : color)
                      setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all ${
                      isSelected
                        ? "bg-primary text-white border-primary shadow-sm"
                        : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {color}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Filter D: Popular Tags */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Occasion / Tags</label>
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
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border flex items-center gap-1 transition-all ${
                      isSelected
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-slate-900 dark:border-white shadow-sm"
                        : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <TagIcon className="w-3 h-3" /> #{tag}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Filter E: Price Range ($/day) */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Price/Day ($)</label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value)
                  setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
                }}
                className="h-9 text-xs"
              />
              <span className="text-muted-foreground text-xs">-</span>
              <Input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value)
                  setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
                }}
                className="h-9 text-xs"
              />
            </div>
          </div>

          {/* Filter F: In-Stock Only Toggle */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="flex items-center gap-2.5 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked)
                  setPagedData((prev) => ({ ...prev, pageNumber: 1 }))
                }}
                className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary"
              />
              <span>In-Stock Items Only</span>
            </label>
          </div>

        </aside>

        {/* ========================================== */}
        {/* Results Column */}
        {/* ========================================== */}
        <section className="lg:col-span-9 space-y-6">
          
          {/* Active Filters Bar & Desktop Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
            <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Found <span className="text-primary font-bold">{pagedData.totalCount}</span> rental items
            </div>

            {/* Desktop Sort Dropdown */}
            <div className="hidden lg:flex items-center gap-3">
              <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
              </span>
              <Select value={sortBy} onValueChange={(val: any) => { if (val) setSortBy(val) }}>
                <SelectTrigger className="w-[180px] h-9 text-xs rounded-full">
                  <SelectValue>
                    {sortBy === "Relevance" && "Relevance"}
                    {sortBy === "Newest" && "Newest Arrivals"}
                    {sortBy === "PriceAsc" && "Price: Low to High"}
                    {sortBy === "PriceDesc" && "Price: High to Low"}
                    {sortBy === "Name" && "Name (A-Z)"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Relevance">Relevance</SelectItem>
                  <SelectItem value="Newest">Newest Arrivals</SelectItem>
                  <SelectItem value="PriceAsc">Price: Low to High</SelectItem>
                  <SelectItem value="PriceDesc">Price: High to Low</SelectItem>
                  <SelectItem value="Name">Name (A-Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filter Chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground font-semibold">Active:</span>

              {debouncedSearch && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-slate-100 dark:bg-slate-800">
                  Keyword: "{debouncedSearch}"
                  <button onClick={() => setSearchTerm("")}><X className="w-3 h-3" /></button>
                </span>
              )}

              {selectedCategory !== "all" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-slate-100 dark:bg-slate-800">
                  Category: {categories.find((c) => c.id === selectedCategory)?.name}
                  <button onClick={() => setSelectedCategory("all")}><X className="w-3 h-3" /></button>
                </span>
              )}

              {selectedSize && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-slate-100 dark:bg-slate-800">
                  Size: {selectedSize}
                  <button onClick={() => setSelectedSize(null)}><X className="w-3 h-3" /></button>
                </span>
              )}

              {selectedColor && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-slate-100 dark:bg-slate-800">
                  Color: {selectedColor}
                  <button onClick={() => setSelectedColor(null)}><X className="w-3 h-3" /></button>
                </span>
              )}

              {selectedTag && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-slate-100 dark:bg-slate-800">
                  #{selectedTag}
                  <button onClick={() => setSelectedTag(null)}><X className="w-3 h-3" /></button>
                </span>
              )}

              {inStockOnly && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  <Check className="w-3 h-3" /> In Stock Only
                  <button onClick={() => setInStockOnly(false)}><X className="w-3 h-3" /></button>
                </span>
              )}

              <button
                onClick={handleClearAll}
                className="text-xs text-muted-foreground hover:text-destructive underline ml-2"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Product Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="rounded-2xl bg-slate-100 dark:bg-slate-900 h-[420px] animate-pulse" />
              ))}
            </div>
          ) : pagedData.items.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {pagedData.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="text-center py-20 bg-white/50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 space-y-4">
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-muted-foreground">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">No matches found</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                Try adjusting your search keywords, clearing some filters, or removing the size/color constraint.
              </p>
              <Button onClick={handleClearAll} variant="outline" className="rounded-full">
                Reset All Filters
              </Button>
            </div>
          )}

          {/* Pagination Controls */}
          {pagedData.totalPages > 1 && (
            <div className="flex items-center justify-between pt-8 border-t border-slate-200/80 dark:border-slate-800">
              <div className="text-xs text-muted-foreground">
                Page <span className="font-semibold text-foreground">{pagedData.pageNumber}</span> of{" "}
                <span className="font-semibold text-foreground">{pagedData.totalPages}</span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagedData.hasPreviousPage}
                  onClick={() => setPagedData((prev) => ({ ...prev, pageNumber: prev.pageNumber - 1 }))}
                  className="rounded-full gap-1 text-xs"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </Button>

                <Button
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

    </div>
  )
}
