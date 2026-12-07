import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, LogOut, ChevronUp } from 'lucide-react';
import api from '../../api/axios';
import { cerrarSesion } from '../../auth/session';
import { useUsuario } from '../../hooks/useUsuario';
import { Avatar } from '../ui/Avatar';

export const UserMenu = ({ isCollapsed = false }) => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    
    // Se actualiza solo al cambiar nombre, correo o foto en Configuración
    const usuario = useUsuario();
    const userData = { name: usuario?.name ?? 'Usuario', email: usuario?.email ?? '' };

    const ref = useRef(null);

    // Cerrar al hacer clic afuera o con Escape
    useEffect(() => {
        if (!isOpen) return;
        const fuera = (e) => { if (ref.current && !ref.current.contains(e.target)) setIsOpen(false); };
        const esc = (e) => { if (e.key === 'Escape') setIsOpen(false); };
        document.addEventListener('mousedown', fuera);
        document.addEventListener('keydown', esc);
        return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', esc); };
    }, [isOpen]);

    // Al contraer/expandir el menú lateral se cierra el popover
    useEffect(() => { setIsOpen(false); }, [isCollapsed]);

    const handleLogout = async () => {
        setIsOpen(false);
        // Revoca el token en el servidor; si ya no vale, igual se cierra la sesión local
        try { await api.post('/logout', null, { _sinRedireccion: true }); } catch { /* sin conexión o token vencido */ }
        cerrarSesion('manual');
    };

    return (
        <div className="relative w-full" ref={ref}>
            {/* Popover: arriba del botón si el menú está abierto; a la derecha si está contraído */}
            {isOpen && (
                <div role="menu"
                    className={`absolute z-50 bg-brand-bg rounded-2xl shadow-xl border border-brand-soft overflow-hidden
                        ${isCollapsed ? 'left-full bottom-0 ml-3 w-60' : 'bottom-full left-0 w-full mb-2'}`}>
                    {/* Contraído no se ve el nombre en el botón: se muestra aquí */}
                    {isCollapsed && (
                        <div className="px-4 py-3 border-b border-brand-soft">
                            <p className="font-bold text-sm text-brand-text truncate">{userData.name}</p>
                            <p className="text-[11px] text-brand-subtle truncate">{userData.email}</p>
                        </div>
                    )}
                    <button role="menuitem"
                        className="w-full flex items-center gap-3 p-4 text-brand-text hover:bg-brand-soft transition-colors border-b border-brand-soft"
                        onClick={() => { setIsOpen(false); navigate('/settings'); }}
                    >
                        <Settings size={18} className="text-brand-subtle" />
                        <span className="font-medium text-sm">Configuración</span>
                    </button>
                    <button role="menuitem"
                        className="w-full flex items-center gap-3 p-4 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        <span className="font-medium text-sm">Cerrar sesión</span>
                    </button>
                </div>
            )}

            {/* Botón de perfil: contraído solo muestra el avatar */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                aria-haspopup="menu" aria-expanded={isOpen}
                title={isCollapsed ? userData.name : undefined}
                className={`w-full flex items-center gap-3 rounded-2xl transition-all duration-300
                    ${isCollapsed ? 'justify-center p-1.5' : 'p-3'}
                    ${isOpen ? 'bg-brand-soft' : 'hover:bg-white/5'}`}
            >
                <Avatar usuario={usuario} size={40} />

                {!isCollapsed && (
                    <>
                        <div className="flex-1 text-left overflow-hidden">
                            <p className={`font-bold text-sm truncate ${isOpen ? 'text-brand-text' : 'text-white'}`}>
                                {userData.name}
                            </p>
                            <p className="text-[11px] text-gray-400 truncate">
                                {userData.email}
                            </p>
                        </div>
                        <ChevronUp
                            size={16}
                            className={`transition-transform duration-300 ${isOpen ? 'rotate-180 text-brand-text' : 'text-gray-500'}`}
                        />
                    </>
                )}
            </button>
        </div>
    );
};
