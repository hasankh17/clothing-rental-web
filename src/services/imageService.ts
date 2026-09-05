import { apiRequest } from '@/utils/apiClient';
import type { ProductImageDto } from '@/types/api';
export const imageService = {
    /**
     * Upload an image file for a product (multipart/form-data)
     */
    async uploadProductImage(
        productId: string,
        file: File,
        altText?: string,
        sortOrder = 0,
        isPrimary = false
    ): Promise<ProductImageDto> {
        const formData = new FormData();
        formData.append('file', file);
        if (altText) formData.append('altText', altText);
        formData.append('sortOrder', sortOrder.toString());
        formData.append('isPrimary', isPrimary.toString());
        return apiRequest<ProductImageDto>(`/products/${productId}/images`, {
            method: 'POST',
            body: formData,
        });
    },
    /**
     * Delete a product image
     */
    async deleteProductImage(productId: string, imageId: string, imageUrl?: string): Promise<boolean> {
        const query = imageUrl ? `?imageUrl=${encodeURIComponent(imageUrl)}` : '';
        return apiRequest<boolean>(`/products/${productId}/images/${imageId}${query}`, {
            method: 'DELETE',
        });
    },
    /**
     * Set image as primary thumbnail
     */
    async setPrimaryProductImage(productId: string, imageId: string): Promise<ProductImageDto[]> {
        return apiRequest<ProductImageDto[]>(`/products/${productId}/images/${imageId}/primary`, {
            method: 'PUT',
        });
    },
};