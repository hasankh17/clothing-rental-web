import { useState, useEffect, useRef } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  UploadCloud,
  CheckCircle2,
  ImagePlus,
  Shirt,
  Plus,
  Trash2,
  Tag as TagIcon,
  X,
  AlertCircle,
  DollarSign,
  Layers,
  Sparkles,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

import { CategoryService } from "@/services/categoryServices"
import { productService } from "@/services/productService"
import { imageService } from "@/services/imageService"
import { ProductStatus } from "@/types/api"
import type { CategoryDto, ProductDetailDto } from "@/types/api"

// Zod Validation Schema matching backend rules
const formSchema = z.object({
  name: z.string().min(3, "Title must be at least 3 characters."),
  slug: z.string().optional(),
  brand: z.string().min(2, "Brand name is required."),
  categoryId: z.string().min(1, "Please select a category."),
  description: z.string().min(10, "Description must be at least 10 characters."),
  retailPrice: z.number().positive("Retail price must be greater than 0."),
  rentalPriceDaily: z.number().positive("Daily rental price must be greater than 0."),
  rentalPriceWeekly: z.number().positive("Weekly rental price must be greater than 0."),
  sizeGuide: z.string().optional(),
  careInstructions: z.string().optional(),
  status: z.nativeEnum(ProductStatus),
  variants: z
    .array(
      z.object({
        size: z.string().min(1, "Size is required"),
        color: z.string().min(1, "Color is required"),
        sku: z.string().min(1, "SKU is required"),
        quantityTotal: z.number().int().min(1, "Quantity must be at least 1"),
      })
    )
    .min(1, "At least one variant (Size & Color) is required."),
})

export type FormValues = z.infer<typeof formSchema>

interface SelectedImage {
  file: File
  previewUrl: string
  altText: string
  isPrimary: boolean
}

const DEFAULT_FORM_VALUES: FormValues = {
  name: "",
  slug: "",
  brand: "",
  categoryId: "",
  description: "",
  retailPrice: 500,
  rentalPriceDaily: 35,
  rentalPriceWeekly: 120,
  sizeGuide: "Fits true to size. Model is 5'9\" wearing size Small.",
  careInstructions: "Professional eco-friendly dry clean only. Steam inside-out.",
  status: ProductStatus.Active,
  variants: [
    { size: "S", color: "Black", sku: "SKU-S-BLK", quantityTotal: 2 },
    { size: "M", color: "Black", sku: "SKU-M-BLK", quantityTotal: 3 },
  ],
}

