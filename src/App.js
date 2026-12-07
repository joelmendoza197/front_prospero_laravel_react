import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register'; // Importa el nuevo componente
import Dashboard from './pages/Dashboard/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';
import Ingresos from './pages/Ingresos/Ingresos';
import Deudas from './pages/Deudas/Deudas';
import Presupuestos from './pages/Presupuestos/Presupuestos';
import Gastos from './pages/Gastos/Gastos';
import Ahorros from './pages/Ahorros/Ahorros';
import Metas from './pages/Metas/Metas';
import Configuracion from './pages/Configuracion/Configuracion';
import VerificarCorreo from './pages/VerificarCorreo/VerificarCorreo';
import RecuperarContrasena from './pages/RecuperarContrasena/RecuperarContrasena';
import RestablecerContrasena from './pages/RecuperarContrasena/RestablecerContrasena';
import DocumentoLegal from './pages/Legal/DocumentoLegal';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        {/* Enlace del correo de confirmación: accesible con o sin sesión */}
        <Route path="/verificar-correo" element={<VerificarCorreo />} />
        {/* Recuperación de contraseña */}
        <Route path="/recuperar-contrasena" element={<PublicRoute><RecuperarContrasena /></PublicRoute>} />
        <Route path="/forgot-password" element={<Navigate to="/recuperar-contrasena" replace />} />
        {/* El enlace del correo funciona con o sin sesión abierta */}
        <Route path="/restablecer-contrasena" element={<RestablecerContrasena />} />
        {/* Documentos legales: públicos */}
        <Route path="/terminos" element={<DocumentoLegal tipo="terminos" />} />
        <Route path="/privacidad" element={<DocumentoLegal tipo="privacidad" />} />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <DashboardLayout>   
                <Dashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } 
        />
        <Route
          path="/ingresos"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Ingresos />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
        <Route path="/deudas" element={
          <ProtectedRoute>
            <DashboardLayout>
              <Deudas />
            </DashboardLayout>
          </ProtectedRoute>
        }/>
        <Route path="/ahorros" element={
          <ProtectedRoute>
            <DashboardLayout>
              <Ahorros />
            </DashboardLayout>
          </ProtectedRoute>
        }/>
        <Route path="/metas" element={
          <ProtectedRoute>
            <DashboardLayout>
              <Metas />
            </DashboardLayout>
          </ProtectedRoute>
        }/>
        <Route path="/settings" element={
          <ProtectedRoute>
            <DashboardLayout>
              <Configuracion />
            </DashboardLayout>
          </ProtectedRoute>
        }/>
        <Route path="/gastos" element={
          <ProtectedRoute>
            <DashboardLayout>
              <Gastos />
            </DashboardLayout>
          </ProtectedRoute>
        }/>
        <Route path="/presupuestos" element={
          <ProtectedRoute>
            <DashboardLayout>
              <Presupuestos />
            </DashboardLayout>
          </ProtectedRoute>
        }/>
        {/* Rutas desconocidas (p. ej. el antiguo /login): al Inicio si hay sesión, si no al login */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;