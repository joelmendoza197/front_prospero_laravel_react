// src/services/ahorroService.js
import api from '../api/axios';

export const ahorroService = {
    getAll:  ()         => api.get('/ahorros'),
    create:  (data)     => api.post('/ahorros', data),       // depósito
    update:  (id, data) => api.put(`/ahorros/${id}`, data),
    delete:  (id)       => api.delete(`/ahorros/${id}`),
    retirar: (data)     => api.post('/ahorros/retirar', data),
};
