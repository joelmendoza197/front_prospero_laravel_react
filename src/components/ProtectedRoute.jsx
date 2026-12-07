import { Navigate } from 'react-router-dom';
import { haySesion, LOGIN_PATH } from '../auth/session';

const ProtectedRoute = ({ children }) => {
    if (!haySesion()) {
        return <Navigate to={LOGIN_PATH} replace />;
    }
    
    return children;
};

export default ProtectedRoute;