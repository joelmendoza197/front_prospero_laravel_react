import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { SidebarProvider, useSidebar } from './SidebarContext';

const Layout = ({ children }) => {
    const { isCollapsed } = useSidebar();

    return (
        <div className="flex min-h-screen bg-brand-bg transition-colors duration-500">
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