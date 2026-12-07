// src/api/axios.js — cliente HTTP único de la app
import axios from 'axios';
import { getToken, cerrarSesion } from '../auth/session';

const api = axios.create({
    // Se configura con REACT_APP_API_URL (ver .env.example); por defecto, la API local
    baseURL: process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
});

api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// 401 con token = sesión vencida o revocada -> volver al login.
// (Un 401 sin token, p. ej. credenciales incorrectas en /login, lo maneja la propia pantalla.)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const conToken = !!error.config?.headers?.Authorization;
        // _sinRedireccion: la petición maneja el cierre por su cuenta (p. ej. el logout)
        if (error.response?.status === 401 && conToken && !error.config?._sinRedireccion) {
            cerrarSesion('expirada');
        }
        return Promise.reject(error);
    }
);

export default api;
