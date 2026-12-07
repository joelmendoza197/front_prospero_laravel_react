import { Navigate } from 'react-router-dom';
import { haySesion } from '../auth/session';

// Login y registro: si ya hay sesión, ir directo al Inicio
const PublicRoute = ({ children }) => (haySesion() ? <Navigate to="/dashboard" replace /> : children);

export default PublicRoute;