export default function UploadProductForm() {
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [createdProduct, setCreatedProduct] = useState<ProductDetailDto | null>(null)

  // Tags state
  const [tags, setTags] = useState<string[]>(["Evening", "Formal", "Designer"])
  const [tagInput, setTagInput] = useState("")

  // Images state
  const [selectedImages, setSelectedImages] = useState<SelectedImage[]>([])
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: DEFAULT_FORM_VALUES,
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "variants",
  })

  // 1. Fetch categories from backend on mount
  useEffect(() => {
    let isMounted = true

    async function loadCategories() {
      try {
        setIsLoadingCategories(true)
        const data = await CategoryService.getCategories(false)
        if (!isMounted) return

        setCategories(data)
        if (data.length > 0 && !form.getValues("categoryId")) {
          form.setValue("categoryId", data[0].id)
        }
      } catch (err: unknown) {
        console.error("Failed to load categories:", err)
        if (isMounted) {
          setErrorMessage("Could not load categories from backend. Make sure the API is running.")
        }
      } finally {
        if (isMounted) {
          setIsLoadingCategories(false)
        }
      }
    }

    loadCategories()

    return () => {
      isMounted = false
    }
  }, [form])

  // Clean up object URLs when unmounting
  useEffect(() => {
    return () => {
      selectedImages.forEach((img) => URL.revokeObjectURL(img.previewUrl))
    }
  }, [selectedImages])

  // 2. Tag handlers
  const handleAddTag = () => {
    const trimmed = tagInput.trim().replace(/^#/, "")
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed])
      setTagInput("")
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove))
  }

  // 3. Image selection & preview handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files)
      const mapped: SelectedImage[] = newFiles.map((file, idx) => ({
        file,
        previewUrl: URL.createObjectURL(file),
        altText: `${form.getValues("name") || "Product"} photo`,
        isPrimary: selectedImages.length === 0 && idx === 0,
      }))
      setSelectedImages((prev) => [...prev, ...mapped])
      // Reset the file input so selecting the same file again triggers onChange
      e.target.value = ""
    }
  }

  const handleRemoveImage = (index: number) => {
    setSelectedImages((prev) => {
      const target = prev[index]
      if (target) {
        URL.revokeObjectURL(target.previewUrl)
      }
      const updated = prev.filter((_, i) => i !== index)
      if (updated.length > 0 && !updated.some((img) => img.isPrimary)) {
        updated[0].isPrimary = true
      }
      return updated
    })
  }

  const handleSetPrimaryImage = (index: number) => {
    setSelectedImages((prev) =>
      prev.map((img, i) => ({
        ...img,
        isPrimary: i === index,
      }))
    )
  }

  // 4. Form Submit Handler
  async function onSubmit(values: FormValues) {
    debugger;
    try {
      setIsSubmitting(true)
      setErrorMessage(null)

      // Step A: Create Product with Variants and Tags
      const created = await productService.createProduct({
        name: values.name,
        slug: values.slug || undefined,
        brand: values.brand,
        categoryId: values.categoryId,
        description: values.description,
        retailPrice: values.retailPrice,
        rentalPriceDaily: values.rentalPriceDaily,
        rentalPriceWeekly: values.rentalPriceWeekly,
        sizeGuide: values.sizeGuide || undefined,
        careInstructions: values.careInstructions || undefined,
        status: values.status,
        variants: values.variants,
        tags: tags,
      })

      // Step B: Upload any selected images
      if (selectedImages.length > 0) {
        for (let i = 0; i < selectedImages.length; i++) {
          const img = selectedImages[i]
          await imageService.uploadProductImage(
            created.id,
            img.file,
            img.altText,
            i,
            img.isPrimary
          )
        }
      }

      // Fetch fresh details with uploaded images
      const fullDetails = await productService.getProductByIdOrSlug(created.id)
      setCreatedProduct(fullDetails)
    } catch (err: unknown) {
      console.error("Submission failed:", err)
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred while creating product."
      setErrorMessage(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  function resetForm() {
    selectedImages.forEach((img) => URL.revokeObjectURL(img.previewUrl))
    setSelectedImages([])
    setTags(["Evening", "Formal"])
    setCreatedProduct(null)
    setErrorMessage(null)
    form.reset({
      ...DEFAULT_FORM_VALUES,
      categoryId: categories[0]?.id || "",
    })
  }

  // 5. Success Screen
  if (createdProduct) {
    return (
      <Card className="w-full max-w-2xl mx-auto bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-green-200 dark:border-green-900 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
        <CardContent className="pt-12 pb-12 flex flex-col items-center justify-center text-center space-y-6">
          <div className="relative">
            <div className="absolute inset-0 bg-green-500 rounded-full blur-xl opacity-20 animate-pulse" />
            <CheckCircle2 className="w-20 h-20 text-green-500 relative z-10" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-bold bg-gradient-to-br from-green-600 to-emerald-400 bg-clip-text text-transparent">
              Item Listed Successfully!
            </h2>
            <p className="text-slate-600 dark:text-slate-300 font-medium">
              &ldquo;{createdProduct.name}&rdquo; is now live in your rental catalogue.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-mono text-muted-foreground mt-2">
              ID: {createdProduct.id}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 justify-center pt-4">
            <Button onClick={resetForm} className="px-8 rounded-full shadow-md" variant="default">
              <Plus className="w-4 h-4 mr-2" /> List Another Item
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-2xl border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md overflow-hidden relative">
      {/* Top Gradient Accent */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-emerald-400 to-primary" />

      <CardHeader className="space-y-2 pb-6 pt-8 border-b border-slate-100 dark:border-slate-800">
        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-2">
          <Shirt className="w-6 h-6" />
        </div>
        <CardTitle className="text-3xl tracking-tight font-bold">List an Item for Rent</CardTitle>
        <CardDescription className="text-base">
          Fill in the product specifications, pricing, variants, and upload gallery images.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-8">
        {errorMessage && (
          <div className="mb-8 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-3 animate-in fade-in">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{errorMessage}</p>
          </div>
        )}

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit, (errors) => {
              console.warn("Form validation errors:", errors)
              setErrorMessage("Please fill in all required fields (marked with *) before submitting.")
            })}
            className="space-y-10"
          >
            {/* Section 1: Basic Information */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
                <Sparkles className="w-4 h-4" /> 1. General Details
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-8">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase font-bold tracking-wider text-muted-foreground">
                          Product Title *
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Gucci Emerald Velvet Gala Gown"
                            className="h-12"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="md:col-span-4">
                  <FormField
                    control={form.control}
                    name="brand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase font-bold tracking-wider text-muted-foreground">
                          Brand *
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Gucci, Chanel, Zara" className="h-12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="md:col-span-6">
                  <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase font-bold tracking-wider text-muted-foreground">
                          Category *
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value || undefined}
                          disabled={isLoadingCategories}
                        >
                          <FormControl>
                            <SelectTrigger className="h-12">
                              <SelectValue placeholder={isLoadingCategories ? "Loading categories..." : "Select a category"}>
                                {categories.find((c) => c.id === field.value)?.name}
                              </SelectValue>
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="md:col-span-6">
                  <FormField
                    control={form.control}
                    name="slug"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase font-bold tracking-wider text-muted-foreground">
                          Custom Slug (Optional)
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., gucci-emerald-velvet-gown"
                            className="h-12"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="md:col-span-12">
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase font-bold tracking-wider text-muted-foreground">
                          Description *
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe the silhouette, fabric, occasion, and fit..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Pricing */}
            <div className="space-y-6 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
                <DollarSign className="w-4 h-4" /> 2. Pricing &amp; Valuation
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="retailPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase font-bold tracking-wider text-muted-foreground">
                        Retail Value ($) *
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          className="h-12"
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(e.target.value === "" ? 0 : Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="rentalPriceDaily"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase font-bold tracking-wider text-muted-foreground">
                        Daily Rental ($/day) *
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          className="h-12"
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(e.target.value === "" ? 0 : Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="rentalPriceWeekly"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase font-bold tracking-wider text-muted-foreground">
                        Weekly Rental ($/week) *
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          className="h-12"
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(e.target.value === "" ? 0 : Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Section 3: Variants Matrix */}
            <div className="space-y-6 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
                  <Layers className="w-4 h-4" /> 3. Available Sizes &amp; Inventory
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    append({
                      size: "M",
                      color: "Black",
                      sku: `SKU-${Date.now().toString().slice(-4)}`,
                      quantityTotal: 1,
                    })
                  }
                  className="rounded-full gap-1 text-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Variant
                </Button>
              </div>

              <div className="space-y-3">
                {fields.map((item, index) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                  >
                    <div className="sm:col-span-3">
                      <FormField
                        control={form.control}
                        name={`variants.${index}.size`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[11px] uppercase font-bold text-muted-foreground">
                              Size
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="S, M, L, 38..." className="h-10" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <FormField
                        control={form.control}
                        name={`variants.${index}.color`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[11px] uppercase font-bold text-muted-foreground">
                              Color
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Emerald Green..." className="h-10" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <FormField
                        control={form.control}
                        name={`variants.${index}.sku`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[11px] uppercase font-bold text-muted-foreground">
                              SKU
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="GC-EMR-S..." className="h-10" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <FormField
                        control={form.control}
                        name={`variants.${index}.quantityTotal`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[11px] uppercase font-bold text-muted-foreground">
                              Units
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                className="h-10"
                                value={field.value ?? ""}
                                onChange={(e) => field.onChange(e.target.value === "" ? 1 : Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="sm:col-span-1 flex justify-end pb-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={fields.length === 1}
                        onClick={() => remove(index)}
                        className="text-muted-foreground hover:text-destructive h-9 w-9"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 4: Tags */}
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
                <TagIcon className="w-4 h-4" /> 4. Search Tags
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="Type a tag (e.g. Velvet, BlackTie) and press Enter"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      handleAddTag()
                    }
                  }}
                  className="h-11"
                />
                <Button type="button" onClick={handleAddTag} variant="secondary" className="px-5">
                  Add
                </Button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20"
                  >
                    #{tag}
                    <button type="button" onClick={() => handleRemoveTag(tag)} className="hover:opacity-75">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Section 5: Gallery & Image Upload */}
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
                  <ImagePlus className="w-4 h-4" /> 5. Product Gallery Photos
                </div>
                <span className="text-xs text-muted-foreground">Select multiple photos</span>
              </div>

              <input
                type="file"
                ref={fileInputRef}
                multiple
                accept="image/png, image/jpeg, image/webp"
                onChange={handleFileChange}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-primary/50 dark:hover:border-primary/50 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-slate-50/50 dark:bg-slate-900/50"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <p className="font-semibold text-sm">Click to choose or drag images here</p>
                <p className="text-xs text-muted-foreground mt-1">Supports PNG, JPG, or WEBP</p>
              </div>

              {selectedImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
                  {selectedImages.map((img, idx) => (
                    <div
                      key={idx}
                      className={`relative rounded-xl overflow-hidden border-2 group aspect-[3/4] bg-slate-100 ${img.isPrimary
                        ? "border-primary ring-2 ring-primary/20"
                        : "border-slate-200 dark:border-slate-800"
                        }`}
                    >
                      <img
                        src={img.previewUrl}
                        alt="preview"
                        className="w-full h-full object-cover"
                      />

                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="self-end bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSetPrimaryImage(idx)}
                          className={`text-[10px] font-bold py-1 px-2 rounded-md ${img.isPrimary
                            ? "bg-primary text-white"
                            : "bg-white/90 text-slate-800 hover:bg-white"
                            }`}
                        >
                          {img.isPrimary ? "★ Primary Cover" : "Make Primary"}
                        </button>
                      </div>

                      {img.isPrimary && (
                        <span className="absolute top-2 left-2 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                          Cover
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-13 px-10 text-base font-semibold rounded-full shadow-lg hover:shadow-primary/25 transition-all"
              >
                {isSubmitting ? "Uploading Product & Images..." : "Publish Rental Item"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
