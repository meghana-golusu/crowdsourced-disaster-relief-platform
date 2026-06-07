import React from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AuthWrapper from '@/components/AuthWrapper';

const Index = () => {
  const { state } = useAppContext();

  if (state.currentUser) {
    // Redirect authenticated users to their dashboard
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

    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-accent p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-primary mb-4">CareConnect</h1>
            <p className="text-xl text-muted-foreground mb-8">Uniting for Disaster Relief</p>
            <div className="flex justify-center space-x-4">
              <Button asChild size="lg">
                <Link to={getDashboardLink()}>Go to Dashboard</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/map">View Live Map</Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-primary">🚨 Report Emergency</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Quickly report incidents and get immediate assistance from volunteers and organizations.
                </CardDescription>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-warning">🤝 Volunteer Help</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Join relief efforts by accepting and completing emergency response tasks in your area.
                </CardDescription>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-secondary">🏢 Coordinate Resources</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Manage and dispatch resources, track relief efforts, and coordinate with other organizations.
                </CardDescription>
              </CardContent>
            </Card>
          </div>

          <div className="mt-12 text-center">
            <h2 className="text-2xl font-semibold mb-4">Real-time Coordination</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our platform connects those in need with volunteers and relief organizations in real-time. 
              Track incidents on the live map, manage resources efficiently, and ensure help reaches those who need it most.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show login for unauthenticated users
  return <AuthWrapper>{null}</AuthWrapper>;
};

export default Index;
