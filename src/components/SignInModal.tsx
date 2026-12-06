import { useState } from "react"
import { X, Sparkles, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface SignInModalProps {
  isOpen: boolean
  onClose: () => void
  onAuthenticated: (userName: string) => void
}

export default function SignInModal({
  isOpen,
  onClose,
  onAuthenticated,
}: SignInModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [done, setDone] = useState(false)

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const displayName =
      name.trim() || email.split("@")[0] || "Closet Member"
    setDone(true)
    onAuthenticated(displayName)
    setTimeout(() => {
      setDone(false)
      onClose()
    }, 900)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl bg-card border border-border p-8 shadow-2xl space-y-6 animate-in zoom-in-95 duration-200"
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
              Your member closet is ready.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-1.5 text-center">
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold text-rose-editorial">
                <Sparkles className="w-3 h-3" /> Member Access
              </span>
              <h2 className="font-serif text-3xl font-semibold text-foreground">
                {mode === "signin" ? "Welcome Back" : "Join the Closet"}
              </h2>
              <p className="text-xs text-muted-foreground">
                Save looks, manage your rental bag, and unlock member passes.
              </p>
            </div>

            <div className="grid grid-cols-2 p-1 rounded-full bg-secondary text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMode("signin")}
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
                onClick={() => setMode("signup")}
                className={`py-2 rounded-full transition-all ${
                  mode === "signup"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground"
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Full Name
                  </label>
                  <Input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ayesha Khan"
                    className="h-11 rounded-xl"
                  />
                </div>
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
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 rounded-xl"
                />
              </div>

              <Button type="submit" className="w-full h-11 rounded-full text-xs font-semibold">
                {mode === "signin" ? "Sign In to Closet" : "Create Free Account"}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
