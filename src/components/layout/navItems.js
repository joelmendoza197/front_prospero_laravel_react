// src/components/layout/navItems.js
// Lista única de páginas: la usan el Sidebar y el Navbar.
import { Home, Wallet, CreditCard, PieChart, ArrowLeftRight, PiggyBank, Target, Settings } from 'lucide-react';

export const NAV_ITEMS = [
    { to: '/dashboard',     label: 'Inicio',               icon: Home },
    { to: '/ingresos',      label: 'Registro de Ingresos', icon: Wallet },
    { to: '/deudas',        label: 'Deudas',               icon: CreditCard },
    { to: '/presupuestos',  label: 'Presupuestos',         icon: PieChart },
    { to: '/gastos',        label: 'Gastos',               icon: ArrowLeftRight },
    { to: '/ahorros',       label: 'Ahorros',              icon: PiggyBank },
    { to: '/metas',         label: 'Metas',                icon: Target },
];

// Páginas que no aparecen en el menú lateral, pero sí en la ubicación del Navbar
export const PAGINAS_EXTRA = [
    { to: '/settings', label: 'Configuración', icon: Settings },
];
