import apiClient from './axios';

// ==================== TypeScript Interfaces ====================

export interface SalesInvoice {
    id: string;
    invoiceNumber: string;
    customerId: string;
    customerName: string;
    customerPhone: string;
    invoiceDate: string;
    status: string;
    subtotal: number;
    taxAmount: number;
    discountAmount: number;
    totalAmount: number;
    paidAmount: number;
    balanceAmount: number;
    remarks?: string;
}

export interface POSCartItem {
    id: string;
    drugId: string;
    drugName: string;
    barcode: string;
    batchNumber: string;
    quantity: number;
    unitPrice: number;
    mrp: number;
    discount: number;
    gstRate: number;
    gstAmount: number;
    totalAmount: number;
}

export interface POSCart {
    sessionId: string;
    items: POSCartItem[];
    totalItems: number;
    subtotal: number;
    totalDiscount: number;
    totalGst: number;
    grandTotal: number;
}

export interface BarcodeProductInfo {
    drugId: string;
    drugName: string;
    barcode: string;
    batchId: string;
    batchNumber: string;
    mrp: number;
    sellingPrice: number;
    gstRate: number;
    availableStock: number;
    expiryDate: string;
}

export interface AddToCartRequest {
    barcode: string;
    quantity: number;
}

export interface PagedResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
}

// ==================== API Methods ====================

export const salesAPI = {
    // ==================== Sales Invoice Operations ====================

    /**
     * Get all sales invoices (paginated)
     */
    getSalesInvoices: async (page: number = 0, size: number = 20): Promise<PagedResponse<SalesInvoice>> => {
        const response = await apiClient.get('/sales/invoices', {
            params: { page, size }
        });
        return response.data;
    },

    /**
     * Get sales invoice by ID
     */
    getSalesInvoiceById: async (id: string): Promise<SalesInvoice> => {
        const response = await apiClient.get(`/sales/invoices/${id}`);
        return response.data;
    },

    // ==================== POS Operations ====================

    /**
     * Create new POS session
     */
    createPOSSession: async (): Promise<string> => {
        const response = await apiClient.post('/sales/pos/session');
        return response.data;
    },

    /**
     * Lookup product by barcode
     */
    lookupBarcode: async (barcode: string): Promise<BarcodeProductInfo> => {
        const response = await apiClient.get(`/sales/pos/barcode/${barcode}`);
        return response.data;
    },

    /**
     * Add item to cart
     */
    addToCart: async (sessionId: string, request: AddToCartRequest): Promise<POSCart> => {
        const response = await apiClient.post(`/sales/pos/${sessionId}/scan`, request);
        return response.data;
    },

    /**
     * Get current cart
     */
    getCart: async (sessionId: string): Promise<POSCart> => {
        const response = await apiClient.get(`/sales/pos/${sessionId}/cart`);
        return response.data;
    },

    /**
     * Update cart item quantity
     */
    updateCartItemQuantity: async (sessionId: string, itemId: string, quantity: number): Promise<POSCart> => {
        const response = await apiClient.put(`/sales/pos/${sessionId}/items/${itemId}`, null, {
            params: { quantity }
        });
        return response.data;
    },

    /**
     * Remove item from cart
     */
    removeCartItem: async (sessionId: string, itemId: string): Promise<POSCart> => {
        const response = await apiClient.delete(`/sales/pos/${sessionId}/items/${itemId}`);
        return response.data;
    },

    /**
     * Clear entire cart
     */
    clearCart: async (sessionId: string): Promise<void> => {
        await apiClient.delete(`/sales/pos/${sessionId}/cart`);
    },

    /**
     * Checkout and create invoice
     */
    checkout: async (sessionId: string, paymentMethod: string = 'CASH'): Promise<string> => {
        const response = await apiClient.post(`/sales/pos/${sessionId}/checkout`, null, {
            params: { paymentMethod }
        });
        return response.data;
    },
};
