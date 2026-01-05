import axios from 'axios';

export interface LoginRequest {
    username: string;
    password: string;
}

export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    expiresIn: number;
    username: string;
    email: string;
    roles: string[];
}

export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
    role?: string;
}

const AUTH_API_URL = 'http://localhost:8091'; // Direct auth service URL

const authClient = axios.create({
    baseURL: AUTH_API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000, // 10 second timeout
});

// Request interceptor for debugging
authClient.interceptors.request.use(
    (config) => {
        console.log('Auth Request:', config.method?.toUpperCase(), config.url);
        return config;
    },
    (error) => {
        console.error('Auth Request Error:', error);
        return Promise.reject(error);
    }
);

// Response interceptor for debugging
authClient.interceptors.response.use(
    (response) => {
        console.log('Auth Response:', response.status, response.config.url);
        return response;
    },
    (error) => {
        console.error('Auth Response Error:', {
            message: error.message,
            code: error.code,
            status: error.response?.status,
            data: error.response?.data,
        });
        return Promise.reject(error);
    }
);

export const authAPI = {
    login: async (data: LoginRequest): Promise<LoginResponse> => {
        const response = await authClient.post('/login', data);
        return response.data;
    },

    register: async (data: RegisterRequest) => {
        const response = await authClient.post('/register', data);
        return response.data;
    },

    refreshToken: async () => {
        const response = await authClient.post('/refresh');
        return response.data;
    },

    logout: async () => {
        const response = await authClient.post('/logout');
        return response.data;
    },
};
