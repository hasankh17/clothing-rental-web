import { useState } from "react";
import {
  X,
  ShoppingBag,
  Heart,
  Trash2,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Calendar,
  Tag,
} from "lucide-react";
import { useCart, calculateItemRentalPrice } from "@/context/cartUtils";
import { useAuth } from "@/context/authUtils";
import { formatPkr } from "@/lib/format";
import { getFullImageUrl } from "@/utils/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CartDrawerProps {
  onSelectProduct: (productId: string) => void;
  onBrowseCloset: () => void;
  onRequireSignIn: () => void;
}

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop";

export default function CartDrawer({
  onSelectProduct,
  onBrowseCloset,
  onRequireSignIn,
}: CartDrawerProps) {
  const { isAuthenticated } = useAuth();
  const {
    bagItems,
    savedItems,
    isDrawerOpen,
    drawerTab,
    bagCount,
    savedCount,
    estimatedSubtotal,
    totalRetailValue,
    totalSavings,
    closeDrawer,
    setDrawerTab,
    removeFromBag,
    updateBagItemDays,
    clearBag,
    toggleSaved,
  } = useCart();

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [checkoutComplete, setCheckoutComplete] = useState(false);

  if (!isDrawerOpen) return null;

  const discountAmount =
    appliedPromo === "WELCOME20" ? Math.round(estimatedSubtotal * 0.2) : 0;
  const finalTotal = Math.max(0, estimatedSubtotal - discountAmount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === "WELCOME20") {
      setAppliedPromo(code);
      setPromoError(null);
    } else {
      setPromoError("Try code WELCOME20 for 20% off your first rental.");
    }
  };

  const handleConfirmBox = () => {
    if (!isAuthenticated) {
      closeDrawer();
      onRequireSignIn();
      return;
    }
    setCheckoutComplete(true);
    setTimeout(() => {
      clearBag();
      setAppliedPromo(null);
      setPromoInput("");
    }, 300);
  };

  const handleClose = () => {
    setCheckoutComplete(false);
    closeDrawer();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={handleClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md h-full bg-background border-l border-border shadow-2xl flex flex-col animate-in slide-in-from-right duration-300"
      >
        {/* Top Header */}
        <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-card">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-rose-editorial">
              Your Curated Edit
            </p>
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              {drawerTab === "bag" ? "Rental Bag" : "Saved Closet"}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close drawer"
            className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Switcher Tabs */}
        <div className="px-6 pt-4 pb-3 border-b border-border bg-card/60 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setCheckoutComplete(false);
              setDrawerTab("bag");
            }}
            className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              drawerTab === "bag"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Rental Bag ({bagCount})
          </button>

          <button
            type="button"
            onClick={() => {
              setCheckoutComplete(false);
              setDrawerTab("saved");
            }}
            className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              drawerTab === "saved"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            Saved ({savedCount})
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {drawerTab === "bag" ? (
            checkoutComplete ? (
              <div className="py-12 text-center space-y-5 animate-in fade-in zoom-in-95 duration-300">
                <div className="w-16 h-16 rounded-full bg-sage/15 text-sage flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-rose-editorial">
                    Reservation Confirmed
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-foreground">
                    Your box is being prepared
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">
                    Every piece is freshly dry-cleaned, pressed, and dispatched
                    in a protective garment bag with scheduled rider pickup.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onBrowseCloset();
                  }}
                  className="rounded-full px-6"
                >
                  Continue Exploring
                </Button>
              </div>
            ) : bagItems.length === 0 ? (
              <div className="py-14 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-serif text-xl font-semibold text-foreground">
                    Your rental bag is empty
                  </h3>
                  <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
                    Select any designer piece from the closet, pick your dates &
                    size, and add it to your box.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onBrowseCloset();
                  }}
                  className="rounded-full px-6 text-xs"
                >
                  Browse the Closet <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            ) : (
              <>
                {/* Savings Banner */}
                {totalSavings > 0 && (
                  <div className="p-3.5 rounded-2xl bg-blush border border-rose-editorial/20 flex items-center gap-3">
                    <Sparkles className="w-4 h-4 text-rose-editorial shrink-0" />
                    <p className="text-xs text-foreground">
                      You&apos;re saving{" "}
                      <span className="font-bold text-rose-editorial">
                        {formatPkr(totalSavings)}
                      </span>{" "}
                      compared to {formatPkr(totalRetailValue)} retail!
                    </p>
                  </div>
                )}

                {/* Items */}
                <div className="space-y-3.5">
                  {bagItems.map((item) => {
                    const price = calculateItemRentalPrice(
                      item.dailyRate,
                      item.weeklyRate,
                      item.rentalDays
                    );
                    return (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-2xl bg-card border border-border flex gap-3.5 shadow-xs"
                      >
                        <img
                          src={
                            item.imageUrl
                              ? getFullImageUrl(item.imageUrl)
                              : FALLBACK_IMAGE
                          }
                          alt={item.name}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                          }}
                          className="w-20 h-28 object-cover rounded-xl bg-secondary shrink-0 cursor-pointer"
                          onClick={() => {
                            handleClose();
                            onSelectProduct(item.productId);
                          }}
                        />

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-[10px] uppercase tracking-wider font-semibold text-rose-editorial truncate">
                                {item.brand}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeFromBag(item.id)}
                                aria-label={`Remove ${item.name}`}
                                className="text-muted-foreground hover:text-destructive transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <h4
                              onClick={() => {
                                handleClose();
                                onSelectProduct(item.productId);
                              }}
                              className="text-sm font-semibold text-foreground truncate cursor-pointer hover:text-rose-editorial transition-colors"
                            >
                              {item.name}
                            </h4>

                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              Size {item.size} · {item.color}
                            </p>

                            <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-1">
                              <Calendar className="w-3 h-3" /> Starts {item.startDate}
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-2 mt-2 border-t border-border/70">
                            <div className="flex items-center gap-1">
                              {[3, 7, 14].map((days) => (
                                <button
                                  key={days}
                                  type="button"
                                  onClick={() => updateBagItemDays(item.id, days)}
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-colors ${
                                    item.rentalDays === days
                                      ? "bg-primary text-primary-foreground"
                                      : "bg-secondary text-muted-foreground hover:text-foreground"
                                  }`}
                                >
                                  {days}d
                                </button>
                              ))}
                            </div>
                            <span className="text-sm font-bold text-foreground">
                              {formatPkr(price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Promo Code */}
                <form onSubmit={handleApplyPromo} className="space-y-1.5 pt-2">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Promo code (e.g. WELCOME20)"
                        className="h-9 pl-8 text-xs rounded-full bg-card"
                      />
                    </div>
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-full px-4 text-xs"
                    >
                      Apply
                    </Button>
                  </div>
                  {appliedPromo && (
                    <p className="text-[11px] text-sage font-medium">
                      Code {appliedPromo} applied — saving {formatPkr(discountAmount)}!
                    </p>
                  )}
                  {promoError && (
                    <p className="text-[11px] text-rose-editorial">{promoError}</p>
                  )}
                </form>
              </>
            )
          ) : savedItems.length === 0 ? (
            <div className="py-14 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
                <Heart className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-serif text-xl font-semibold text-foreground">
                  No saved looks yet
                </h3>
                <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
                  Tap the heart icon on any item to build your personal dream
                  closet for upcoming events.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => {
                  handleClose();
                  onBrowseCloset();
                }}
                className="rounded-full px-6 text-xs"
              >
                Discover Styles
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {savedItems.map((product) => (
                <div
                  key={product.id}
                  className="p-3 rounded-2xl bg-card border border-border flex items-center gap-3.5"
                >
                  <img
                    src={
                      product.primaryImageUrl
                        ? getFullImageUrl(product.primaryImageUrl)
                        : FALLBACK_IMAGE
                    }
                    alt={product.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                    }}
                    className="w-16 h-22 object-cover rounded-xl bg-secondary shrink-0 cursor-pointer"
                    onClick={() => {
                      handleClose();
                      onSelectProduct(product.id);
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-rose-editorial">
                      {product.brand}
                    </span>
                    <h4
                      onClick={() => {
                        handleClose();
                        onSelectProduct(product.id);
                      }}
                      className="text-sm font-semibold text-foreground truncate cursor-pointer hover:text-rose-editorial"
                    >
                      {product.name}
                    </h4>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-xs font-bold text-foreground">
                        {formatPkr(product.rentalPriceDaily)}/day
                      </span>
                      <span className="text-[11px] text-muted-foreground line-through">
                        {formatPkr(product.retailPrice)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => {
                          handleClose();
                          onSelectProduct(product.id);
                        }}
                        className="text-[11px] font-semibold px-3 py-1 rounded-full bg-primary text-primary-foreground hover:opacity-90"
                      >
                        Select Size & Rent
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaved(product)}
                        className="text-[11px] text-muted-foreground hover:text-destructive"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Summary (when bag has items) */}
        {drawerTab === "bag" && bagItems.length > 0 && !checkoutComplete && (
          <div className="p-6 border-t border-border bg-card space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping &amp; Dry Cleaning</span>
                <span className="font-semibold text-sage">Complimentary</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-sage font-medium">
                  <span>Promo ({appliedPromo})</span>
                  <span>-{formatPkr(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-foreground pt-2 border-t border-border">
                <span>Estimated Total</span>
                <span>{formatPkr(finalTotal)}</span>
              </div>
            </div>

            <Button
              type="button"
              onClick={handleConfirmBox}
              className="w-full h-12 rounded-full text-sm font-semibold shadow-md"
            >
              {isAuthenticated
                ? `Proceed to Checkout · ${formatPkr(finalTotal)}`
                : `Sign In to Checkout · ${formatPkr(finalTotal)}`}
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="w-3.5 h-3.5 text-sage" />
              <span>Cash on Delivery &amp; Cards · Minor wear protection free</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
