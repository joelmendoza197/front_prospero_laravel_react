// src/components/auth/ReenviarCorreo.jsx
// Botón "Reenviar correo" con espera de 60 s entre envíos y manejo del límite del servidor (429).
import { useEffect, useState } from 'react';

const ESPERA = 60;

export const ReenviarCorreo = ({ onReenviar, texto = 'Reenviar correo', className = '' }) => {
    const [restante, setRestante] = useState(0);
    const [enviando, setEnviando] = useState(false);
    const [msg, setMsg] = useState(null);

    useEffect(() => {
        if (restante <= 0) return;
        const t = setTimeout(() => setRestante((r) => r - 1), 1000);
        return () => clearTimeout(t);
    }, [restante]);

    const reenviar = async () => {
        setEnviando(true); setMsg(null);
        try {
            const r = await onReenviar();
            setMsg({ ok: true, t: r?.data?.message || 'Te enviamos un nuevo enlace.' });
            setRestante(ESPERA);
        } catch (e) {
            if (e.response?.status === 429) {
                setMsg({ ok: false, t: 'Hiciste muchos intentos. Espera un minuto y vuelve a probar.' });
                setRestante(ESPERA);
            } else {
                setMsg({ ok: false, t: e.response?.data?.message || 'No se pudo reenviar el correo.' });
            }
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className={className}>
            <button type="button" onClick={reenviar} disabled={enviando || restante > 0}
                className="text-sm font-bold text-brand-primary hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed">
                {enviando ? 'Enviando...' : restante > 0 ? `${texto} (${restante} s)` : texto}
            </button>
            {msg && <p role="status" className={`text-xs mt-1 ${msg.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>{msg.t}</p>}
        </div>
    );
};
