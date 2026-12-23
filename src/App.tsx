import { useState } from "react"
import {
  Sparkles,
  ShoppingBag,
  Heart,
  Menu,
  X,
  ChevronDown,
  Boxes,
  FolderTree,
  PlusCircle,
  User,
  Search,
  ShieldCheck,
  Store,
  LogOut,
  Package,
  PackageCheck,
  Tag,
} from "lucide-react"

import { useCart } from "./context/cartUtils"
import { useAuth } from "./context/authUtils"
import BrandLogo from "./components/BrandLogo"
import HomePage from "./components/HomePage"
import ProductCatalog from "./components/ProductCatalog"
import HowItWorksPage from "./components/HowItWorksPage"
import PlansPage from "./components/PlansPage"
import MyRentalsPage from "./components/MyRentalsPage"
import VendorRentalsPage from "./components/VendorRentalsPage"
import PartnerPortalPage from "./components/PartnerPortalPage"
import VendorApprovals from "./components/VendorApprovals"
import PromoCodeManager from "./components/PromoCodeManager"
import UploadProductForm from "./components/UploadProductForm"
import CategoryManager from "./components/CategoryManager"
import InventoryAdjustModal from "./components/InventoryAdjustModal"
import CartDrawer from "./components/CartDrawer"
import ProductDetailModal from "./components/ProductDetailModal"
import SignInModal from "./components/SignInModal"

type PageRoute =
  | "home"
  | "browse"
  | "how-it-works"
  | "plans"
  | "my-rentals"
  | "partner"
  | "list-item"
  | "store-rentals"
  | "categories"
  | "vendors"
  | "promos"

