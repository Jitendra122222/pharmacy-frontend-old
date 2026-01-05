import { create } from 'zustand';
import { authAPI, LoginRequest } from '@/api/auth';

interface User {
    username: string;
    email: string;
    roles: string[];
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;

    login: (credentials: LoginRequest) => Promise<void>;
    logout: () => void;
    setUser: (user: User) => void;
    clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    token: localStorage.getItem('token'),
    isAuthenticated: !!localStorage.getItem('token'),
    isLoading: false,
    error: null,

    login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
            const data = await authAPI.login(credentials);

            const user = {
                username: data.username,
                email: data.email,
                roles: data.roles,
            };

            localStorage.setItem('token', data.accessToken);
            localStorage.setItem('user', JSON.stringify(user));

            set({
                user,
                token: data.accessToken,
                isAuthenticated: true,
                isLoading: false,
                error: null,
            });
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || 'Login failed';
            set({
                error: errorMessage,
                isLoading: false,
            });
            throw error;
        }
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        set({
            user: null,
            token: null,
            isAuthenticated: false,
            error: null,
        });
    },

    setUser: (user) => {
        localStorage.setItem('user', JSON.stringify(user));
        set({ user });
    },

    clearError: () => set({ error: null }),
}));
