import { useState } from "react"
import {
  Store,
  Sparkles,
  AlertCircle,
  Clock,
  CheckCircle2,
  PlusCircle,
  Boxes,
  FolderTree,
  ShieldCheck,
  RefreshCw,
  LogOut,
  Eye,
  EyeOff,
  PackageCheck,
  Tag,
} from "lucide-react"
import { useAuth } from "@/context/authUtils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface PartnerPortalPageProps {
  onNavigateListItem: () => void
  onNavigateCategories: () => void
  onNavigateVendors: () => void
  onNavigateStoreRentals: () => void
  onNavigatePromos: () => void
  onOpenInventory: () => void
  onBrowseCloset: () => void
}

export default function PartnerPortalPage({
  onNavigateListItem,
  onNavigateCategories,
  onNavigateVendors,
  onNavigateStoreRentals,
  onNavigatePromos,
  onOpenInventory,
  onBrowseCloset,
}: PartnerPortalPageProps) {
  const {
    user,
    isAuthenticated,
    isCustomer,
    isVendor,
    isAdmin,
    canAccessStudio,
    login,
    registerVendor,
    refreshProfile,
    logout,
  } = useAuth()

  const [mode, setMode] = useState<"login" | "apply">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [fullName, setFullName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [storeName, setStoreName] = useState("")
  const [city, setCity] = useState("Lahore")
  const [description, setDescription] = useState("")

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    setIsSubmitting(true)

    try {
      if (mode === "login") {
        await login({ email: email.trim(), password })
      } else {
        await registerVendor({
          fullName: fullName.trim(),
          email: email.trim(),
          phoneNumber: phoneNumber.trim(),
          password,
          storeName: storeName.trim(),
          city: city.trim(),
          description: description.trim() || undefined,
        })
      }
      setPassword("")
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication failed."
      setErrorMessage(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Case 1: Logged in as Customer (cannot upload personal items)
  if (isAuthenticated && isCustomer) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6 bg-card border border-border rounded-3xl p-8 sm:p-12 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-blush text-rose-editorial flex items-center justify-center mx-auto">
          <Store className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-rose-editorial">
            Brand &amp; Store Accounts Only
          </span>
          <h1 className="font-serif text-3xl font-semibold text-foreground">
            Store Partner Portal
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            You are currently signed in as a shopper (<strong>{user?.email}</strong>).
            Customer accounts can browse and rent outfits, while only verified
            clothing brands and boutiques can list inventory.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button type="button" onClick={onBrowseCloset} className="rounded-full px-6 text-xs">
            Continue Shopping
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={logout}
            className="rounded-full px-6 text-xs gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out to Use Brand Account
          </Button>
        </div>
      </div>
    )
  }

  // Case 2: Logged in as Pending Vendor
  if (isAuthenticated && isVendor && !user?.isStoreApproved) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6 bg-card border border-border rounded-3xl p-8 sm:p-12 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mx-auto">
          <Clock className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-amber-600">
            Pending Admin Verification
          </span>
          <h1 className="font-serif text-3xl font-semibold text-foreground">
            {user?.storeName || "Your Brand Store"} Is Under Review
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Thank you for registering as a brand partner on RentMyFit. Once the
            platform administrator verifies your boutique, you will be able to
            upload outfits and manage stock here.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button
            type="button"
            onClick={() => refreshProfile()}
            className="rounded-full px-6 text-xs gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Approval Status
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={logout}
            className="rounded-full px-6 text-xs"
          >
            Sign Out
          </Button>
        </div>
      </div>
    )
  }

  // Case 3: Logged in as Approved Vendor or SuperAdmin -> Brand Studio Hub
  if (isAuthenticated && canAccessStudio) {
    return (
      <div className="max-w-5xl mx-auto space-y-10">
        <div className="rounded-3xl bg-gradient-to-br from-blush via-card to-champagne border border-border p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card border border-rose-editorial/25 text-[11px] uppercase tracking-[0.18em] font-semibold text-rose-editorial">
              <CheckCircle2 className="w-3.5 h-3.5 text-sage" />
              {isAdmin ? "Platform SuperAdmin" : `Verified Store · ${user?.storeName}`}
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-foreground">
              {isAdmin ? "Admin & Operations Studio" : `${user?.storeName} Studio`}
            </h1>
            <p className="text-sm text-muted-foreground max-w-xl">
              {isAdmin
                ? "Manage global categories, approve partner clothing brands, publish outfits, and monitor variant inventory."
                : "Upload new couture pieces, set daily and weekly PKR rates, and adjust your store's available sizes."}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={logout}
            className="rounded-full text-xs gap-1.5 bg-card self-start sm:self-center"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <button
            type="button"
            onClick={onNavigateListItem}
            className="p-7 rounded-3xl bg-card border border-border hover:border-rose-editorial/50 text-left space-y-3 shadow-xs transition-all group"
          >
            <div className="w-11 h-11 rounded-2xl bg-blush text-rose-editorial flex items-center justify-center">
              <PlusCircle className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-foreground group-hover:text-rose-editorial transition-colors">
              Upload Rental Outfit
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Add a new dress, bridal pishwas, or formal piece with sizes, SKUs, PKR rates, and gallery photos.
            </p>
          </button>

          <button
            type="button"
            onClick={onNavigateStoreRentals}
            className="p-7 rounded-3xl bg-card border border-border hover:border-rose-editorial/50 text-left space-y-3 shadow-xs transition-all group"
          >
            <div className="w-11 h-11 rounded-2xl bg-blush text-rose-editorial flex items-center justify-center">
              <PackageCheck className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-foreground group-hover:text-rose-editorial transition-colors">
              Rental Orders &amp; Returns
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Track active customer rentals, inspect returned outfits, restore stock, and unlock customers for their next order.
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenInventory}
            className="p-7 rounded-3xl bg-card border border-border hover:border-rose-editorial/50 text-left space-y-3 shadow-xs transition-all group"
          >
            <div className="w-11 h-11 rounded-2xl bg-blush text-rose-editorial flex items-center justify-center">
              <Boxes className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-foreground group-hover:text-rose-editorial transition-colors">
              Adjust Variant Stock
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Restock quantities or log returned, dry-cleaning, or damaged items for your catalog.
            </p>
          </button>

          {isAdmin && (
            <>
              <button
                type="button"
                onClick={onNavigateVendors}
                className="p-7 rounded-3xl bg-card border border-border hover:border-rose-editorial/50 text-left space-y-3 shadow-xs transition-all group"
              >
                <div className="w-11 h-11 rounded-2xl bg-blush text-rose-editorial flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-foreground group-hover:text-rose-editorial transition-colors">
                  Brand Store Approvals
                </h2>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Review newly registered Pakistani clothing brands and approve or revoke their selling access.
                </p>
              </button>

              <button
                type="button"
                onClick={onNavigateCategories}
                className="p-7 rounded-3xl bg-card border border-border hover:border-rose-editorial/50 text-left space-y-3 shadow-xs transition-all group"
              >
                <div className="w-11 h-11 rounded-2xl bg-blush text-rose-editorial flex items-center justify-center">
                  <FolderTree className="w-5 h-5" />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-foreground group-hover:text-rose-editorial transition-colors">
                  Category Taxonomy
                </h2>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Manage storefront departments and subcategories across the platform.
                </p>
              </button>

              <button
                type="button"
                onClick={onNavigatePromos}
                className="p-7 rounded-3xl bg-card border border-border hover:border-rose-editorial/50 text-left space-y-3 shadow-xs transition-all group"
              >
                <div className="w-11 h-11 rounded-2xl bg-blush text-rose-editorial flex items-center justify-center">
                  <Tag className="w-5 h-5" />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-foreground group-hover:text-rose-editorial transition-colors">
                  Promo Codes
                </h2>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Create PKR or percentage discount codes and enable or disable active promotions.
                </p>
              </button>
            </>
          )}
        </div>
      </div>
    )
  }

  // Case 4: Logged out -> Brand Partner Sign In / Application Form
  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-5 pt-2">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blush border border-rose-editorial/20 text-[11px] uppercase tracking-[0.2em] font-semibold text-rose-editorial">
          <Sparkles className="w-3.5 h-3.5" /> For Pakistani Brands &amp; Boutiques
        </span>
        <h1 className="font-serif text-4xl font-semibold text-foreground leading-tight">
          Brand Partner &amp; Store Admin Portal
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Clothing brands and curated boutiques can apply for a verified store
          account to upload formal, bridal, and festive collections for rent
          across Pakistan.
        </p>

        <div className="p-4 rounded-2xl bg-secondary/70 border border-border space-y-1.5 text-xs">
          <div className="font-semibold text-foreground">Default Local Admin (Testing)</div>
          <div className="text-muted-foreground font-mono text-[11px]">
            Email: admin@rentmyfit.pk
          </div>
          <div className="text-muted-foreground font-mono text-[11px]">
            Password: Admin@123!
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 bg-card border border-border rounded-3xl p-8 shadow-lg space-y-6">
        <div className="grid grid-cols-2 p-1 rounded-full bg-secondary text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("login")
              setErrorMessage(null)
            }}
            className={`py-2.5 rounded-full transition-all ${
              mode === "login"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground"
            }`}
          >
            Brand / Admin Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("apply")
              setErrorMessage(null)
            }}
            className={`py-2.5 rounded-full transition-all ${
              mode === "apply"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground"
            }`}
          >
            Register Brand Store
          </button>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-2 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "apply" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Brand / Boutique Name *
                </label>
                <Input
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="e.g., Zardozi Studio Lahore"
                  className="h-11 rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  City *
                </label>
                <Input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lahore, Karachi, Islamabad"
                  className="h-11 rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Store Manager Name *
                </label>
                <Input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Sara Ahmed"
                  className="h-11 rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Business WhatsApp / Phone *
                </label>
                <Input
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+92 321 1234567"
                  className="h-11 rounded-xl"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Business Email *
            </label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="studio@yourbrand.pk"
              className="h-11 rounded-xl"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Password *
            </label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 rounded-xl pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {mode === "apply" && (
            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                About Your Collection (Optional)
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell us about your bridal, formal, or luxury pret line..."
                className="min-h-[80px] rounded-xl text-xs"
              />
            </div>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 rounded-full text-xs font-semibold"
          >
            {isSubmitting
              ? "Submitting..."
              : mode === "login"
                ? "Sign In to Studio"
                : "Submit Store Application"}
          </Button>
        </form>
      </div>
    </div>
  )
}
