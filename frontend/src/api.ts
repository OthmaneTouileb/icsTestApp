import axios from 'axios';

export const userApi = axios.create({
    baseURL: import.meta.env.VITE_USER_API || 'http://localhost:8001',
});

export const productApi = axios.create({
    baseURL: import.meta.env.VITE_PRODUCT_API || 'http://localhost:8002',
});

export const orderApi = axios.create({
    baseURL: import.meta.env.VITE_ORDER_API || 'http://localhost:8003',
});

// Add auth interceptor to all
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const addAuthToken = (config: any) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
};

userApi.interceptors.request.use(addAuthToken);
productApi.interceptors.request.use(addAuthToken);
orderApi.interceptors.request.use(addAuthToken);
