import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppContext } from '@/contexts/AppContext';
import InteractiveMap from './InteractiveMap';

const getIncidentEmoji = (type: string) => {
  switch (type) {
    case 'fire': return '🔥';
    case 'flood': return '🌊';
    case 'earthquake': return '🏢';
    case 'medical': return '🏥';
    default: return '⚠️';
  }
};

const MapView: React.FC = () => {
  const { state } = useAppContext();
  
  // NYC coordinates for initial view
  const center: [number, number] = [40.7128, -74.0060];

  const getStatusColor = (status: string, isUserSafe: boolean) => {
    if (isUserSafe) return 'bg-success text-success-foreground';
    return status === 'active' ? 'bg-destructive text-destructive-foreground' : 'bg-muted text-muted-foreground';
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Live Relief Map</h1>
          <p className="text-muted-foreground">Real-time view of incidents, resources, and organizations</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Card className="h-[600px]">
              <CardContent className="p-0 h-full">
                <InteractiveMap 
                  center={state.currentUser?.location ? [state.currentUser.location.lat, state.currentUser.location.lng] : [17.5535, 78.4411]}
                  zoom={13}
                />
              </CardContent>
            </Card>
          </div>

          {/* Legend and Stats */}
          <div className="space-y-6">
            {/* Map Legend */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Map Legend</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-destructive rounded-full flex items-center justify-center text-white text-sm">
                    🔥
                  </div>
                  <span className="text-sm">Active Incident</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-success rounded-full flex items-center justify-center text-white text-sm">
                    ✅
                  </div>
                  <span className="text-sm">Resolved/Safe</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-secondary rounded-full flex items-center justify-center text-white text-sm">
                    🏢
                  </div>
                  <span className="text-sm">Organization</span>
                </div>
              </CardContent>
            </Card>

            {/* Live Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Live Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Active Incidents</span>
                    <span className="font-semibold text-destructive">
                      {state.incidents.filter(i => i.status === 'active' && !i.isUserSafe).length}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Resolved Cases</span>
                    <span className="font-semibold text-success">
                      {state.incidents.filter(i => i.status === 'completed' || i.isUserSafe).length}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Organizations</span>
                    <span className="font-semibold text-secondary">
                      {state.users.filter(u => u.role === 'organization').length}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Available Resources</span>
                    <span className="font-semibold text-warning">
                      {state.resources.reduce((sum, r) => sum + r.available, 0)}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Active Volunteers</span>
                    <span className="font-semibold text-primary">
                      {state.users.filter(u => u.role === 'volunteer').length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Incident Types */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Incident Types</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {['fire', 'flood', 'earthquake', 'medical', 'other'].map((type) => {
                  const count = state.incidents.filter(i => i.type === type && i.status === 'active').length;
                  return (
                    <div key={type} className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <span>{getIncidentEmoji(type)}</span>
                        <span className="text-sm capitalize">{type}</span>
                      </div>
                      <span className="text-sm font-medium">{count}</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapView;