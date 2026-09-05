// ==========================================
// 1. Generic Standard API Response & Pagination
// ==========================================
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    errors: string[];
    statusCode: number;
}
export interface PagedResult<T> {
    items: T[];
    pageNumber: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
}

// Category Types
export interface CategoryDto {
    id: string; // GUID
    name: string;
    slug: string;
    parentId: string | null;
    parentName?: string | null;
    parentSlug?: string | null;
    image?: string | null;
    description?: string | null;
    sortOrder: number;
    isActive: boolean;
    subCategoryCount: number;
    productCount: number;
    createdAt: string;
    updatedAt?: string | null;
    subCategories?: CategoryDto[];
}

export interface CreateCategoryRequest {
    name: string;
    slug?: string;
    parentId?: string | null;
    image?: string | null;
    description?: string | null;
    sortOrder?: number;
    isActive?: boolean;
}

export interface UpdateCategoryRequest {
    name: string;
    slug?: string;
    parentId?: string | null;
    image?: string | null;
    description?: string | null;
    sortOrder?: number;
    isActive?: boolean;
}

//Product and Variant Types

export enum ProductStatus {
    Draft = 0,
    Active = 1,
    Archived = 2
}
export interface ProductVariantDto {
    id: string; // GUID
    productId: string;
    size: string;
    color: string;
    sku: string;
    quantityAvailable: number;
    quantityTotal: number;
    createdAt: string;
    updatedAt?: string | null;
}
export interface CreateProductVariantDto {
    size: string;
    color: string;
    sku: string;
    quantityTotal: number;
}
export interface ProductImageDto {
    id: string; // GUID
    productId: string;
    url: string;
    altText?: string | null;
    sortOrder: number;
    isPrimary: boolean;
    createdAt: string;
}
export interface ProductSummaryDto {
    id: string; // GUID
    name: string;
    slug: string;
    description: string;
    categoryId: string;
    categoryName: string;
    categorySlug: string;
    brand: string;
    retailPrice: number;
    rentalPriceDaily: number;
    rentalPriceWeekly: number;
    status: ProductStatus;
    primaryImageUrl?: string | null;
    variantCount: number;
    totalQuantityAvailable: number;
    createdAt: string;
    updatedAt?: string | null;
}
export interface ProductDetailDto {
    id: string; // GUID
    name: string;
    slug: string;
    description: string;
    categoryId: string;
    categoryName: string;
    categorySlug: string;
    brand: string;
    retailPrice: number;
    rentalPriceDaily: number;
    rentalPriceWeekly: number;
    sizeGuide?: string | null;
    careInstructions?: string | null;
    status: ProductStatus;
    isDeleted: boolean;
    createdAt: string;
    updatedAt?: string | null;
    variants: ProductVariantDto[];
    images: ProductImageDto[];
    tags: string[];
}
export interface CreateProductRequest {
    name: string;
    slug?: string;
    description: string;
    categoryId: string;
    brand: string;
    retailPrice: number;
    rentalPriceDaily: number;
    rentalPriceWeekly: number;
    sizeGuide?: string;
    careInstructions?: string;
    status?: ProductStatus;
    variants: CreateProductVariantDto[];
    tags: string[];
}
export interface UpdateProductRequest {
    name: string;
    slug?: string;
    description: string;
    categoryId: string;
    brand: string;
    retailPrice: number;
    rentalPriceDaily: number;
    rentalPriceWeekly: number;
    sizeGuide?: string;
    careInstructions?: string;
    status?: ProductStatus;
}
export interface ProductFilterRequest {
    categoryId?: string;
    categorySlug?: string;
    brand?: string;
    status?: string;
    minPrice?: number;
    maxPrice?: number;
    pageNumber?: number;
    pageSize?: number;
    sortBy?: 'CreatedAt' | 'Name' | 'RentalPriceDaily' | 'RetailPrice';
    sortDescending?: boolean;
}
export interface ProductSearchRequest {
    searchTerm?: string;
    categoryId?: string;
    categorySlug?: string;
    brand?: string;
    size?: string;
    color?: string;
    minPrice?: number;
    maxPrice?: number;
    tag?: string;
    inStockOnly?: boolean;
    pageNumber?: number;
    pageSize?: number;
    sortBy?: 'Relevance' | 'Newest' | 'PriceAsc' | 'PriceDesc' | 'Name';
    sortDescending?: boolean;
}
// ==========================================
// 4. Availability & Inventory Types
// ==========================================
export interface VariantAvailabilityDto {
    variantId: string;
    productId: string;
    size: string;
    color: string;
    sku: string;
    quantityAvailable: number;
    quantityTotal: number;
    variantStatus: 'Available' | 'Unavailable';
}
export interface ProductAvailabilitySummaryDto {
    productId: string;
    productName: string;
    productSlug: string;
    productStatus: string;
    rentalPriceDaily: number;
    rentalPriceWeekly: number;
    totalQuantityAvailable: number;
    totalQuantityTotal: number;
    availabilityStatus: 'InStock' | 'OutOfStock' | 'Unavailable';
    variants: VariantAvailabilityDto[];
}
export type InventoryLogType = 'Restock' | 'RentalOut' | 'RentalReturned' | 'Damaged' | 'Lost' | 'Adjustment';
export interface UpdateInventoryRequest {
    variantId: string;
    quantityChange: number;
    logType: InventoryLogType;
    reason?: string;
}
export interface VariantInventoryResponse {
    id: string;
    productId: string;
    size: string;
    color: string;
    sku: string;
    quantityAvailable: number;
    quantityTotal: number;
    updatedAt?: string | null;
}