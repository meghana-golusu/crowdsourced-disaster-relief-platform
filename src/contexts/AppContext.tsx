import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { toast } from 'react-toastify';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'user' | 'volunteer' | 'organization';
  location?: { lat: number; lng: number; address?: string };
}

export interface Incident {
  id: string;
  name: string;
  location: { lat: number; lng: number; address: string };
  type: 'fire' | 'flood' | 'earthquake' | 'medical' | 'other';
  description: string;
  time: string;
  status: 'active' | 'completed';
  assignedVolunteerId?: string;
  isUserSafe: boolean;
  reportedBy: string;
}

export interface Resource {
  id: string;
  organizationId: string;
  type: 'medical' | 'food' | 'shelter' | 'transport' | 'equipment';
  name: string;
  quantity: number;
  available: number;
  location: { lat: number; lng: number; address: string };
}

interface AppState {
  currentUser: User | null;
  incidents: Incident[];
  resources: Resource[];
  users: User[];
}

type AppAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'ADD_USER'; payload: User }
  | { type: 'ADD_INCIDENT'; payload: Incident }
  | { type: 'UPDATE_INCIDENT'; payload: { id: string; updates: Partial<Incident> } }
  | { type: 'ADD_RESOURCE'; payload: Resource }
  | { type: 'UPDATE_RESOURCE'; payload: { id: string; updates: Partial<Resource> } }
  | { type: 'LOAD_DATA'; payload: AppState };

const initialState: AppState = {
  currentUser: null,
  incidents: [],
  resources: [],
  users: []
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, currentUser: action.payload };
    case 'ADD_USER':
      return { ...state, users: [...state.users, action.payload] };
    case 'ADD_INCIDENT':
      const newIncident = action.payload;
      // Notify volunteers and organizations
      if (state.currentUser?.role !== 'volunteer' && state.currentUser?.role !== 'organization') {
        toast.info(`New ${newIncident.type} incident reported: ${newIncident.name}`);
      }
      return { ...state, incidents: [...state.incidents, newIncident] };
    case 'UPDATE_INCIDENT':
      return {
        ...state,
        incidents: state.incidents.map(incident =>
          incident.id === action.payload.id
            ? { ...incident, ...action.payload.updates }
            : incident
        )
      };
    case 'ADD_RESOURCE':
      return { ...state, resources: [...state.resources, action.payload] };
    case 'UPDATE_RESOURCE':
      return {
        ...state,
        resources: state.resources.map(resource =>
          resource.id === action.payload.id
            ? { ...resource, ...action.payload.updates }
            : resource
        )
      };
    case 'LOAD_DATA':
      return action.payload;
    default:
      return state;
  }
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    // Load data from localStorage on app start
    const savedData = localStorage.getItem('careconnect-data');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        dispatch({ type: 'LOAD_DATA', payload: parsedData });
      } catch (error) {
        console.error('Error loading saved data:', error);
      }
    }

    // Load mock data if no saved data
    if (!savedData) {
      const mockUsers: User[] = [
        { id: '1', name: 'John Doe', email: 'john@demo.com', password: 'demo123', role: 'user', location: { lat: 40.7128, lng: -74.0060 } },
        { id: '2', name: 'Jane Smith', email: 'jane@demo.com', password: 'demo123', role: 'volunteer', location: { lat: 40.7589, lng: -73.9851 } },
        { id: '3', name: 'Red Cross NYC', email: 'redcross@demo.com', password: 'demo123', role: 'organization', location: { lat: 40.7505, lng: -73.9934 } }
      ];

      const mockResources: Resource[] = [
        {
          id: '1',
          organizationId: '3',
          type: 'medical',
          name: 'First Aid Kits',
          quantity: 50,
          available: 45,
          location: { lat: 40.7505, lng: -73.9934, address: '150 Amsterdam Ave, New York, NY' }
        }
      ];

      dispatch({ type: 'LOAD_DATA', payload: { ...initialState, users: mockUsers, resources: mockResources } });
    }
  }, []);

  useEffect(() => {
    // Save data to localStorage whenever state changes
    if (state.currentUser) {
      localStorage.setItem('careconnect-data', JSON.stringify(state));
    }
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};