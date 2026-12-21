import { useEffect, useState } from "react"
import {
  X,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Store,
  Eye,
  EyeOff,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/context/authUtils"

interface SignInModalProps {
  isOpen: boolean
  onClose: () => void
  onOpenPartnerPortal: () => void
}

export default function SignInModal({
  isOpen,
  onClose,
  onOpenPartnerPortal,
}: SignInModalProps) {
  const { login, registerCustomer } = useAuth()

  const [mode, setMode] = useState<"signin" | "signup">("signin")
  const [fullName, setFullName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
        return
      }

      if (e.key === "Backspace") {
        const target = e.target as HTMLElement | null
        const tag = target?.tagName
        const isEditable =
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          Boolean(target?.isContentEditable)
        if (!isEditable) {
          e.preventDefault()
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const resetFields = () => {
    setErrorMessage(null)
    setDone(false)
    setShowPassword(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    setIsSubmitting(true)

    try {
      if (mode === "signin") {
        await login({ email: email.trim(), password })
      } else {
        await registerCustomer({
          fullName: fullName.trim(),
          phoneNumber: phoneNumber.trim(),
          email: email.trim(),
          password,
        })
      }
      setDone(true)
      setTimeout(() => {
        setDone(false)
        setPassword("")
        setShowPassword(false)
        onClose()
      }, 700)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication failed."
      setErrorMessage(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-in fade-in duration-200"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl bg-card border border-border p-8 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground"
        >
          <X className="w-4 h-4" />
        </button>

        {done ? (
          <div className="py-10 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-sage mx-auto" />
            <h3 className="font-serif text-2xl font-semibold text-foreground">
              Welcome to RentMyFit
            </h3>
            <p className="text-xs text-muted-foreground">
              Your account is signed in and ready to rent.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-1.5 text-center">
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold text-rose-editorial">
                <Sparkles className="w-3 h-3" /> Customer Account
              </span>
              <h2 className="font-serif text-3xl font-semibold text-foreground">
                {mode === "signin" ? "Welcome Back" : "Join to Rent"}
              </h2>
              <p className="text-xs text-muted-foreground">
                Sign in to reserve outfits, save favorites, and proceed to checkout.
              </p>
            </div>

            <div className="grid grid-cols-2 p-1 rounded-full bg-secondary text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode("signin")
                  resetFields()
                }}
                className={`py-2 rounded-full transition-all ${
                  mode === "signin"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup")
                  resetFields()
                }}
                className={`py-2 rounded-full transition-all ${
                  mode === "signup"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground"
                }`}
              >
                Create Account
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-2 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "signup" && (
                <>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Full Name
                    </label>
                    <Input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ayesha Khan"
                      className="h-11 rounded-xl"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Mobile / WhatsApp Number
                    </label>
                    <Input
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+92 300 1234567"
                      className="h-11 rounded-xl"
                    />
                  </div>
                </>
              )}

              <div className="space-y-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Email Address
                </label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ayesha@example.pk"
                  className="h-11 rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Password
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

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 rounded-full text-xs font-semibold"
              >
                {isSubmitting
                  ? "Please wait..."
                  : mode === "signin"
                    ? "Sign In"
                    : "Create Shopper Account"}
              </Button>
            </form>

            <div className="pt-3 border-t border-border text-center">
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onOpenPartnerPortal()
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-rose-editorial transition-colors"
              >
                <Store className="w-3.5 h-3.5" />
                Representing a clothing brand or store?{" "}
                <span className="underline font-semibold text-foreground">
                  Partner Portal
                </span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
