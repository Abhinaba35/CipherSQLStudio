import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const adminId = localStorage.getItem('adminId');
  
  if (!adminId) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

export default ProtectedRoute;

