import { apiRequest } from "@/utils/apiClient";
import type {
    ProductDetailDto, ProductSummaryDto, ProductAvailabilitySummaryDto,
    ProductSearchRequest, ProductFilterRequest,
    CreateProductRequest, UpdateProductRequest, PagedResult
} from "@/types/api";

export const productService = {
    /**
     * Get paginated products with category/price filters
     */
    async getProducts(filter: ProductFilterRequest = {}): Promise<PagedResult<ProductSummaryDto>> {
        const params = new URLSearchParams();
        if (filter.categoryId) params.append('categoryId', filter.categoryId);
        if (filter.categorySlug) params.append('categorySlug', filter.categorySlug);
        if (filter.brand) params.append('brand', filter.brand);
        if (filter.status) params.append('status', filter.status);
        if (filter.minPrice !== undefined) params.append('minPrice', filter.minPrice.toString());
        if (filter.maxPrice !== undefined) params.append('maxPrice', filter.maxPrice.toString());
        if (filter.pageNumber) params.append('pageNumber', filter.pageNumber.toString());
        if (filter.pageSize) params.append('pageSize', filter.pageSize.toString());
        if (filter.sortBy) params.append('sortBy', filter.sortBy);
        if (filter.sortDescending !== undefined) params.append('sortDescending', filter.sortDescending.toString());
        const query = params.toString() ? `?${params.toString()}` : '';
        return apiRequest<PagedResult<ProductSummaryDto>>(`/products${query}`);
    },
    /**
     * Get products owned by the signed-in Vendor's store (or all for Admin)
     */
    async getMyStoreProducts(): Promise<ProductSummaryDto[]> {
        return apiRequest<ProductSummaryDto[]>('/products/mine');
    },
    /**
     * Search products with multi-facet filters
     */
    async searchProducts(search: ProductSearchRequest = {}): Promise<PagedResult<ProductSummaryDto>> {
        const params = new URLSearchParams();
        if (search.searchTerm) params.append('searchTerm', search.searchTerm);
        if (search.categoryId) params.append('categoryId', search.categoryId);
        if (search.categorySlug) params.append('categorySlug', search.categorySlug);
        if (search.brand) params.append('brand', search.brand);
        if (search.size) params.append('size', search.size);
        if (search.color) params.append('color', search.color);
        if (search.tag) params.append('tag', search.tag);
        if (search.minPrice !== undefined) params.append('minPrice', search.minPrice.toString());
        if (search.maxPrice !== undefined) params.append('maxPrice', search.maxPrice.toString());
        if (search.inStockOnly) params.append('inStockOnly', 'true');
        if (search.pageNumber) params.append('pageNumber', search.pageNumber.toString());
        if (search.pageSize) params.append('pageSize', search.pageSize.toString());
        if (search.sortBy) params.append('sortBy', search.sortBy);
        const query = params.toString() ? `?${params.toString()}` : '';
        return apiRequest<PagedResult<ProductSummaryDto>>(`/products/search${query}`);
    },
    /**
     * Get full product details by GUID or Slug
     */
    async getProductByIdOrSlug(idOrSlug: string): Promise<ProductDetailDto> {
        return apiRequest<ProductDetailDto>(`/products/${encodeURIComponent(idOrSlug)}`);
    },
    /**
     * Check real-time stock and variant availability
     */
    async getProductAvailability(idOrSlug: string, size?: string, color?: string): Promise<ProductAvailabilitySummaryDto> {
        const params = new URLSearchParams();
        if (size) params.append('size', size);
        if (color) params.append('color', color);
        const query = params.toString() ? `?${params.toString()}` : '';
        return apiRequest<ProductAvailabilitySummaryDto>(`/products/${encodeURIComponent(idOrSlug)}/availability${query}`);
    },
    /**
     * Create a new product with variants & tags (Admin)
     */
    async createProduct(request: CreateProductRequest): Promise<ProductDetailDto> {
        return apiRequest<ProductDetailDto>('/products', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },
    /**
     * Update product details (Admin)
     */
    async updateProduct(id: string, request: UpdateProductRequest): Promise<ProductDetailDto> {
        return apiRequest<ProductDetailDto>(`/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify(request),
        });
    },
    /**
     * Delete / Archive product (Admin)
     */
    async deleteProduct(id: string, hardDelete = false): Promise<boolean> {
        return apiRequest<boolean>(`/products/${id}?hardDelete=${hardDelete}`, {
            method: 'DELETE',
        });
    },
};
