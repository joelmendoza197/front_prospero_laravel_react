// src/components/ui/Logo.jsx — logo de Próspero (el mismo del menú lateral y del ícono de la pestaña)
import { TrendingUp } from 'lucide-react';

export const Logo = ({ size = 48, conTexto = false, className = '', textoClassName = '' }) => (
    <div className={`flex items-center gap-3 ${className}`}>
        <div style={{ width: size, height: size }}
            className="rounded-2xl bg-brand-primary flex items-center justify-center text-white shadow-lg shrink-0">
            <TrendingUp size={Math.round(size / 2)} aria-hidden="true" />
        </div>
        {conTexto && <span className={`text-xl font-bold tracking-tight uppercase ${textoClassName}`}>Próspero</span>}
    </div>
);
