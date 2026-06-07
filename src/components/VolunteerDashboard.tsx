import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppContext } from '@/contexts/AppContext';
import { toast } from 'react-toastify';

const VolunteerDashboard: React.FC = () => {
  const { state, dispatch } = useAppContext();

  const availableTasks = state.incidents.filter(incident => 
    incident.status === 'active' && !incident.assignedVolunteerId
  );

  const myTasks = state.incidents.filter(incident => 
    incident.assignedVolunteerId === state.currentUser?.id
  );

  const completedTasks = state.incidents.filter(incident => 
    incident.assignedVolunteerId === state.currentUser?.id && incident.status === 'completed'
  );

  const acceptTask = (incidentId: string) => {
    dispatch({
      type: 'UPDATE_INCIDENT',
      payload: {
        id: incidentId,
        updates: { assignedVolunteerId: state.currentUser?.id }
      }
    });
    toast.success('Task accepted! Head to the location to help.');
  };

  const completeTask = (incidentId: string) => {
    dispatch({
      type: 'UPDATE_INCIDENT',
      payload: {
        id: incidentId,
        updates: { status: 'completed' }
      }
    });
    toast.success('Task marked as completed. Great work!');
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

  const getUrgencyLevel = (time: string) => {
    const hoursAgo = (Date.now() - new Date(time).getTime()) / (1000 * 60 * 60);
    if (hoursAgo < 1) return { level: 'High', color: 'bg-destructive text-destructive-foreground' };
    if (hoursAgo < 6) return { level: 'Medium', color: 'bg-warning text-warning-foreground' };
    return { level: 'Low', color: 'bg-muted text-muted-foreground' };
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Volunteer Dashboard</h1>
          <p className="text-muted-foreground">Help those in need by completing relief tasks</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="text-2xl font-bold text-warning">{availableTasks.length}</div>
                <div className="ml-2 text-sm text-muted-foreground">Available Tasks</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="text-2xl font-bold text-primary">{myTasks.filter(t => t.status === 'active').length}</div>
                <div className="ml-2 text-sm text-muted-foreground">Active Tasks</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="text-2xl font-bold text-success">{completedTasks.length}</div>
                <div className="ml-2 text-sm text-muted-foreground">Completed</div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Available Tasks */}
          <Card>
            <CardHeader>
              <CardTitle className="text-warning">Available Tasks</CardTitle>
              <CardDescription>
                Emergency incidents that need volunteer assistance
              </CardDescription>
            </CardHeader>
            <CardContent>
              {availableTasks.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No available tasks at the moment.</p>
                  <p className="text-sm text-muted-foreground mt-2">Thank you for being ready to help! 🙏</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {availableTasks.map((incident) => {
                    const urgency = getUrgencyLevel(incident.time);
                    return (
                      <div key={incident.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-start space-x-3">
                            <div className="text-2xl">{getIncidentIcon(incident.type)}</div>
                            <div>
                              <h4 className="font-semibold">{incident.name}</h4>
                              <p className="text-sm text-muted-foreground">{incident.location.address}</p>
                              <p className="text-sm text-muted-foreground">
                                Reported {new Date(incident.time).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <Badge className={urgency.color}>
                            {urgency.level}
                          </Badge>
                        </div>
                        <p className="text-sm">{incident.description}</p>
                        <Button 
                          onClick={() => acceptTask(incident.id)}
                          className="w-full"
                          size="sm"
                        >
                          🤝 Accept Task
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* My Tasks */}
          <Card>
            <CardHeader>
              <CardTitle className="text-primary">My Active Tasks</CardTitle>
              <CardDescription>
                Tasks you're currently working on
              </CardDescription>
            </CardHeader>
            <CardContent>
              {myTasks.filter(t => t.status === 'active').length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No active tasks assigned.</p>
                  <p className="text-sm text-muted-foreground mt-2">Accept a task from the available list!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {myTasks.filter(t => t.status === 'active').map((incident) => (
                    <div key={incident.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-start space-x-3">
                        <div className="text-2xl">{getIncidentIcon(incident.type)}</div>
                        <div>
                          <h4 className="font-semibold">{incident.name}</h4>
                          <p className="text-sm text-muted-foreground">{incident.location.address}</p>
                          <p className="text-sm text-muted-foreground">
                            Accepted {new Date(incident.time).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm">{incident.description}</p>
                      <Button 
                        onClick={() => completeTask(incident.id)}
                        variant="outline"
                        className="w-full border-success text-success hover:bg-success hover:text-success-foreground"
                        size="sm"
                      >
                        ✅ Mark as Completed
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Completed Tasks */}
        {completedTasks.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-success">Completed Tasks</CardTitle>
              <CardDescription>
                Your contribution to disaster relief efforts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {completedTasks.slice(0, 6).map((incident) => (
                  <div key={incident.id} className="border rounded-lg p-3 opacity-75">
                    <div className="flex items-center space-x-3">
                      <div className="text-lg">{getIncidentIcon(incident.type)}</div>
                      <div>
                        <h5 className="font-medium text-sm">{incident.name}</h5>
                        <p className="text-xs text-muted-foreground">{incident.location.address}</p>
                        <Badge className="bg-success text-success-foreground mt-1 text-xs">
                          Completed
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {completedTasks.length > 6 && (
                <p className="text-sm text-muted-foreground text-center mt-4">
                  And {completedTasks.length - 6} more completed tasks...
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default VolunteerDashboard;