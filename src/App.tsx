import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AppProvider } from './contexts/AppContext';
import Navbar from './components/Navbar';
import AuthWrapper from './components/AuthWrapper';
import UserDashboard from './components/UserDashboard';
import VolunteerDashboard from './components/VolunteerDashboard';
import OrganizationDashboard from './components/OrganizationDashboard';
import MapView from './components/MapView';
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AppProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route 
              path="/user-dashboard" 
              element={
                <AuthWrapper requiredRole="user">
                  <UserDashboard />
                </AuthWrapper>
              } 
            />
            <Route 
              path="/volunteer-dashboard" 
              element={
                <AuthWrapper requiredRole="volunteer">
                  <VolunteerDashboard />
                </AuthWrapper>
              } 
            />
            <Route 
              path="/organization-dashboard" 
              element={
                <AuthWrapper requiredRole="organization">
                  <OrganizationDashboard />
                </AuthWrapper>
              } 
            />
            <Route 
              path="/map" 
              element={
                <AuthWrapper>
                  <MapView />
                </AuthWrapper>
              } 
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AppProvider>
  </QueryClientProvider>
);

export default App;