function App() {
  const { bagCount, savedCount, openDrawer } = useCart()
  const { user, isAuthenticated, isAdmin, canAccessStudio, logout } = useAuth()

  const [activePage, setActivePage] = useState<PageRoute>("home")
  const [browseCategoryId, setBrowseCategoryId] = useState<string>("all")
  const [browseTag, setBrowseTag] = useState<string | null>(null)
  const [browseSearch, setBrowseSearch] = useState<string>("")
  const [browseKey, setBrowseKey] = useState(0)

  const [showAnnouncement, setShowAnnouncement] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [studioMenuOpen, setStudioMenuOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false)
  const [isSignInOpen, setIsSignInOpen] = useState(false)
  const [drawerProductId, setDrawerProductId] = useState<string | null>(null)

  const navigateTo = (page: PageRoute) => {
    setActivePage(page)
    setMobileMenuOpen(false)
    setStudioMenuOpen(false)
    setAccountMenuOpen(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const navigateToBrowse = (options?: {
    categoryId?: string
    tag?: string | null
    search?: string
  }) => {
    setBrowseCategoryId(options?.categoryId ?? "all")
    setBrowseTag(options?.tag ?? null)
    setBrowseSearch(options?.search ?? "")
    setBrowseKey((k) => k + 1)
    navigateTo("browse")
  }

  const isStudioPage =
    activePage === "list-item" ||
    activePage === "store-rentals" ||
    activePage === "categories" ||
    activePage === "vendors" ||
    activePage === "promos" ||
    activePage === "partner"

  const firstName = user?.fullName?.split(" ")[0] || "Account"

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans selection:bg-rose-editorial/20">
      {/* Top Announcement Bar */}
      {showAnnouncement && (
        <div className="bg-primary text-primary-foreground text-[11px] sm:text-xs py-2 px-4 relative z-50">
          <div className="container mx-auto flex items-center justify-center text-center pr-6">
            <p className="tracking-wide">
              <span className="font-semibold text-[#E89A90]">
                Free Delivery in Lahore, Karachi &amp; Islamabad
              </span>{" "}
              · Complimentary Dry Cleaning ·{" "}
              <button
                type="button"
                onClick={() => navigateToBrowse()}
                className="underline underline-offset-4 hover:text-[#E89A90] transition-colors font-medium"
              >
                Use code WELCOME20 for 20% off
              </button>
            </p>
            <button
              type="button"
              onClick={() => setShowAnnouncement(false)}
              aria-label="Dismiss announcement"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-foreground/60 hover:text-primary-foreground"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Editorial Sticky Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/88 backdrop-blur-xl supports-[backdrop-filter]:bg-background/80">
        <div className="container mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden w-9 h-9 rounded-full border border-border bg-card flex items-center justify-center text-foreground"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => navigateTo("home")}
              className="flex items-center gap-2.5 group text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-blush/80 border border-rose-editorial/20 text-foreground flex items-center justify-center shadow-2xs group-hover:border-rose-editorial/50 transition-colors">
                <BrandLogo size={28} />
              </div>
              <div>
                <span className="font-serif font-semibold text-2xl tracking-tight text-foreground block leading-none">
                  RentMyFit
                </span>
                <span className="text-[9px] uppercase tracking-[0.26em] text-muted-foreground hidden sm:block mt-0.5">
                  Pakistan Couture Closet
                </span>
              </div>
            </button>
          </div>

          {/* Center: Desktop Navigation (Shopper Focused; Studio ONLY for Verified Vendors / Admins) */}
          <nav className="hidden lg:flex items-center gap-1 text-xs font-semibold tracking-wide">
            {[
              { id: "home" as const, label: "Home" },
              { id: "browse" as const, label: "Browse Closet" },
              { id: "how-it-works" as const, label: "How It Works" },
              { id: "plans" as const, label: "Plans & Pricing" },
              ...(isAuthenticated
                ? [{ id: "my-rentals" as const, label: "My Rentals" }]
                : []),
            ].map((item) => {
              const active = activePage === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    item.id === "browse" ? navigateToBrowse() : navigateTo(item.id)
                  }
                  className={`px-4 py-2 rounded-full transition-all ${
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/70"
                  }`}
                >
                  {item.label}
                </button>
              )
            })}

            {/* Studio / Management Dropdown — visible ONLY to approved Vendors or Admin */}
            {canAccessStudio && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setStudioMenuOpen(!studioMenuOpen)}
                  className={`px-4 py-2 rounded-full flex items-center gap-1 transition-all ${
                    isStudioPage
                      ? "bg-blush text-rose-editorial border border-rose-editorial/25"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/70"
                  }`}
                >
                  {isAdmin ? "Admin Studio" : "Brand Studio"}{" "}
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {studioMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setStudioMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-card border border-border shadow-xl p-2 z-40 space-y-1 animate-in fade-in zoom-in-95 duration-150">
                      <button
                        type="button"
                        onClick={() => navigateTo("partner")}
                        className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium flex items-center gap-2.5 hover:bg-secondary transition-colors"
                      >
                        <Store className="w-4 h-4 text-rose-editorial" />
                        <div>
                          <div className="font-semibold text-foreground">Studio Overview</div>
                          <div className="text-[10px] text-muted-foreground">Store dashboard</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateTo("list-item")}
                        className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium flex items-center gap-2.5 hover:bg-secondary transition-colors"
                      >
                        <PlusCircle className="w-4 h-4 text-rose-editorial" />
                        <div>
                          <div className="font-semibold text-foreground">List an Item</div>
                          <div className="text-[10px] text-muted-foreground">Upload garments &amp; sizes</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateTo("store-rentals")}
                        className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium flex items-center gap-2.5 hover:bg-secondary transition-colors"
                      >
                        <PackageCheck className="w-4 h-4 text-rose-editorial" />
                        <div>
                          <div className="font-semibold text-foreground">Rental Returns</div>
                          <div className="text-[10px] text-muted-foreground">Confirm returned outfits</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setStudioMenuOpen(false)
                          setIsInventoryModalOpen(true)
                        }}
                        className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium flex items-center gap-2.5 hover:bg-secondary transition-colors"
                      >
                        <Boxes className="w-4 h-4 text-rose-editorial" />
                        <div>
                          <div className="font-semibold text-foreground">Adjust Stock</div>
                          <div className="text-[10px] text-muted-foreground">Update variant inventory</div>
                        </div>
                      </button>

                      {isAdmin && (
                        <>
                          <div className="my-1 border-t border-border" />
                          <button
                            type="button"
                            onClick={() => navigateTo("vendors")}
                            className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium flex items-center gap-2.5 hover:bg-secondary transition-colors"
                          >
                            <ShieldCheck className="w-4 h-4 text-rose-editorial" />
                            <div>
                              <div className="font-semibold text-foreground">Brand Approvals</div>
                              <div className="text-[10px] text-muted-foreground">Verify partner stores</div>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => navigateTo("categories")}
                            className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium flex items-center gap-2.5 hover:bg-secondary transition-colors"
                          >
                            <FolderTree className="w-4 h-4 text-rose-editorial" />
                            <div>
                              <div className="font-semibold text-foreground">Categories</div>
                              <div className="text-[10px] text-muted-foreground">Manage departments</div>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => navigateTo("promos")}
                            className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium flex items-center gap-2.5 hover:bg-secondary transition-colors"
                          >
                            <Tag className="w-4 h-4 text-rose-editorial" />
                            <div>
                              <div className="font-semibold text-foreground">Promo Codes</div>
                              <div className="text-[10px] text-muted-foreground">Create &amp; toggle discounts</div>
                            </div>
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </nav>

          {/* Right: Utility Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateToBrowse()}
              aria-label="Search closet"
              className="hidden sm:flex w-9 h-9 rounded-full border border-border bg-card items-center justify-center text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => openDrawer("saved")}
              aria-label="Open saved closet"
              className="relative w-9 h-9 rounded-full border border-border bg-card flex items-center justify-center text-foreground hover:border-rose-editorial/50 hover:text-rose-editorial transition-colors"
            >
              <Heart className="w-4 h-4" />
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-editorial text-white text-[10px] font-bold flex items-center justify-center">
                  {savedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => openDrawer("bag")}
              aria-label="Open rental bag"
              className="relative h-9 px-3.5 rounded-full border border-border bg-card flex items-center gap-1.5 text-xs font-semibold text-foreground hover:border-foreground/30 transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-rose-editorial" />
              <span className="hidden sm:inline">Bag</span>
              {bagCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                  {bagCount}
                </span>
              )}
            </button>

            {isAuthenticated ? (
              <div className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold shadow-xs hover:opacity-90 transition-opacity"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{firstName}</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-primary-foreground/15 text-[9px] uppercase tracking-wider">
                    {user?.role}
                  </span>
                </button>

                {accountMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setAccountMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-card border border-border shadow-xl p-2 z-40 space-y-1 animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-3 py-2 border-b border-border">
                        <div className="text-xs font-semibold text-foreground truncate">
                          {user?.fullName}
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate">
                          {user?.email}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigateTo("my-rentals")}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium flex items-center gap-2 hover:bg-secondary transition-colors"
                      >
                        <Package className="w-3.5 h-3.5 text-rose-editorial" />
                        <span>My Rentals</span>
                      </button>

                      {(user?.role === "Vendor" || isAdmin) && (
                        <button
                          type="button"
                          onClick={() => navigateTo("partner")}
                          className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium flex items-center gap-2 hover:bg-secondary transition-colors"
                        >
                          <Store className="w-3.5 h-3.5 text-rose-editorial" />
                          <span>Brand Studio Portal</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false)
                          logout()
                          if (isStudioPage) navigateTo("home")
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium flex items-center gap-2 text-destructive hover:bg-destructive/10 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsSignInOpen(true)}
                className="hidden md:inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-primary text-primary-foreground text-xs font-semibold shadow-xs hover:opacity-90 transition-opacity"
              >
                <User className="w-3.5 h-3.5" />
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-border bg-card px-4 py-4 space-y-2 animate-in slide-in-from-top-2 duration-200">
            {[
              { id: "home" as const, label: "Home" },
              { id: "browse" as const, label: "Browse Closet" },
              { id: "how-it-works" as const, label: "How It Works" },
              { id: "plans" as const, label: "Plans & Pricing" },
              ...(isAuthenticated
                ? [{ id: "my-rentals" as const, label: "My Rentals" }]
                : []),
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  item.id === "browse" ? navigateToBrowse() : navigateTo(item.id)
                }
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  activePage === item.id
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-secondary"
                }`}
              >
                {item.label}
              </button>
            ))}

            {canAccessStudio && (
              <div className="pt-2 border-t border-border space-y-1">
                <button
                  type="button"
                  onClick={() => navigateTo("list-item")}
                  className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground hover:bg-secondary"
                >
                  Studio · List an Item
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("store-rentals")}
                  className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground hover:bg-secondary"
                >
                  Studio · Rental Returns
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    setIsInventoryModalOpen(true)
                  }}
                  className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground hover:bg-secondary"
                >
                  Studio · Adjust Stock
                </button>
                {isAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => navigateTo("vendors")}
                      className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground hover:bg-secondary"
                    >
                      Admin · Brand Approvals
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo("categories")}
                      className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground hover:bg-secondary"
                    >
                      Admin · Categories
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo("promos")}
                      className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground hover:bg-secondary"
                    >
                      Admin · Promo Codes
                    </button>
                  </>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-border flex gap-2">
              <button
                type="button"
                onClick={() => navigateTo("partner")}
                className="flex-1 py-2.5 px-3 rounded-xl border border-border text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Store className="w-3.5 h-3.5 text-rose-editorial" /> Brand Portal
              </button>

              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    logout()
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-secondary text-foreground text-xs font-semibold"
                >
                  Sign Out ({firstName})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    setIsSignInOpen(true)
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-primary text-primary-foreground text-xs font-semibold"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 sm:px-6 py-8 md:py-12">
        {activePage === "home" && (
          <div className="animate-in fade-in duration-300">
            <HomePage
              onNavigateBrowse={(opts) => navigateToBrowse(opts)}
              onNavigateHowItWorks={() => navigateTo("how-it-works")}
              onNavigatePlans={() => navigateTo("plans")}
              onNavigatePartner={() => navigateTo("partner")}
              canAccessStudio={canAccessStudio}
              onNavigateListItem={() => navigateTo("list-item")}
            />
          </div>
        )}

        {activePage === "browse" && (
          <div className="animate-in fade-in duration-300">
            <ProductCatalog
              key={browseKey}
              initialCategoryId={browseCategoryId}
              initialTag={browseTag}
              initialSearchTerm={browseSearch}
            />
          </div>
        )}

        {activePage === "how-it-works" && (
          <div className="animate-in fade-in duration-300">
            <HowItWorksPage
              onBrowseCloset={() => navigateToBrowse()}
              onViewPlans={() => navigateTo("plans")}
            />
          </div>
        )}

        {activePage === "plans" && (
          <div className="animate-in fade-in duration-300">
            <PlansPage
              onBrowseCloset={() => navigateToBrowse()}
              onOpenSignIn={() => setIsSignInOpen(true)}
            />
          </div>
        )}

        {activePage === "my-rentals" && (
          <div className="animate-in fade-in duration-300">
            <MyRentalsPage onBrowseCloset={() => navigateToBrowse()} />
          </div>
        )}

        {activePage === "partner" && (
          <div className="animate-in fade-in duration-300">
            <PartnerPortalPage
              onNavigateListItem={() => navigateTo("list-item")}
              onNavigateCategories={() => navigateTo("categories")}
              onNavigateVendors={() => navigateTo("vendors")}
              onNavigateStoreRentals={() => navigateTo("store-rentals")}
              onNavigatePromos={() => navigateTo("promos")}
              onOpenInventory={() => setIsInventoryModalOpen(true)}
              onBrowseCloset={() => navigateToBrowse()}
            />
          </div>
        )}

        {activePage === "store-rentals" && (
          <div className="animate-in fade-in duration-300">
            {canAccessStudio ? (
              <VendorRentalsPage />
            ) : (
              <PartnerPortalPage
                onNavigateListItem={() => navigateTo("list-item")}
                onNavigateCategories={() => navigateTo("categories")}
                onNavigateVendors={() => navigateTo("vendors")}
                onNavigateStoreRentals={() => navigateTo("store-rentals")}
                onNavigatePromos={() => navigateTo("promos")}
                onOpenInventory={() => setIsInventoryModalOpen(true)}
                onBrowseCloset={() => navigateToBrowse()}
              />
            )}
          </div>
        )}

        {activePage === "categories" && (
          <div className="animate-in fade-in duration-300">
            {isAdmin ? (
              <CategoryManager />
            ) : (
              <PartnerPortalPage
                onNavigateListItem={() => navigateTo("list-item")}
                onNavigateCategories={() => navigateTo("categories")}
                onNavigateVendors={() => navigateTo("vendors")}
                onNavigateStoreRentals={() => navigateTo("store-rentals")}
                onNavigatePromos={() => navigateTo("promos")}
                onOpenInventory={() => setIsInventoryModalOpen(true)}
                onBrowseCloset={() => navigateToBrowse()}
              />
            )}
          </div>
        )}

        {activePage === "vendors" && (
          <div className="animate-in fade-in duration-300">
            {isAdmin ? (
              <VendorApprovals />
            ) : (
              <PartnerPortalPage
                onNavigateListItem={() => navigateTo("list-item")}
                onNavigateCategories={() => navigateTo("categories")}
                onNavigateVendors={() => navigateTo("vendors")}
                onNavigateStoreRentals={() => navigateTo("store-rentals")}
                onNavigatePromos={() => navigateTo("promos")}
                onOpenInventory={() => setIsInventoryModalOpen(true)}
                onBrowseCloset={() => navigateToBrowse()}
              />
            )}
          </div>
        )}

        {activePage === "promos" && (
          <div className="animate-in fade-in duration-300">
            {isAdmin ? (
              <PromoCodeManager />
            ) : (
              <PartnerPortalPage
                onNavigateListItem={() => navigateTo("list-item")}
                onNavigateCategories={() => navigateTo("categories")}
                onNavigateVendors={() => navigateTo("vendors")}
                onNavigateStoreRentals={() => navigateTo("store-rentals")}
                onNavigatePromos={() => navigateTo("promos")}
                onOpenInventory={() => setIsInventoryModalOpen(true)}
                onBrowseCloset={() => navigateToBrowse()}
              />
            )}
          </div>
        )}

        {activePage === "list-item" && (
          <div className="animate-in fade-in duration-300">
            {canAccessStudio ? (
              <div className="flex flex-col items-center justify-center space-y-10">
                <div className="text-center space-y-3 max-w-2xl mx-auto">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blush text-rose-editorial border border-rose-editorial/20 text-[11px] uppercase tracking-[0.2em] font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    {isAdmin ? "Admin Catalog Upload" : user?.storeName || "Brand Studio"}
                  </div>
                  <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-foreground">
                    Publish a Designer{" "}
                    <span className="italic text-rose-editorial">Piece.</span>
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    List your Pakistani bridal, Mehndi, Walima, or luxury pret outfits with PKR pricing and variant sizes.
                  </p>
                </div>

                <div className="w-full">
                  <UploadProductForm />
                </div>
              </div>
            ) : (
              <PartnerPortalPage
                onNavigateListItem={() => navigateTo("list-item")}
                onNavigateCategories={() => navigateTo("categories")}
                onNavigateVendors={() => navigateTo("vendors")}
                onNavigateStoreRentals={() => navigateTo("store-rentals")}
                onNavigatePromos={() => navigateTo("promos")}
                onOpenInventory={() => setIsInventoryModalOpen(true)}
                onBrowseCloset={() => navigateToBrowse()}
              />
            )}
          </div>
        )}
      </main>

      {/* Editorial Multi-Column Footer */}
      <footer className="border-t border-border bg-card/80 mt-auto">
        <div className="container mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blush/80 border border-rose-editorial/20 text-foreground flex items-center justify-center">
                <BrandLogo size={24} />
              </div>
              <div className="font-serif text-2xl font-semibold text-foreground">
                RentMyFit
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-xs">
              Pakistan&apos;s curated designer clothing rental—made for Mehndi,
              Barat, Walima, Eid, and festive gatherings with Cash on Delivery and free dry cleaning.
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[11px] uppercase tracking-[0.18em] font-semibold text-foreground">
              The Closet
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <button type="button" onClick={() => navigateToBrowse()} className="hover:text-foreground">
                  Browse All Outfits
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateToBrowse({ tag: "Bridal" })} className="hover:text-foreground">
                  Barat &amp; Walima
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateToBrowse({ tag: "Mehndi" })} className="hover:text-foreground">
                  Mehndi &amp; Mayun
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateToBrowse({ tag: "Festive" })} className="hover:text-foreground">
                  Eid &amp; Festive Pret
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-[11px] uppercase tracking-[0.18em] font-semibold text-foreground">
              Membership &amp; Care
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <button type="button" onClick={() => navigateTo("how-it-works")} className="hover:text-foreground">
                  How RentMyFit Works
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo("plans")} className="hover:text-foreground">
                  Plans &amp; Pricing
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openDrawer("bag")} className="hover:text-foreground">
                  View Rental Bag
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openDrawer("saved")} className="hover:text-foreground">
                  Saved Closet
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-[11px] uppercase tracking-[0.18em] font-semibold text-foreground">
              For Brands &amp; Stores
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <button type="button" onClick={() => navigateTo("partner")} className="hover:text-foreground">
                  Brand Partner Portal
                </button>
              </li>
              {canAccessStudio && (
                <>
                  <li>
                    <button type="button" onClick={() => navigateTo("list-item")} className="hover:text-foreground">
                      List a Designer Item
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setIsInventoryModalOpen(true)} className="hover:text-foreground">
                      Adjust Variant Stock
                    </button>
                  </li>
                </>
              )}
              {isAdmin && (
                <>
                  <li>
                    <button type="button" onClick={() => navigateTo("vendors")} className="hover:text-foreground">
                      Approve Brand Stores
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => navigateTo("categories")} className="hover:text-foreground">
                      Manage Categories
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-border/70 py-5 px-4 sm:px-6">
          <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-muted-foreground">
            <p>© 2026 RentMyFit Pakistan · Circular Designer Couture.</p>
            <div className="flex gap-5">
              <button type="button" onClick={() => navigateTo("how-it-works")} className="hover:text-foreground">
                Dry Cleaning Policy
              </button>
              <button type="button" onClick={() => navigateTo("plans")} className="hover:text-foreground">
                Terms &amp; Coverage
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Global Drawers & Modals */}
      <CartDrawer
        onSelectProduct={(id) => setDrawerProductId(id)}
        onBrowseCloset={() => navigateToBrowse()}
        onRequireSignIn={() => setIsSignInOpen(true)}
        onOpenMyRentals={() => navigateTo("my-rentals")}
      />

      <ProductDetailModal
        productIdOrSlug={drawerProductId}
        onClose={() => setDrawerProductId(null)}
      />

      {canAccessStudio && (
        <InventoryAdjustModal
          isOpen={isInventoryModalOpen}
          onClose={() => setIsInventoryModalOpen(false)}
        />
      )}

      <SignInModal
        isOpen={isSignInOpen}
        onClose={() => setIsSignInOpen(false)}
        onOpenPartnerPortal={() => navigateTo("partner")}
      />
    </div>
  )
}

export default App
