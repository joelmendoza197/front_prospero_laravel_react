// src/services/gastoService.js
import api from '../api/axios';

export const gastoService = {
    getByMes: (mes)      => api.get(`/gastos?mes=${mes}`),
    create:   (data)     => api.post('/gastos', data),
    update:   (id, data) => api.put(`/gastos/${id}`, data),
    delete:   (id)       => api.delete(`/gastos/${id}`),
};
