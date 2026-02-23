import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const RedirectToDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // If user is at root path, redirect to dashboard
    if (location.pathname === '/') {
      navigate('/', { replace: true });
    }
  }, [navigate, location.pathname]);

  return null;
};

export default RedirectToDashboard;
