import { apiRequest } from '@/utils/apiClient';
import type { UpdateInventoryRequest, VariantInventoryResponse } from '@/types/api';

export const inventoryService = {
    /**
     * Adjust variant inventory (Restock, Damaged, Lost, etc.)
     */
    async adjustInventory(request: UpdateInventoryRequest): Promise<VariantInventoryResponse> {
        return apiRequest<VariantInventoryResponse>('/inventory/adjust', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },
};
