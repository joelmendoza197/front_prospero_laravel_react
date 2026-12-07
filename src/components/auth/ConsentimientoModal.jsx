// src/components/auth/ConsentimientoModal.jsx
// Si el usuario no aceptó la versión vigente de los Términos y la Política de Privacidad,
// se le pide aceptarla antes de seguir usando la plataforma (registro del consentimiento).
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import api from '../../api/axios';
import { actualizarUsuario, cerrarSesion } from '../../auth/session';
import { useUsuario } from '../../hooks/useUsuario';

export const ConsentimientoModal = () => {
    const usuario = useUsuario();
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState(null);

    // Datos frescos del servidor (la sesión pudo iniciarse antes de una nueva versión de los términos)
    useEffect(() => {
        api.get('/perfil').then(({ data }) => actualizarUsuario(data)).catch(() => {});
    }, []);

    if (!usuario?.terminos_pendientes) return null;

    const aceptar = async () => {
        setGuardando(true); setError(null);
        try {
            const { data } = await api.post('/perfil/aceptar-terminos');
            actualizarUsuario(data);
        } catch {
            setError('No se pudo registrar tu aceptación. Intenta de nuevo.');
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-4" role="dialog" aria-modal="true" aria-labelledby="consent-titulo">
            <div className="bg-brand-surface rounded-2xl shadow-2xl w-full max-w-md p-6 border border-brand-soft">
                <ShieldCheck size={36} className="text-brand-primary mb-3" />
                <h2 id="consent-titulo" className="text-lg font-bold text-brand-text mb-2">Términos y Política de Privacidad</h2>
                <p className="text-sm text-brand-muted mb-4">
                    Para seguir usando Próspero necesitamos que leas y aceptes nuestros{' '}
                    <Link to="/terminos" target="_blank" className="text-brand-primary font-semibold underline">Términos del Servicio</Link> y nuestra{' '}
                    <Link to="/privacidad" target="_blank" className="text-brand-primary font-semibold underline">Política de Privacidad</Link>.
                    Explican qué datos guardamos, para qué y cómo puedes descargarlos o eliminarlos.
                </p>
                {error && <p className="text-xs text-red-500 mb-3">{error}</p>}
                <div className="flex justify-end gap-3">
                    <button onClick={() => cerrarSesion('manual')} className="px-4 py-2 rounded-xl text-sm text-brand-muted hover:bg-brand-soft transition">
                        Cerrar sesión
                    </button>
                    <button onClick={aceptar} disabled={guardando}
                        className="px-5 py-2 rounded-xl bg-brand-primary text-white text-sm hover:opacity-90 transition disabled:opacity-50">
                        {guardando ? 'Guardando...' : 'Leí y acepto'}
                    </button>
                </div>
            </div>
        </div>
    );
};
