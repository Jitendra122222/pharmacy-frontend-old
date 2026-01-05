import apiClient from './axios';

export interface Drug {
    id: string;
    name: string;
    genericName: string;
    manufacturer: string;
    category: string;
    dosageForm: string;
    strength: string;
    mrp: number;
    gstRate: number;
    reorderLevel?: number;
    reorderQuantity?: number;
}

export interface Supplier {
    id: string;
    supplierName: string;
    supplierType?: string;
    type?: string;
    gstNumber?: string;
    contactPerson?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    creditDays?: number;
    creditLimit?: number;
    bankAccountNumber?: string;
    ifscCode?: string;
    bankName?: string;
    performanceRating?: number;
    isActive?: boolean;
}

export interface HsnCode {
    id: string;
    hsnCode: string;
    description?: string;
    cgstRate: number;
    sgstRate: number;
    igstRate: number;
    cessRate?: number;
    isActive?: boolean;
}

export interface Company {
    id: string;
    companyName: string;
    shortName: string;
    contactPerson?: string;
    phone?: string;
    email?: string;
    website?: string;
    address?: string;
    gstNumber?: string;
    isActive?: boolean;
}

export interface Doctor {
    id: string;
    name: string;
    registrationNumber?: string;
    specialization?: string;
    qualifications?: string;
    phoneNumber?: string;
    email?: string;
    clinicName?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    status?: string;
    notes?: string;
    isActive?: boolean;
}

export interface Customer {
    id: string;
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    isActive?: boolean;
}

export interface Category {
    id: string;
    categoryName: string;
    parentCategoryId?: string | null;
    parentCategoryName?: string | null;
    description?: string;
    isActive?: boolean;
}

export interface Product {
    id: string;
    productCode: string;
    productName: string;
    drugName?: string;
    companyName: string;
    hsnCode?: string;
    categoryName?: string;
    packagingType?: string;
    packSize?: string;
    unitOfMeasure?: string;
    mrp: number;
    purchaseRate?: number;
    sellingRate?: number;
    minimumStockLevel?: number;
    reorderLevel?: number;
    reorderQuantity?: number;
    isPrescriptionRequired: boolean;
    barcodeEnabled: boolean;
    isActive: boolean;
    description?: string;
}

export interface ProductRequest {
    productCode: string;
    productName: string;
    drugId?: string;
    companyId: string;
    hsnCodeId?: string;
    categoryId?: string;
    packagingType?: string;
    packSize?: string;
    unitOfMeasure?: string;
    mrp: number;
    purchaseRate?: number;
    sellingRate?: number;
    minimumStockLevel?: number;
    reorderLevel?: number;
    reorderQuantity?: number;
    isPrescriptionRequired?: boolean;
    barcodeEnabled?: boolean;
    description?: string;
}

