// src/components/auth/IdleTimer.jsx
// Cierra la sesión tras IDLE_MINUTOS sin actividad. Funciona en todas las páginas
// internas (va en DashboardLayout) y se sincroniza entre pestañas.
import { useEffect } from 'react';
import api from '../../api/axios';
import { IDLE_MINUTOS, marcarActividad, minutosInactivo, cerrarSesion, haySesion } from '../../auth/session';

const EVENTOS = ['mousedown', 'keydown', 'scroll', 'touchstart'];

export const IdleTimer = () => {
    useEffect(() => {
        // Si al abrir la app ya pasó el tiempo (p. ej. pestaña dormida), se cierra de inmediato
        if (minutosInactivo() >= IDLE_MINUTOS) {
            cerrar();
            return;
        }
        marcarActividad();

        // Guardar actividad como mucho cada 10 s (evita escribir en cada scroll)
        let ultimo = 0;
        const alActuar = () => {
            const ahora = Date.now();
            if (ahora - ultimo > 10000) { ultimo = ahora; marcarActividad(); }
        };
        EVENTOS.forEach((e) => document.addEventListener(e, alActuar, { passive: true }));

        // La última actividad se comparte entre pestañas vía localStorage
        const intervalo = setInterval(() => {
            if (minutosInactivo() >= IDLE_MINUTOS) cerrar();
        }, 30000);

        // Si otra pestaña cerró la sesión, esta también vuelve al login
        const alCambiarStorage = (e) => {
            if (e.key === 'token' && !e.newValue) window.location.replace('/');
        };
        window.addEventListener('storage', alCambiarStorage);

        return () => {
            EVENTOS.forEach((e) => document.removeEventListener(e, alActuar));
            clearInterval(intervalo);
            window.removeEventListener('storage', alCambiarStorage);
        };
    }, []);

    return null;
};

// Revoca el token en el servidor (si aún vale) y vuelve al login con el aviso
const cerrar = async () => {
    if (haySesion()) {
        try { await api.post('/logout', null, { _sinRedireccion: true }); } catch { /* ya vencido: da igual */ }
    }
    cerrarSesion('inactividad');
};
