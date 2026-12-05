// src/services/dashboardService.js
import api from '../api/axios';

export const dashboardService = {
    // mes en formato YYYY-MM
    get: (mes) => api.get(`/dashboard?mes=${mes}`),
};