export const masterDataAPI = {
    // Drugs
    getDrugs: async (params?: any) => {
        const response = await apiClient.get('/master-data/drugs', { params });
        // Backend returns a paginated response with { content: [], ... }
        return response.data.content || response.data;
    },

    createDrug: async (data: Partial<Drug>) => {
        const response = await apiClient.post('/master-data/drugs', data);
        return response.data;
    },

    updateDrug: async (id: string, data: Partial<Drug>) => {
        const response = await apiClient.put(`/master-data/drugs/${id}`, data);
        return response.data;
    },

    deleteDrug: async (id: string) => {
        await apiClient.delete(`/master-data/drugs/${id}`);
    },

    // Suppliers
    getSuppliers: async () => {
        const response = await apiClient.get('/master-data/suppliers');
        return response.data.content || response.data;
    },

    createSupplier: async (data: Partial<Supplier>) => {
        const response = await apiClient.post('/master-data/suppliers', data);
        return response.data;
    },

    updateSupplier: async (id: string, data: Partial<Supplier>) => {
        const response = await apiClient.put(`/master-data/suppliers/${id}`, data);
        return response.data;
    },

    deleteSupplier: async (id: string) => {
        await apiClient.delete(`/master-data/suppliers/${id}`);
    },

    // HSN Codes
    getHsnCodes: async (params?: any) => {
        const response = await apiClient.get('/master-data/hsn-codes', { params });
        return response.data.content || response.data;
    },

    createHsnCode: async (data: Partial<HsnCode>) => {
        const response = await apiClient.post('/master-data/hsn-codes', data);
        return response.data;
    },

    updateHsnCode: async (id: string, data: Partial<HsnCode>) => {
        const response = await apiClient.put(`/master-data/hsn-codes/${id}`, data);
        return response.data;
    },

    deleteHsnCode: async (id: string) => {
        await apiClient.delete(`/master-data/hsn-codes/${id}`);
    },

    // Companies
    getCompanies: async () => {
        const response = await apiClient.get('/master-data/companies');
        return response.data.content || response.data;
    },

    createCompany: async (data: Partial<Company>) => {
        const response = await apiClient.post('/master-data/companies', data);
        return response.data;
    },

    updateCompany: async (id: string, data: Partial<Company>) => {
        const response = await apiClient.put(`/master-data/companies/${id}`, data);
        return response.data;
    },

    deleteCompany: async (id: string) => {
        await apiClient.delete(`/master-data/companies/${id}`);
    },

    // Doctors
    getDoctors: async () => {
        const response = await apiClient.get('/sales/doctors');
        return response.data.content || response.data;
    },

    createDoctor: async (data: Partial<Doctor>) => {
        const response = await apiClient.post('/sales/doctors', data);
        return response.data;
    },

    updateDoctor: async (id: string, data: Partial<Doctor>) => {
        const response = await apiClient.put(`/sales/doctors/${id}`, data);
        return response.data;
    },

    deleteDoctor: async (id: string) => {
        await apiClient.delete(`/sales/doctors/${id}`);
    },

    // Categories
    getCategories: async () => {
        const response = await apiClient.get('/master-data/categories');
        return response.data;
    },

    createCategory: async (data: Partial<Category>) => {
        const response = await apiClient.post('/master-data/categories', data);
        return response.data;
    },

    updateCategory: async (id: string, data: Partial<Category>) => {
        const response = await apiClient.put(`/master-data/categories/${id}`, data);
        return response.data;
    },

    deleteCategory: async (id: string) => {
        await apiClient.delete(`/master-data/categories/${id}`);
    },

    // Customers
    getCustomers: async () => {
        const response = await apiClient.get('/sales/customers');
        return response.data.content || response.data;
    },

    createCustomer: async (data: Partial<Customer>) => {
        const response = await apiClient.post('/sales/customers', data);
        return response.data;
    },

    updateCustomer: async (id: string, data: Partial<Customer>) => {
        const response = await apiClient.put(`/sales/customers/${id}`, data);
        return response.data;
    },

    deleteCustomer: async (id: string) => {
        await apiClient.delete(`/sales/customers/${id}`);
    },

    // Products
    getProducts: async (page: number = 0, size: number = 20) => {
        const response = await apiClient.get('/master-data/products', {
            params: { page, size }
        });
        return response.data;
    },

    getProductById: async (id: string) => {
        const response = await apiClient.get(`/master-data/products/${id}`);
        return response.data;
    },

    createProduct: async (data: ProductRequest) => {
        const response = await apiClient.post('/master-data/products', data);
        return response.data;
    },

    updateProduct: async (id: string, data: ProductRequest) => {
        const response = await apiClient.put(`/master-data/products/${id}`, data);
        return response.data;
    },

    deleteProduct: async (id: string) => {
        await apiClient.delete(`/master-data/products/${id}`);
    },

    searchProducts: async (query: string, page: number = 0, size: number = 20) => {
        const response = await apiClient.get('/master-data/products/search', {
            params: { query, page, size }
        });
        return response.data;
    },

    getProductsByCompany: async (companyId: string) => {
        const response = await apiClient.get(`/master-data/products/company/${companyId}`);
        return response.data;
    },

    getProductsByCategory: async (categoryId: string) => {
        const response = await apiClient.get(`/master-data/products/category/${categoryId}`);
        return response.data;
    },
};
