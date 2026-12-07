import { useUsuario } from '../../hooks/useUsuario';
import { Logo } from '../ui/Logo';

export const SidebarHeader = ({ isCollapsed }) => {
    const usuario = useUsuario();
    const householdName = usuario?.household_name
        ? `Familia ${usuario.household_name}`
        : usuario ? `Hogar de: ${usuario.name}` : 'Mi Hogar';

    return (
        <div className={`flex items-center gap-3 px-2 mb-6 transition-all duration-300 ${isCollapsed ? 'justify-center' : 'flex-row'}`}>
            <Logo size={48} />

            {!isCollapsed && (
                <div className="overflow-hidden animate-in fade-in duration-500">
                    <h2 className="font-bold text-white text-lg leading-tight truncate">Prospero</h2>
                    <p className="text-[10px] text-gray-400 truncate font-medium uppercase tracking-wider">
                        {householdName}
                    </p>
                </div>
            )}
        </div>
    );
};