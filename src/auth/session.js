// src/auth/session.js
// Único lugar que guarda, consulta y cierra la sesión.

export const LOGIN_PATH = '/';                 // la pantalla de login es la raíz
export const IDLE_MINUTOS = 60;                // cierre por inactividad

const K = { token: 'token', user: 'user_data', actividad: 'ultima_actividad', motivo: 'motivo_cierre' };

export const MOTIVOS = {
    inactividad: 'Tu sesión se cerró por inactividad. Vuelve a iniciar sesión.',
    expirada:    'Tu sesión expiró. Vuelve a iniciar sesión.',
    manual:      null, // cierre voluntario: sin mensaje
    cuenta_eliminada: 'Tu cuenta y todos tus datos fueron eliminados.',
};

export const getToken = () => localStorage.getItem(K.token);
export const haySesion = () => !!getToken();

export const guardarSesion = (token, user) => {
    localStorage.setItem(K.token, token);
    localStorage.setItem(K.user, JSON.stringify(user));
    marcarActividad();
};

export const marcarActividad = () => localStorage.setItem(K.actividad, String(Date.now()));

export const minutosInactivo = () => {
    const t = parseInt(localStorage.getItem(K.actividad), 10);
    return t ? (Date.now() - t) / 60000 : 0;
};

let cerrando = false;

/**
 * Borra la sesión local y vuelve al login principal.
 * Se usa recarga completa (no navigate) para limpiar todo el estado de React.
 */
export const cerrarSesion = (motivo = 'manual') => {
    if (cerrando) return; // varias peticiones con 401 a la vez: un solo cierre
    cerrando = true;
    localStorage.removeItem(K.token);
    localStorage.removeItem(K.user);
    localStorage.removeItem(K.actividad);
    if (MOTIVOS[motivo]) sessionStorage.setItem(K.motivo, motivo);
    window.location.replace(LOGIN_PATH);
};

/** Mensaje del último cierre (se muestra una sola vez en el login). */
export const tomarMotivoCierre = () => {
    const m = sessionStorage.getItem(K.motivo);
    sessionStorage.removeItem(K.motivo);
    return m ? MOTIVOS[m] : null;
};

/* Usuario en sesión ---------------------------------------------------------- */
const EVENTO_USUARIO = 'usuario-actualizado';

export const getUsuario = () => {
    try { return JSON.parse(localStorage.getItem(K.user)) || null; } catch { return null; }
};

/** Guarda los datos nuevos del usuario y avisa a los componentes que los muestran. */
export const actualizarUsuario = (user) => {
    localStorage.setItem(K.user, JSON.stringify(user));
    window.dispatchEvent(new Event(EVENTO_USUARIO));
};

export const suscribirUsuario = (fn) => {
    const alStorage = (e) => { if (e.key === K.user) fn(); }; // cambios desde otra pestaña
    window.addEventListener(EVENTO_USUARIO, fn);
    window.addEventListener('storage', alStorage);
    return () => {
        window.removeEventListener(EVENTO_USUARIO, fn);
        window.removeEventListener('storage', alStorage);
    };
};
