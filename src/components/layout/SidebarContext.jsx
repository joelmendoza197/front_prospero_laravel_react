import { createContext, useContext, useEffect, useState } from 'react';

const SidebarContext = createContext();

export const SidebarProvider = ({ children }) => {
    // Recuerda si el menú estaba oculto entre recargas y al cambiar de página
    const [isCollapsed, setIsCollapsed] = useState(
        () => localStorage.getItem('sidebar_collapsed') === 'true'
    );

    useEffect(() => {
        localStorage.setItem('sidebar_collapsed', String(isCollapsed));
    }, [isCollapsed]);

    return (
        <SidebarContext.Provider value={{
            isCollapsed,
            onToggle: () => setIsCollapsed(prev => !prev)
        }}>
            {children}
        </SidebarContext.Provider>
    );
};

export const useSidebar = () => useContext(SidebarContext);
