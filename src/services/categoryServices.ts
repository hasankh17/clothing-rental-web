import { apiRequest } from '@/utils/apiClient';
import type { CategoryDto, CreateCategoryRequest, UpdateCategoryRequest } from '@/types/api';

export const CategoryService = {
    async getCategories(includeInactive = false, parentId?: string,
        onlyRoot = false): Promise<CategoryDto[]> {
        const params = new URLSearchParams();

        if (includeInactive) params.append('includeInactive', 'true');
        if (parentId) params.append('parentId', parentId);
        if (onlyRoot) params.append('onlyRoot', 'true');

        const response = await apiRequest<CategoryDto[]>(`/categories?${params.toString()}`);
        return response;
    },

    async getCategoryByIdOrSlug(idOrSlug: string): Promise<CategoryDto> {
        const response = await apiRequest<CategoryDto>(`/categories/${encodeURIComponent(idOrSlug)}`);
        return response;
    },

    async createCategory(request: CreateCategoryRequest): Promise<CategoryDto> {
        const response = await apiRequest<CategoryDto>('/categories', {
            method: 'POST',
            body: JSON.stringify(request),
        });
        return response;
    },

    async updateCategory(idOrSlug: string, request: UpdateCategoryRequest): Promise<CategoryDto> {
        const response = await apiRequest<CategoryDto>(`/categories/${encodeURIComponent(idOrSlug)}`, {
            method: 'PUT',
            body: JSON.stringify(request),
        });
        return response;
    }
}
