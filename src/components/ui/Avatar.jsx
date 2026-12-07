// src/components/ui/Avatar.jsx — foto de perfil o iniciales
import { useState, useEffect } from 'react';
import { iniciales } from '../../hooks/useUsuario';

export const Avatar = ({ usuario, size = 40, className = '' }) => {
    const [fallo, setFallo] = useState(false);
    useEffect(() => { setFallo(false); }, [usuario?.avatar]);

    const estilo = { width: size, height: size, fontSize: size * 0.38 };
    if (usuario?.avatar && !fallo) {
        return (
            <img src={usuario.avatar} alt={`Foto de ${usuario.name}`} style={estilo} onError={() => setFallo(true)}
                className={`rounded-full object-cover shrink-0 shadow-md ${className}`} />
        );
    }
    return (
        <div style={estilo} aria-hidden="true"
            className={`rounded-full bg-brand-primary flex items-center justify-center text-white font-bold shrink-0 shadow-md ${className}`}>
            {iniciales(usuario?.name)}
        </div>
    );
};
