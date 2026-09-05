import { useState } from "react"
import UploadProductForm from "./components/UploadProductForm"
import ProductCatalog from "./components/ProductCatalog"
import CategoryManager from "./components/CategoryManager"
import InventoryAdjustModal from "./components/InventoryAdjustModal"
import { Sparkles, ShoppingBag, Compass, PlusCircle, FolderTree, Boxes } from "lucide-react"

function App() {
  const [activeTab, setActiveTab] = useState<"explore" | "list-item" | "categories">("explore")
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans selection:bg-primary/20">
      
      {/* Dynamic Background Mesh */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute top-[20%] -right-[10%] w-[40%] h-[40%] rounded-full bg-emerald-500/5 blur-[120px]" />
        <div className="absolute -bottom-[20%] left-[20%] w-[60%] h-[60%] rounded-full bg-blue-500/5 blur-[120px]" />
      </div>

      {/* Glass Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl supports-[backdrop-filter]:bg-white/70">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div 
            onClick={() => setActiveTab("explore")}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-md group-hover:shadow-primary/25 transition-all">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">
              RentMyFit
            </span>
          </div>
          
          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1.5 sm:gap-3 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveTab("explore")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all ${
                activeTab === "explore"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Compass className="w-4 h-4" /> Explore
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("categories")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all ${
                activeTab === "categories"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <FolderTree className="w-4 h-4" /> Categories
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("list-item")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all ${
                activeTab === "list-item"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <PlusCircle className="w-4 h-4" /> List Item
            </button>
          </nav>
          
          {/* Quick Actions */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsInventoryModalOpen(true)}
              className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Boxes className="w-3.5 h-3.5 text-primary" /> Adjust Stock
            </button>

            <button className="bg-primary text-primary-foreground text-xs font-semibold px-4 py-2 rounded-full shadow-sm hover:shadow-primary/25 transition-all hidden md:block">
              Sign In
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-10 md:py-16 relative z-10">
        {activeTab === "explore" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <ProductCatalog />
          </div>
        )}

        {activeTab === "categories" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <CategoryManager />
          </div>
        )}

        {activeTab === "list-item" && (
          <div className="flex flex-col items-center justify-center space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-4 max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Earn up to $500/month sharing your wardrobe</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Your closet is an <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-500">asset.</span>
              </h1>
            </div>

            <div className="w-full">
              <UploadProductForm />
            </div>
          </div>
        )}
      </main>

      {/* Quick Inventory Adjustment Modal */}
      <InventoryAdjustModal
        isOpen={isInventoryModalOpen}
        onClose={() => setIsInventoryModalOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-200/50 dark:border-slate-800/50 py-8 relative z-10 bg-white/40 dark:bg-slate-950/40">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© 2026 RentMyFit. Built with .NET 8 &amp; React.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Help</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
