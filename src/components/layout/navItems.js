// src/components/layout/navItems.js
// Lista única de páginas: la usan el Sidebar y el Navbar.
import { Home, Wallet, CreditCard, PieChart, ArrowLeftRight, PiggyBank, Target } from 'lucide-react';

export const NAV_ITEMS = [
    { to: '/dashboard',     label: 'Inicio',               icon: Home },
    { to: '/ingresos',      label: 'Registro de Ingresos', icon: Wallet },
    { to: '/deudas',        label: 'Deudas',               icon: CreditCard },
    { to: '/presupuestos',  label: 'Presupuestos',         icon: PieChart },
    { to: '/transacciones', label: 'Gastos',               icon: ArrowLeftRight },
    { to: '/ahorros',       label: 'Ahorros',              icon: PiggyBank },
    { to: '/metas',         label: 'Metas',                icon: Target },
];
