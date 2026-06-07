import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useAppContext, type Incident } from '@/contexts/AppContext';
import { toast } from 'react-toastify';

const UserDashboard: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [isReporting, setIsReporting] = useState(false);
  const [incidentForm, setIncidentForm] = useState({
    name: '',
    type: 'other' as Incident['type'],
    description: '',
    address: ''
  });

  const userIncidents = state.incidents.filter(incident => 
    incident.reportedBy === state.currentUser?.id
  );

  const nearbyResources = state.resources.slice(0, 3); // Mock nearby resources
  const availableVolunteers = state.users.filter(u => u.role === 'volunteer').slice(0, 3);

  const handleReportIncident = () => {
    if (!incidentForm.name.trim() || !incidentForm.description.trim() || !incidentForm.address.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    const newIncident: Incident = {
      id: Date.now().toString(),
      name: incidentForm.name,
      location: {
        lat: 40.7128 + (Math.random() - 0.5) * 0.1,
        lng: -74.0060 + (Math.random() - 0.5) * 0.1,
        address: incidentForm.address
      },
      type: incidentForm.type,
      description: incidentForm.description,
      time: new Date().toISOString(),
      status: 'active',
      isUserSafe: false,
      reportedBy: state.currentUser?.id || ''
    };

    dispatch({ type: 'ADD_INCIDENT', payload: newIncident });
    setIncidentForm({ name: '', type: 'other', description: '', address: '' });
    setIsReporting(false);
    toast.success('Incident reported successfully. Help is on the way!');
  };

  const markSafe = (incidentId: string) => {
    dispatch({
      type: 'UPDATE_INCIDENT',
      payload: {
        id: incidentId,
        updates: { isUserSafe: true, status: 'completed' }
      }
    });
    toast.success('Marked as safe. Thank you for the update!');
  };

  const getStatusColor = (status: string, isUserSafe: boolean) => {
    if (isUserSafe) return 'bg-success text-success-foreground';
    return status === 'active' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground';
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">User Dashboard</h1>
          <p className="text-muted-foreground">Report incidents and track your safety status</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Report Incident */}
          <div className="lg:col-span-2">
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="text-primary">Report Emergency</CardTitle>
                <CardDescription>
                  Report an incident to get immediate assistance
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!isReporting ? (
                  <Button 
                    onClick={() => setIsReporting(true)}
                    className="w-full h-16 text-lg"
                    size="lg"
                  >
                    🚨 Report Emergency
                  </Button>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="incident-name">Emergency Title</Label>
                      <Input
                        id="incident-name"
                        placeholder="e.g., Apartment fire on 5th floor"
                        value={incidentForm.name}
                        onChange={(e) => setIncidentForm({ ...incidentForm, name: e.target.value })}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="incident-type">Emergency Type</Label>
                      <Select value={incidentForm.type} onValueChange={(value: any) => setIncidentForm({ ...incidentForm, type: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fire">🔥 Fire</SelectItem>
                          <SelectItem value="flood">🌊 Flood</SelectItem>
                          <SelectItem value="earthquake">🏢 Earthquake</SelectItem>
                          <SelectItem value="medical">🏥 Medical Emergency</SelectItem>
                          <SelectItem value="other">⚠️ Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="incident-address">Location Address</Label>
                      <Input
                        id="incident-address"
                        placeholder="e.g., 123 Main St, New York, NY"
                        value={incidentForm.address}
                        onChange={(e) => setIncidentForm({ ...incidentForm, address: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="incident-description">Description</Label>
                      <Textarea
                        id="incident-description"
                        placeholder="Describe the situation in detail..."
                        value={incidentForm.description}
                        onChange={(e) => setIncidentForm({ ...incidentForm, description: e.target.value })}
                        rows={3}
                      />
                    </div>

                    <div className="flex space-x-2">
                      <Button onClick={handleReportIncident} className="flex-1">
                        Submit Report
                      </Button>
                      <Button variant="outline" onClick={() => setIsReporting(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* My Incidents */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>My Reported Incidents</CardTitle>
                <CardDescription>Track your emergency reports and safety status</CardDescription>
              </CardHeader>
              <CardContent>
                {userIncidents.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No incidents reported yet. Stay safe!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {userIncidents.map((incident) => (
                      <div key={incident.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold">{incident.name}</h4>
                            <p className="text-sm text-muted-foreground">{incident.location.address}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(incident.time).toLocaleString()}
                            </p>
                          </div>
                          <Badge className={getStatusColor(incident.status, incident.isUserSafe)}>
                            {incident.isUserSafe ? 'Safe' : incident.status}
                          </Badge>
                        </div>
                        <p className="text-sm">{incident.description}</p>
                        {incident.status === 'active' && !incident.isUserSafe && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => markSafe(incident.id)}
                            className="border-success text-success hover:bg-success hover:text-success-foreground"
                          >
                            ✅ Mark as Safe
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Nearby Organizations */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Nearby Organizations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {state.users.filter(u => u.role === 'organization').map((org) => (
                    <div key={org.id} className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                        🏢
                      </div>
                      <div>
                        <p className="font-medium text-sm">{org.name}</p>
                        <p className="text-xs text-muted-foreground">0.5 km away</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Available Volunteers */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Available Volunteers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {availableVolunteers.map((volunteer) => (
                    <div key={volunteer.id} className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-warning rounded-full flex items-center justify-center">
                        🤝
                      </div>
                      <div>
                        <p className="font-medium text-sm">{volunteer.name}</p>
                        <p className="text-xs text-muted-foreground">Available</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Available Resources */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Available Resources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {nearbyResources.map((resource) => (
                    <div key={resource.id} className="space-y-1">
                      <p className="font-medium text-sm">{resource.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {resource.available}/{resource.quantity} available
                      </p>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-success h-2 rounded-full" 
                          style={{ width: `${(resource.available / resource.quantity) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;