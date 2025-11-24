import axios, { type AxiosInstance } from 'axios';


const API_BASE_URL: string = 'http://localhost:2608/api'; 

const apiClient: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});


apiClient.interceptors.request.use(
    config => {
        const token = sessionStorage.getItem('authToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`; 
        }
        return config;
    },
    error => {
        return Promise.reject(error);
    }
);

export default apiClient;