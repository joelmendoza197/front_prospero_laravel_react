// src/pages/Login/useLogin.js
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { guardarSesion } from '../../auth/session';

export const useLogin = () => {
    const [values, setValues] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [sinConfirmar, setSinConfirmar] = useState(null); // correo de una cuenta sin confirmar
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setErrors({});
        setSinConfirmar(null);
        try {
            const response = await api.post('/login', values);
            guardarSesion(response.data.token, response.data.user);
            navigate('/dashboard', { replace: true });
        } catch (error) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors);
            } else if (error.response?.status === 401) {
                setErrors({ email: ['Credenciales incorrectas'] });
            } else if (error.response?.data?.code === 'correo_no_verificado') {
                setSinConfirmar(error.response.data.email);
            } else if (error.response?.status === 429) {
                setErrors({ email: ['Demasiados intentos. Espera un minuto.'] });
            }
        }
    };

    const handleChange = (e) => {
        setValues({ ...values, [e.target.name]: e.target.value });
    };

    return { values, errors, sinConfirmar, handleChange, handleLogin };
};