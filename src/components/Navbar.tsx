import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom'; // ✅ Add useNavigate
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/contexts/AppContext';
import { toast } from 'react-toastify';

const Navbar: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate(); // ✅ Create navigate instance

  const handleLogout = () => {
    dispatch({ type: 'SET_USER', payload: null });
    localStorage.removeItem('careconnect-current-user');
    toast.info('Logged out successfully');

    navigate('/'); // ✅ Redirect to login/home page after logout
  };

  const getDashboardLink = () => {
    switch (state.currentUser?.role) {
      case 'user':
        return '/user-dashboard';
      case 'volunteer':
        return '/volunteer-dashboard';
      case 'organization':
        return '/organization-dashboard';
      default:
        return '/';
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-primary">
              CareConnect
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {state.currentUser ? (
              <>
                <Link
                  to={getDashboardLink()}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    isActive(getDashboardLink())
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-accent'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/map"
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    isActive('/map')
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-accent'
                  }`}
                >
                  Live Map
                </Link>
                <div className="text-sm text-muted-foreground">
                  {state.currentUser.name} ({state.currentUser.role})
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <Button asChild>
                <Link to="/">Login</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
