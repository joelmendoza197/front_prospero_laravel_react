// src/hooks/useUsuario.js — usuario en sesión, se actualiza al guardar cambios en Configuración
import { useEffect, useState } from 'react';
import { getUsuario, suscribirUsuario } from '../auth/session';

export const iniciales = (nombre) =>
    nombre ? nombre.trim().split(/\s+/).map((n) => n[0]).join('').toUpperCase().slice(0, 2) : 'U';

export const useUsuario = () => {
    const [usuario, setUsuario] = useState(getUsuario);
    useEffect(() => suscribirUsuario(() => setUsuario(getUsuario())), []);
    return usuario;
};
