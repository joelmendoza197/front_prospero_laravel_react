import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { IdleTimer } from '../auth/IdleTimer';
import { ConsentimientoModal } from '../auth/ConsentimientoModal';
import { SidebarProvider, useSidebar } from './SidebarContext';

const Layout = ({ children }) => {
    const { isCollapsed } = useSidebar();

    return (
        <div className="flex min-h-screen bg-brand-bg transition-colors duration-500">
            {/* Cierre por inactividad en todas las páginas internas */}
            <IdleTimer />
            {/* Pide aceptar los Términos y la Privacidad si hay una versión nueva */}
            <ConsentimientoModal />
            <Sidebar isCollapsed={isCollapsed} />
            <div className="flex-1 min-w-0 min-h-screen flex flex-col bg-brand-bg transition-colors duration-500">
                <Navbar />
                {children}
            </div>
        </div>
    );
};

export const DashboardLayout = ({ children }) => (
    <SidebarProvider>
        <Layout>{children}</Layout>
    </SidebarProvider>
);