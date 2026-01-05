import apiClient from './axios';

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
    expiryDate?: string;
}

export interface AddToCartRequest {
    barcode: string;
    quantity: number;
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

export interface POSCartResponse {
    sessionId: string;
    items: POSCartItem[];
    totalItems: number;
    subtotal: number;
    totalDiscount: number;
    totalGst: number;
    grandTotal: number;
}

export const posAPI = {
    // Create new POS session
    createSession: async (): Promise<string> => {
        const response = await apiClient.post('/sales/pos/session');
        return response.data;
    },

    // Lookup product by barcode
    lookupByBarcode: async (barcode: string): Promise<BarcodeProductInfo> => {
        const response = await apiClient.get(`/sales/pos/barcode/${barcode}`);
        return response.data;
    },

    // Scan barcode and add to cart
    scanAndAddToCart: async (
        sessionId: string,
        request: AddToCartRequest
    ): Promise<POSCartResponse> => {
        const response = await apiClient.post(`/sales/pos/${sessionId}/scan`, request);
        return response.data;
    },

    // Get current cart
    getCart: async (sessionId: string): Promise<POSCartResponse> => {
        const response = await apiClient.get(`/sales/pos/${sessionId}/cart`);
        return response.data;
    },

    // Update item quantity
    updateQuantity: async (
        sessionId: string,
        itemId: string,
        quantity: number
    ): Promise<POSCartResponse> => {
        const response = await apiClient.put(
            `/sales/pos/${sessionId}/items/${itemId}?quantity=${quantity}`
        );
        return response.data;
    },

    // Remove item from cart
    removeItem: async (sessionId: string, itemId: string): Promise<POSCartResponse> => {
        const response = await apiClient.delete(`/sales/pos/${sessionId}/items/${itemId}`);
        return response.data;
    },

    // Clear cart
    clearCart: async (sessionId: string): Promise<void> => {
        await apiClient.delete(`/sales/pos/${sessionId}/cart`);
    },

    // Checkout
    checkout: async (sessionId: string, paymentMethod: string): Promise<string> => {
        const response = await apiClient.post(
            `/sales/pos/${sessionId}/checkout?paymentMethod=${paymentMethod}`
        );
        return response.data; // Invoice ID
    },
};
