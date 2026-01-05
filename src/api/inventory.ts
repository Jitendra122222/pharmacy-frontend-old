import apiClient from './axios';

// ==================== TypeScript Interfaces ====================

export interface Stock {
    id: string;
    productId: string;
    productName: string;
    warehouseId: string;
    warehouseName: string;
    currentQuantity: number;
    availableQuantity: number;
    reservedQuantity: number;
    minimumStock: number;
    reorderPoint: number;
    totalValue: number;
    averageRate: number;
    lastUpdated: string;
}

export interface Batch {
    id: string;
    productId: string;
    productName: string;
    batchNumber: string;
    manufacturingDate: string;
    expiryDate: string;
    mrp: number;
    purchaseRate: number;
    sellingRate: number;
    quantity: number;
    availableQuantity: number;
    warehouseId: string;
    warehouseName: string;
    status: 'ACTIVE' | 'EXPIRED' | 'NEAR_EXPIRY' | 'BLOCKED';
    createdAt: string;
}

export interface Warehouse {
    id: string;
    code: string;
    warehouseName: string;
    location?: string;
    contactPerson?: string;
    phone?: string;
    isActive: boolean;
    isDefault: boolean;
}

export interface StockInRequest {
    productId: string;
    warehouseId: string;
    batchNumber: string;
    quantity: number;
    purchaseRate: number;
    sellingRate: number;
    mrp: number;
    manufacturingDate?: string;
    expiryDate?: string;
}

export interface StockOutRequest {
    productId: string;
    warehouseId: string;
    batchNumber?: string;
    quantity: number;
    reason: string;
}

export interface WarehouseRequest {
    code: string;
    warehouseName: string;
    location?: string;
    contactPerson?: string;
    phone?: string;
    isDefault?: boolean;
}

export interface PagedResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
}

export interface ProductRecommendation {
    id: string;
    productId: string;
    productName: string;
    recommendationType: 'HIGH_MARGIN' | 'EXPIRING_SOON' | 'SLOW_MOVING' | 'RETURNED_PRODUCT';
    priority: number;
    reason: string;
    marginPercentage?: number;
    daysToExpiry?: number;
    turnoverRatio?: number;
    suggestedDiscount?: number;
    createdAt: string;
}

// ==================== API Methods ====================

export const inventoryAPI = {
    // ==================== Stock Management ====================

    /**
     * Get all stocks
     */
    getStocks: async (): Promise<Stock[]> => {
        const response = await apiClient.get('/inventory/stocks');
        return response.data;
    },

    /**
     * Get stock by ID
     */
    getStockById: async (id: string): Promise<Stock> => {
        const response = await apiClient.get(`/inventory/stocks/${id}`);
        return response.data;
    },

    /**
     * Get stock for a specific product
     */
    getStockByProduct: async (productId: string): Promise<Stock[]> => {
        const response = await apiClient.get(`/inventory/stocks/product/${productId}`);
        return response.data;
    },

    /**
     * Get items below reorder point
     */
    getLowStockItems: async (): Promise<Stock[]> => {
        const response = await apiClient.get('/inventory/stocks/low-stock');
        return response.data;
    },

    /**
     * Get items with zero stock
     */
    getOutOfStockItems: async (): Promise<Stock[]> => {
        const response = await apiClient.get('/inventory/stocks/out-of-stock');
        return response.data;
    },

    // ==================== Batch Management ====================

    /**
     * Get all batches (paginated)
     */
    getBatches: async (page: number = 0, size: number = 20): Promise<PagedResponse<Batch>> => {
        const response = await apiClient.get('/inventory/batches', {
            params: { page, size }
        });
        return response.data;
    },

    /**
     * Get batch by ID
     */
    getBatchById: async (id: string): Promise<Batch> => {
        const response = await apiClient.get(`/inventory/batches/${id}`);
        return response.data;
    },

    /**
     * Get batches for a specific product
     */
    getBatchesByProduct: async (productId: string): Promise<Batch[]> => {
        const response = await apiClient.get(`/inventory/batches/product/${productId}`);
        return response.data;
    },

    /**
     * Get batches expiring within specified days
     * @param days - Number of days (default: 90)
     */
    getNearExpiryBatches: async (days: number = 90): Promise<Batch[]> => {
        const response = await apiClient.get('/inventory/batches/near-expiry', {
            params: { days }
        });
        return response.data;
    },

    // ==================== Warehouse Management ====================

    /**
     * Get all active warehouses
     */
    getWarehouses: async (): Promise<Warehouse[]> => {
        const response = await apiClient.get('/inventory/warehouses');
        return response.data;
    },

    /**
     * Get default warehouse
     */
    getDefaultWarehouse: async (): Promise<Warehouse> => {
        const response = await apiClient.get('/inventory/warehouses/default');
        return response.data;
    },

    /**
     * Create new warehouse
     */
    createWarehouse: async (data: WarehouseRequest): Promise<Warehouse> => {
        const response = await apiClient.post('/inventory/warehouses', data);
        return response.data;
    },

    // ==================== Inventory Operations ====================

    /**
     * Add stock (from purchase)
     */
    stockIn: async (request: StockInRequest): Promise<string> => {
        const response = await apiClient.post('/inventory/operations/stock-in', request);
        return response.data;
    },

    /**
     * Remove stock (for sales)
     */
    stockOut: async (request: StockOutRequest): Promise<string> => {
        const response = await apiClient.post('/inventory/operations/stock-out', request);
        return response.data;
    },

    // ==================== Product Recommendations ====================

    /**
     * Get all active recommendations
     */
    getRecommendations: async (): Promise<ProductRecommendation[]> => {
        const response = await apiClient.get('/inventory/recommendations');
        return response.data;
    },

    /**
     * Get top 10 recommendations
     */
    getTopRecommendations: async (): Promise<ProductRecommendation[]> => {
        const response = await apiClient.get('/inventory/recommendations/top');
        return response.data;
    },

    /**
     * Get recommendations by type
     */
    getRecommendationsByType: async (type: 'HIGH_MARGIN' | 'EXPIRING_SOON' | 'SLOW_MOVING' | 'RETURNED_PRODUCT'): Promise<ProductRecommendation[]> => {
        const response = await apiClient.get(`/inventory/recommendations/type/${type}`);
        return response.data;
    },

    /**
     * Refresh all recommendations manually
     */
    refreshRecommendations: async (): Promise<string> => {
        const response = await apiClient.post('/inventory/recommendations/refresh');
        return response.data;
    },
};
