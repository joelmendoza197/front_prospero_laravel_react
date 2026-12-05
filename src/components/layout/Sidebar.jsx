import { SidebarHeader } from './SidebarHeader';
import { NavItem } from './NavItem';
import { UserMenu } from './UserMenu';
import { NAV_ITEMS } from './navItems';

export const Sidebar = ({ isCollapsed }) => {
    return (
        <aside className={`sticky top-0 h-screen transition-all duration-300 ease-in-out bg-brand-panel p-4 flex flex-col justify-between border-r border-brand-soft shadow-xl
            ${isCollapsed ? 'w-20' : 'w-64'}`}
        >
            <div className="flex flex-col gap-2">
                <SidebarHeader isCollapsed={isCollapsed} />
                
                <hr className="border-brand-soft mb-6" />

                <div className={isCollapsed ? 'px-0' : 'px-2'}>
                    {!isCollapsed && (
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                            Menu Principal
                        </p>
                    )}
                    <nav className="flex flex-col gap-2">
                        {NAV_ITEMS.map(({ to, label, icon }) => (
                            <NavItem key={to} icon={icon} label={label} to={to} isCollapsed={isCollapsed} />
                        ))}
                    </nav>
                </div>
            </div>
            <UserMenu isCollapsed={isCollapsed} />
        </aside>
    );
};