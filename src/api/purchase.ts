import apiClient from './axios';

// ==================== TypeScript Interfaces ====================

export interface PurchaseOrder {
    id: string;
    poNumber: string;
    supplierId: string;
    supplierName: string;
    orderDate: string;
    expectedDate: string;
    totalAmount: number;
    status: string;
    remarks?: string;
}

export interface PurchaseOrderRequest {
    supplierId: string;
    invoiceNumber: string;
    invoiceDate: string;
    expectedDate?: string;
    remarks?: string;
}

export interface BulkPurchaseItem {
    productCode: string;
    productName: string;
    batchNumber: string;
    quantity: number;
    unit: string;
    purchasePrice: number;
    mrp: number;
    discount?: number;
    gstRate: number;
    expiryDate: string;
    manufacturingDate?: string;
    supplierCode?: string;
    hsnCode?: string;
}

export interface BulkPurchaseResponse {
    purchaseOrderNumber?: string;
    totalItems: number;
    successfulItems: number;
    failedItems: number;
    message: string;
}

export interface PagedResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
}

// ==================== API Methods ====================

export const purchaseAPI = {
    /**
     * Get all purchase orders (paginated)
     */
    getPurchaseOrders: async (page: number = 0, size: number = 20): Promise<PagedResponse<PurchaseOrder>> => {
        const response = await apiClient.get('/purchase/purchase-orders', {
            params: { page, size }
        });
        return response.data;
    },

    /**
     * Get purchase order by ID
     */
    getPurchaseOrderById: async (id: string): Promise<PurchaseOrder> => {
        const response = await apiClient.get(`/purchase/purchase-orders/${id}`);
        return response.data;
    },

    /**
     * Upload invoice file (CSV/JSON/Excel)
     */
    uploadInvoiceFile: async (
        file: File,
        supplierId: string,
        invoiceNumber: string,
        invoiceDate: string,
        remarks?: string
    ): Promise<BulkPurchaseResponse> => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('supplierId', supplierId);
        formData.append('invoiceNumber', invoiceNumber);
        formData.append('invoiceDate', invoiceDate);
        if (remarks) {
            formData.append('remarks', remarks);
        }

        const response = await apiClient.post('/purchase/bulk/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    /**
     * Download CSV template
     */
    downloadCsvTemplate: async (): Promise<string> => {
        const response = await apiClient.get('/purchase/bulk/template/csv', {
            responseType: 'text',
        });
        return response.data;
    },

    /**
     * Download JSON template
     */
    downloadJsonTemplate: async (): Promise<string> => {
        const response = await apiClient.get('/purchase/bulk/template/json', {
            responseType: 'text',
        });
        return response.data;
    },
};
