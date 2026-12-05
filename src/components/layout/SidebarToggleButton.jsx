import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

// Mismo estilo que el botón de tema para que el navbar se vea uniforme
export const SidebarToggleButton = ({ isCollapsed, onToggle }) => {
    return (
        <button
            onClick={onToggle}
            title={isCollapsed ? 'Mostrar menú' : 'Ocultar menú'}
            aria-label={isCollapsed ? 'Mostrar menú' : 'Ocultar menú'}
            aria-expanded={!isCollapsed}
            className="p-2 rounded-xl bg-brand-soft text-brand-primary border border-brand-primary/20 hover:opacity-80 transition-all shrink-0"
        >
            {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
    );
};
