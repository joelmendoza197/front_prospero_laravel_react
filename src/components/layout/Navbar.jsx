// src/components/layout/Navbar.jsx
// Barra superior común a todas las páginas internas.
import { useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useSidebar } from './SidebarContext';
import { SidebarToggleButton } from './SidebarToggleButton';
import { ThemeToggle } from '../ui/ThemeTooggle';
import { NAV_ITEMS, PAGINAS_EXTRA } from './navItems';

export const Navbar = () => {
    const { isCollapsed, onToggle } = useSidebar();
    const { pathname } = useLocation();
    const actual = [...NAV_ITEMS, ...PAGINAS_EXTRA].find((item) => pathname.startsWith(item.to));
    const Icon = actual?.icon;

    return (
        <header className="sticky top-0 z-30 h-16 px-8 flex items-center justify-between gap-4
            bg-brand-bg/80 backdrop-blur border-b border-brand-border transition-colors duration-500">
            <div className="flex items-center gap-4 min-w-0">
                <SidebarToggleButton isCollapsed={isCollapsed} onToggle={onToggle} />

                {/* Ubicación actual */}
                <nav aria-label="Ubicación" className="flex items-center gap-2 text-sm min-w-0">
                    <span className="text-brand-subtle hidden sm:inline">Próspero</span>
                    <ChevronRight size={14} className="text-brand-subtle hidden sm:inline shrink-0" />
                    {Icon && <Icon size={16} className="text-brand-primary shrink-0" />}
                    <span className="font-semibold text-brand-text truncate">{actual?.label ?? 'Página'}</span>
                </nav>
            </div>

            <ThemeToggle />
        </header>
    );
};
