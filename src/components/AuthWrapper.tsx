import React, { useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import Login from './Login';

interface AuthWrapperProps {
  children: React.ReactNode;
  requiredRole?: 'user' | 'volunteer' | 'organization';
}

const AuthWrapper: React.FC<AuthWrapperProps> = ({ children, requiredRole }) => {
  const { state } = useAppContext();

  useEffect(() => {
    // Check for saved user session
    const savedUser = localStorage.getItem('careconnect-current-user');
    if (savedUser && !state.currentUser) {
      try {
        const user = JSON.parse(savedUser);
        // Dispatch to set user would be handled by Login component
      } catch (error) {
        console.error('Error loading saved user:', error);
        localStorage.removeItem('careconnect-current-user');
      }
    }
  }, [state.currentUser]);

  if (!state.currentUser) {
    return <Login />;
  }

  if (requiredRole && state.currentUser.role !== requiredRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-4">
            You don't have permission to access this page.
          </p>
          <p className="text-sm text-muted-foreground">
            Current role: <span className="font-medium">{state.currentUser.role}</span>
            {requiredRole && (
              <>
                <br />
                Required role: <span className="font-medium">{requiredRole}</span>
              </>
            )}
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthWrapper;