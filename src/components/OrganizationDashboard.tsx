import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppContext, type Resource } from '@/contexts/AppContext';
import { toast } from 'react-toastify';

const OrganizationDashboard: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [isAddingResource, setIsAddingResource] = useState(false);
  const [resourceForm, setResourceForm] = useState({
    type: 'medical' as Resource['type'],
    name: '',
    quantity: '',
    address: ''
  });

  const nearbyIncidents = state.incidents.filter(incident => incident.status === 'active');
  const myResources = state.resources.filter(resource => 
    resource.organizationId === state.currentUser?.id
  );

  const handleAddResource = () => {
    if (!resourceForm.name.trim() || !resourceForm.quantity || !resourceForm.address.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    const quantity = parseInt(resourceForm.quantity);
    if (isNaN(quantity) || quantity <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    const newResource: Resource = {
      id: Date.now().toString(),
      organizationId: state.currentUser?.id || '',
      type: resourceForm.type,
      name: resourceForm.name,
      quantity: quantity,
      available: quantity,
      location: {
        lat: 40.7505 + (Math.random() - 0.5) * 0.1,
        lng: -73.9934 + (Math.random() - 0.5) * 0.1,
        address: resourceForm.address
      }
    };

    dispatch({ type: 'ADD_RESOURCE', payload: newResource });
    setResourceForm({ type: 'medical', name: '', quantity: '', address: '' });
    setIsAddingResource(false);
    toast.success('Resource added successfully!');
  };

  const updateResourceAvailability = (resourceId: string, newAvailable: number) => {
    const resource = myResources.find(r => r.id === resourceId);
    if (!resource) return;

    if (newAvailable < 0 || newAvailable > resource.quantity) {
      toast.error('Invalid quantity');
      return;
    }

    dispatch({
      type: 'UPDATE_RESOURCE',
      payload: {
        id: resourceId,
        updates: { available: newAvailable }
      }
    });
    toast.success('Resource availability updated');
  };

  const getIncidentIcon = (type: string) => {
    switch (type) {
      case 'fire': return '🔥';
      case 'flood': return '🌊';
      case 'earthquake': return '🏢';
      case 'medical': return '🏥';
      default: return '⚠️';
    }
  };

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'medical': return '🏥';
      case 'food': return '🍎';
      case 'shelter': return '🏠';
      case 'transport': return '🚐';
      case 'equipment': return '🔧';
      default: return '📦';
    }
  };

  const getStatusColor = (available: number, total: number) => {
    const percentage = (available / total) * 100;
    if (percentage > 50) return 'text-success';
    if (percentage > 20) return 'text-warning';
    return 'text-destructive';
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Organization Dashboard</h1>
          <p className="text-muted-foreground">Manage resources and coordinate disaster relief efforts</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="text-2xl font-bold text-primary">{nearbyIncidents.length}</div>
                <div className="ml-2 text-sm text-muted-foreground">Active Incidents</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="text-2xl font-bold text-warning">{myResources.length}</div>
                <div className="ml-2 text-sm text-muted-foreground">Resources</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="text-2xl font-bold text-success">
                  {myResources.reduce((sum, r) => sum + r.available, 0)}
                </div>
                <div className="ml-2 text-sm text-muted-foreground">Available Units</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="text-2xl font-bold text-secondary">
                  {myResources.reduce((sum, r) => sum + (r.quantity - r.available), 0)}
                </div>
                <div className="ml-2 text-sm text-muted-foreground">Dispatched</div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Nearby Incidents */}
          <Card>
            <CardHeader>
              <CardTitle className="text-primary">Nearby Active Incidents</CardTitle>
              <CardDescription>
                Emergency situations that may need your organization's resources
              </CardDescription>
            </CardHeader>
            <CardContent>
              {nearbyIncidents.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No active incidents in your area.</p>
                  <p className="text-sm text-muted-foreground mt-2">Stay prepared! 🛡️</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {nearbyIncidents.slice(0, 5).map((incident) => (
                    <div key={incident.id} className="border rounded-lg p-4 space-y-2">
                      <div className="flex items-start space-x-3">
                        <div className="text-xl">{getIncidentIcon(incident.type)}</div>
                        <div className="flex-1">
                          <h4 className="font-semibold">{incident.name}</h4>
                          <p className="text-sm text-muted-foreground">{incident.location.address}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(incident.time).toLocaleString()}
                          </p>
                          <div className="flex items-center mt-2 space-x-2">
                            <Badge variant={incident.assignedVolunteerId ? "secondary" : "destructive"}>
                              {incident.assignedVolunteerId ? 'Volunteer Assigned' : 'Needs Help'}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              Distance: ~{Math.floor(Math.random() * 5) + 1} km
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resource Management */}
          <Card>
            <CardHeader>
              <CardTitle className="text-warning">My Resources</CardTitle>
              <CardDescription>
                Manage your organization's available resources
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Add Resource Button */}
                {!isAddingResource ? (
                  <Button 
                    onClick={() => setIsAddingResource(true)}
                    className="w-full"
                    variant="outline"
                  >
                    ➕ Add New Resource
                  </Button>
                ) : (
                  <div className="space-y-4 p-4 border rounded-lg">
                    <div className="space-y-2">
                      <Label htmlFor="resource-type">Resource Type</Label>
                      <Select value={resourceForm.type} onValueChange={(value: any) => setResourceForm({ ...resourceForm, type: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="medical">🏥 Medical Supplies</SelectItem>
                          <SelectItem value="food">🍎 Food & Water</SelectItem>
                          <SelectItem value="shelter">🏠 Shelter</SelectItem>
                          <SelectItem value="transport">🚐 Transportation</SelectItem>
                          <SelectItem value="equipment">🔧 Equipment</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="resource-name">Resource Name</Label>
                      <Input
                        id="resource-name"
                        placeholder="e.g., First Aid Kits"
                        value={resourceForm.name}
                        onChange={(e) => setResourceForm({ ...resourceForm, name: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="resource-quantity">Quantity</Label>
                      <Input
                        id="resource-quantity"
                        type="number"
                        placeholder="e.g., 50"
                        value={resourceForm.quantity}
                        onChange={(e) => setResourceForm({ ...resourceForm, quantity: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="resource-address">Location Address</Label>
                      <Input
                        id="resource-address"
                        placeholder="e.g., 123 Relief Center St"
                        value={resourceForm.address}
                        onChange={(e) => setResourceForm({ ...resourceForm, address: e.target.value })}
                      />
                    </div>

                    <div className="flex space-x-2">
                      <Button onClick={handleAddResource} className="flex-1">
                        Add Resource
                      </Button>
                      <Button variant="outline" onClick={() => setIsAddingResource(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {/* Resource List */}
                {myResources.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No resources added yet.</p>
                    <p className="text-sm text-muted-foreground mt-2">Add resources to help with relief efforts!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myResources.map((resource) => (
                      <div key={resource.id} className="border rounded-lg p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="text-lg">{getResourceIcon(resource.type)}</div>
                            <div>
                              <h5 className="font-medium">{resource.name}</h5>
                              <p className="text-xs text-muted-foreground">{resource.location.address}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`font-semibold ${getStatusColor(resource.available, resource.quantity)}`}>
                              {resource.available}/{resource.quantity}
                            </div>
                            <p className="text-xs text-muted-foreground">available</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateResourceAvailability(resource.id, resource.available - 1)}
                            disabled={resource.available <= 0}
                          >
                            Dispatch 1
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateResourceAvailability(resource.id, resource.available + 1)}
                            disabled={resource.available >= resource.quantity}
                          >
                            Return 1
                          </Button>
                        </div>
                        
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-success h-2 rounded-full transition-all" 
                            style={{ width: `${(resource.available / resource.quantity) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default OrganizationDashboard;