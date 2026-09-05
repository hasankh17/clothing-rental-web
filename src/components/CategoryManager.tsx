import { useState, useEffect } from "react"
import { 
  FolderPlus, 
  FolderTree, 
  Plus, 
  Edit3, 
  CheckCircle2, 
  AlertCircle, 
  X,
} from "lucide-react"

import { CategoryService } from "@/services/categoryServices"
import type { CategoryDto, CreateCategoryRequest, UpdateCategoryRequest } from "@/types/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function CategoryManager() {
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<CategoryDto | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form Fields
  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  const [parentId, setParentId] = useState<string>("none")
  const [description, setDescription] = useState("")
  const [image, setImage] = useState("")
  const [sortOrder, setSortOrder] = useState(1)
  const [isActive, setIsActive] = useState(true)

  // 1. Fetch all categories on mount
  const loadCategories = async () => {
    try {
      setIsLoading(true)
      const data = await CategoryService.getCategories(true) // include inactive for admin
      setCategories(data)
    } catch {
      setErrorMessage("Failed to load categories.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  // Auto-generate slug when typing name
  const handleNameChange = (val: string) => {
    setName(val)
    if (!editingCategory) {
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "")
      setSlug(generated)
    }
  }

  // Open modal for creating new category
  const handleOpenCreate = (parentGuid?: string) => {
    setEditingCategory(null)
    setName("")
    setSlug("")
    setParentId(parentGuid || "none")
    setDescription("")
    setImage("")
    setSortOrder(categories.length + 1)
    setIsActive(true)
    setErrorMessage(null)
    setIsModalOpen(true)
  }

  // Open modal for editing existing category
  const handleOpenEdit = (cat: CategoryDto) => {
    setEditingCategory(cat)
    setName(cat.name)
    setSlug(cat.slug)
    setParentId(cat.parentId || "none")
    setDescription(cat.description || "")
    setImage(cat.image || "")
    setSortOrder(cat.sortOrder)
    setIsActive(cat.isActive)
    setErrorMessage(null)
    setIsModalOpen(true)
  }

  // Submit Handler (Create or Update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setErrorMessage("Category name is required.")
      return
    }

    try {
      setIsSubmitting(true)
      setErrorMessage(null)

      const payload: CreateCategoryRequest = {
        name: name.trim(),
        slug: slug.trim() || undefined,
        parentId: parentId === "none" ? null : parentId,
        description: description.trim() || undefined,
        image: image.trim() || undefined,
        sortOrder: Number(sortOrder) || 1,
        isActive: isActive,
      }

      if (editingCategory) {
        await CategoryService.updateCategory(editingCategory.id, payload as UpdateCategoryRequest)
        setSuccessMessage(`Category "${name}" updated successfully!`)
      } else {
        await CategoryService.createCategory(payload)
        setSuccessMessage(`Category "${name}" created successfully!`)
      }

      setIsModalOpen(false)
      await loadCategories()
      setTimeout(() => setSuccessMessage(null), 4000)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save category."
      setErrorMessage(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Top level categories
  const rootCategories = categories.filter((c) => !c.parentId)

  return (
    <div className="space-y-8">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20 mb-2">
            <FolderTree className="w-3.5 h-3.5" /> Taxonomy &amp; Catalog Management
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Category Manager
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Organize root departments, subcategories, and hierarchy in your database.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => handleOpenCreate()}
          className="rounded-full gap-2 text-xs font-semibold shadow-md"
        >
          <Plus className="w-4 h-4" /> Add Root Category
        </Button>
      </div>

      {/* Alerts */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{successMessage}</p>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-3 animate-in fade-in">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{errorMessage}</p>
        </div>
      )}

      {/* 2. Categories Hierarchy List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-slate-100 dark:bg-slate-900 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : rootCategories.length > 0 ? (
        <div className="space-y-4">
          {rootCategories.map((root) => {
            const subCategories = categories.filter((c) => c.parentId === root.id)

            return (
              <div 
                key={root.id}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4"
              >
                {/* Root Category Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                      <FolderTree className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-base text-slate-900 dark:text-white">
                          {root.name}
                        </h3>
                        {!root.isActive && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground font-mono">/{root.slug}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-muted-foreground">
                      {subCategories.length} {subCategories.length === 1 ? "subcategory" : "subcategories"}
                    </span>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenCreate(root.id)}
                      className="rounded-full text-xs gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Sub
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenEdit(root)}
                      className="rounded-full text-xs"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Subcategories (Nested) */}
                {subCategories.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2 pl-4 border-l-2 border-slate-100 dark:border-slate-800">
                    {subCategories.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {sub.name}
                          </p>
                          <p className="text-[10px] text-muted-foreground font-mono truncate">
                            /{sub.slug}
                          </p>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(sub)}
                          className="h-7 w-7 text-muted-foreground hover:text-foreground flex-shrink-0"
                        >
                          <Edit3 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 space-y-4">
          <FolderPlus className="w-12 h-12 text-muted-foreground mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No categories created yet</h3>
          <p className="text-xs text-muted-foreground max-w-xs mx-auto">
            Get started by creating your first department or collection.
          </p>
          <Button type="button" onClick={() => handleOpenCreate()} className="rounded-full">
            Create Root Category
          </Button>
        </div>
      )}

      {/* 3. Create / Edit Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <div 
            className="relative w-full max-w-lg bg-white dark:bg-slate-950 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-8 space-y-6 animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b pb-4 border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <FolderTree className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                    {editingCategory ? "Edit Category" : "Add Category"}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Configure name, slug, and hierarchical nesting.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Category Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Category Name *
                </label>
                <Input
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g., Women's Evening Wear, Gala Gowns"
                  className="h-11"
                  required
                />
              </div>

              {/* Slug */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  URL Slug
                </label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="e.g., womens-evening-wear"
                  className="h-11 font-mono text-xs"
                />
              </div>

              {/* Parent Category */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Parent Category (Hierarchy)
                </label>
                <Select value={parentId} onValueChange={(val) => setParentId(val || "none")}>
                  <SelectTrigger className="h-11 text-xs">
                    <SelectValue placeholder="None (Top Level Root)">
                      {parentId === "none"
                        ? "None (Top Level Root Category)"
                        : rootCategories.find((c) => c.id === parentId)?.name}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (Top Level Root Category)</SelectItem>
                    {rootCategories
                      .filter((c) => c.id !== editingCategory?.id)
                      .map((root) => (
                        <SelectItem key={root.id} value={root.id}>
                          Under: {root.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Description
                </label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of this collection..."
                  className="min-h-[80px] text-xs"
                />
              </div>

              {/* Sort Order & Active */}
              <div className="grid grid-cols-2 gap-4 items-center pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Sort Order
                  </label>
                  <Input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="h-11 text-xs"
                    min={1}
                  />
                </div>

                <div className="pt-5">
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary"
                    />
                    <span>Active in Storefront</span>
                  </label>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-full text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-full text-xs px-6 font-semibold"
                >
                  {isSubmitting ? "Saving..." : editingCategory ? "Update Category" : "Create Category"}
                </Button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  )
}
