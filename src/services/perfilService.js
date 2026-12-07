// src/services/perfilService.js
import api from '../api/axios';

export const perfilService = {
    get:            ()         => api.get('/perfil'),
    update:         (data)     => api.put('/perfil', data),
    cambiarPassword:(data)     => api.put('/perfil/password', data),
    subirAvatar:    (archivo)  => {
        const fd = new FormData();
        fd.append('avatar', archivo);
        return api.post('/perfil/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    eliminarAvatar: ()         => api.delete('/perfil/avatar'),
    reenviarCambioCorreo: ()   => api.post('/perfil/correo-pendiente/reenviar'),
    cancelarCambioCorreo: ()   => api.delete('/perfil/correo-pendiente'),
};
