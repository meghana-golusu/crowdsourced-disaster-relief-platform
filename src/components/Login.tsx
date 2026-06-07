import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppContext, type User } from '@/contexts/AppContext';
import { toast } from 'react-toastify';

const Login: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<'user' | 'volunteer' | 'organization'>('user');
  const [isSignup, setIsSignup] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationGranted, setLocationGranted] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);

  const getCurrentLocation = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Geolocation error:', error);
          reject(error);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    });
  };

  const getLocationAddress = async (lat: number, lng: number): Promise<string> => {
    // Since geocoding API requires a valid key, we'll show coordinates instead
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  };

  const handleLocationAccess = async () => {
    setIsGettingLocation(true);
    try {
      const location = await getCurrentLocation();
      const address = await getLocationAddress(location.lat, location.lng);
      setUserLocation({ ...location, address });
      setLocationGranted(true);
      toast.success(`Location granted: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`);
      console.log('Location granted:', location); // Debug log
    } catch (error) {
      toast.error('Location access denied. Please allow location access for accurate positioning.');
      setLocationGranted(false);
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleLogin = () => {
    if (!email.trim()) {
      toast.error('Please enter your email');
      return;
    }

    if (!password.trim()) {
      toast.error('Please enter your password');
      return;
    }

    if (isSignup) {
      handleSignup();
      return;
    }

    // Check if user already exists with correct credentials
    let user = state.users.find(u => 
      u.email?.toLowerCase() === email.toLowerCase() && 
      u.password === password && 
      u.role === selectedRole
    );
    
    if (!user) {
      toast.error('Invalid credentials. Please check your email, password, and role.');
      return;
    }

    dispatch({ type: 'SET_USER', payload: user });
    localStorage.setItem('careconnect-current-user', JSON.stringify(user));
    toast.success(`Welcome back, ${user.name}!`);
  };

  const handleSignup = async () => {
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }

    if (!email.trim()) {
      toast.error('Please enter your email');
      return;
    }

    if (!password.trim()) {
      toast.error('Please enter your password');
      return;
    }

    // Check if user already exists
    const existingUser = state.users.find(u => u.email?.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      toast.error('User with this email already exists. Please sign in instead.');
      return;
    }

    // Use stored location - require location for signup
    if (!userLocation) {
      toast.error('Please grant location access first to sign up.');
      return;
    }
    
    const location = userLocation;
    
    const newUser: User = {
      id: Date.now().toString(),
      name: name.trim(),
      email: email.trim(),
      password: password.trim(),
      role: selectedRole,
      location
    };

    // Add user to state
    dispatch({ type: 'ADD_USER', payload: newUser });
    dispatch({ type: 'SET_USER', payload: newUser });
    localStorage.setItem('careconnect-current-user', JSON.stringify(newUser));
    toast.success(`Welcome to CareConnect, ${newUser.name}!`);
  };

  const quickLogin = (user: User) => {
    dispatch({ type: 'SET_USER', payload: user });
    localStorage.setItem('careconnect-current-user', JSON.stringify(user));
    toast.success(`Welcome back, ${user.name}!`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-accent p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-primary mb-2">CareConnect</h1>
          <p className="text-muted-foreground">Uniting for Disaster Relief</p>
        </div>

        <Card className="border-2">
          <CardHeader>
            <CardTitle>{isSignup ? 'Sign Up' : 'Sign In'}</CardTitle>
            <CardDescription>
              {isSignup 
                ? 'Create your account to join the disaster relief platform' 
                : 'Enter your details to access the disaster relief platform'
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select value={selectedRole} onValueChange={(value: any) => setSelectedRole(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">Affected User</SelectItem>
                  <SelectItem value="volunteer">Volunteer</SelectItem>
                  <SelectItem value="organization">Relief Organization</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isSignup && (
              <div className="space-y-3">
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">📍 Location Access</p>
                  <p className="text-xs text-muted-foreground mb-3">
                    Help us coordinate nearby relief efforts by sharing your location.
                  </p>
                  {userLocation && (
                    <p className="text-xs text-green-600 mb-2 font-medium">
                      📍 Location: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                      {userLocation.address && <span className="block text-gray-500">{userLocation.address}</span>}
                    </p>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleLocationAccess}
                    disabled={isGettingLocation}
                    className="w-full"
                  >
                    {isGettingLocation ? 'Getting Location...' : locationGranted ? '✓ Location Granted' : 'Grant Location Access'}
                  </Button>
                </div>
              </div>
            )}

            <Button 
              onClick={handleLogin} 
              className="w-full"
            >
              {isSignup ? 'Sign Up' : 'Sign In'}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setIsSignup(!isSignup)}
                className="text-sm text-primary hover:underline"
              >
                {isSignup ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Quick login for demo */}
        <Card className="border border-muted">
          <CardHeader>
            <CardTitle className="text-sm">Quick Demo Login</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full" 
              onClick={() => quickLogin({ id: '1', name: 'John Doe', email: 'john@demo.com', password: 'demo123', role: 'user', location: { lat: 40.7128, lng: -74.0060 } })}
            >
              Login as User (John) - john@demo.com
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full" 
              onClick={() => quickLogin({ id: '2', name: 'Jane Smith', email: 'jane@demo.com', password: 'demo123', role: 'volunteer', location: { lat: 40.7589, lng: -73.9851 } })}
            >
              Login as Volunteer (Jane) - jane@demo.com
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full" 
              onClick={() => quickLogin({ id: '3', name: 'Red Cross NYC', email: 'redcross@demo.com', password: 'demo123', role: 'organization', location: { lat: 40.7505, lng: -73.9934 } })}
            >
              Login as Organization (Red Cross) - redcross@demo.com
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;