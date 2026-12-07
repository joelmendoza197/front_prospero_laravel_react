// src/services/presupuestoService.js
import api from '../api/axios';

export const presupuestoService = {
    getByMes:     (mes)               => api.get(`/presupuestos?mes=${mes}`),
    create:       (data)              => api.post('/presupuestos', data),
    update:       (id, data)          => api.put(`/presupuestos/${id}`, data),
    delete:       (id)                => api.delete(`/presupuestos/${id}`),
    createItem:   (id, data)          => api.post(`/presupuestos/${id}/items`, data),
    updateItem:   (id, itemId, data)  => api.put(`/presupuestos/${id}/items/${itemId}`, data),
    deleteItem:   (id, itemId)        => api.delete(`/presupuestos/${id}/items/${itemId}`),

    // Plantillas
    getPlantillas:   ()          => api.get('/plantillas'),
    guardarPlantilla:(id, nombre, modo) => api.post(`/presupuestos/${id}/plantilla`, { nombre, modo }),
    deletePlantilla: (id)        => api.delete(`/plantillas/${id}`),

    // Cierre de mes
    getCierre:   (mes)  => api.get(`/cierres/${mes}`),
    cerrarMes:   (data) => api.post('/cierres', data),
    reabrirMes:  (mes)  => api.delete(`/cierres/${mes}`),
};