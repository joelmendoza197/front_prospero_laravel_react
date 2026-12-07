// src/components/ui/Input.jsx
import React from 'react';
import { Mail, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Input = ({ 
    label, 
    error, 
    type, 
    name, 
    placeholder, 
    showForgotPassword = false, // Propiedad nueva, por defecto desactivada
    icon,                       // ícono propio; si no se indica, se elige según el tipo
    ...props 
}) => {
    const isPassword = type === 'password';
    
    return (
        <div className="w-full mb-5 text-left">
            <div className="flex justify-between items-end mb-1.5">
                {label && <label className="text-sm font-bold text-brand-text">{label}</label>}
                
                {/* Solo se muestra si es password Y si la prop es true */}
                {isPassword && showForgotPassword && (
                    <Link to="/recuperar-contrasena" className="text-xs font-bold text-brand-primary hover:underline">
                        ¿Olvidaste tu contraseña?
                    </Link>
                )}
            </div>
            <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-subtle group-focus-within:text-brand-primary transition-colors">
                    {icon ?? (type === 'email' ? <Mail size={18} /> : <Lock size={18} />)}
                </div>
                <input 
                    name={name}
                    type={type}
                    placeholder={placeholder}
                    className={`w-full pl-11 pr-10 py-3.5 bg-brand-surface/60 text-brand-text placeholder:text-brand-subtle border rounded-xl outline-none transition-all
                    ${error ? 'border-red-500 bg-red-50 dark:bg-red-950/30' : 'border-brand-border focus:border-brand-primary focus:bg-brand-surface shadow-sm'}`}
                    {...props}
                />
            </div>
            {error && <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 font-bold">{error[0]}</p>}
        </div>
    );
};