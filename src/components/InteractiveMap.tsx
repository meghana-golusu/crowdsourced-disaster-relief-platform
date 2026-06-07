import React, { useEffect, useRef, useState } from 'react';
import { Wrapper } from '@googlemaps/react-wrapper';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppContext } from '@/contexts/AppContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const getIncidentEmoji = (type: string) => {
  switch (type) {
    case 'fire': return '🔥';
    case 'flood': return '🌊';
    case 'earthquake': return '🏢';
    case 'medical': return '🏥';
    default: return '⚠️';
  }
};

const getUserEmoji = (role: string) => {
  switch (role) {
    case 'organization': return '🏢';
    case 'volunteer': return '👤';
    default: return '🆘';
  }
};

interface InteractiveMapProps {
  center?: [number, number];
  zoom?: number;
}

const GoogleMapComponent: React.FC<InteractiveMapProps> = ({ 
  center = [40.7128, -74.0060], 
  zoom = 12 
}) => {
  const { state } = useAppContext();
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);

  const mapCenter = state.currentUser?.location 
    ? { lat: state.currentUser.location.lat, lng: state.currentUser.location.lng }
    : { lat: center[0], lng: center[1] };

  useEffect(() => {
    if (mapRef.current && !map) {
      const newMap = new google.maps.Map(mapRef.current, {
        center: mapCenter,
        zoom: zoom,
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }]
          }
        ]
      });
      setMap(newMap);
    }
  }, [mapRef, map, mapCenter, zoom]);

  useEffect(() => {
    if (!map) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    const newMarkers: google.maps.Marker[] = [];

    // Add current user marker
    if (state.currentUser?.location) {
      const userMarker = new google.maps.Marker({
        position: { lat: state.currentUser.location.lat, lng: state.currentUser.location.lng },
        map: map,
        title: "Your Location",
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="30" height="30" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
              <circle cx="15" cy="15" r="12" fill="#2563EB" stroke="white" stroke-width="3"/>
              <text x="15" y="20" text-anchor="middle" fill="white" font-size="14">📍</text>
            </svg>
          `),
          scaledSize: new google.maps.Size(30, 30),
        }
      });
      newMarkers.push(userMarker);
    }

    // Add incident markers
    state.incidents.forEach((incident) => {
      if (incident.location.lat && incident.location.lng) {
        const color = incident.isUserSafe ? '#10B981' : incident.status === 'active' ? '#EF4444' : '#6B7280';
        const emoji = getIncidentEmoji(incident.type);
        
        const marker = new google.maps.Marker({
          position: { lat: incident.location.lat, lng: incident.location.lng },
          map: map,
          title: incident.name,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="14" fill="${color}" stroke="white" stroke-width="2"/>
                <text x="16" y="21" text-anchor="middle" fill="white" font-size="12">${emoji}</text>
              </svg>
            `),
            scaledSize: new google.maps.Size(32, 32),
          }
        });

        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div class="p-2">
              <h4 class="font-semibold">${incident.name}</h4>
              <p class="text-sm text-gray-600">${incident.location.address}</p>
              <p class="text-sm">${incident.description}</p>
              <span class="inline-block px-2 py-1 text-xs rounded" style="background-color: ${color}; color: white;">
                ${incident.isUserSafe ? 'Safe' : incident.status}
              </span>
            </div>
          `
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
        });
        
        newMarkers.push(marker);
      }
    });

    // Add user markers (organizations and volunteers)
    state.users.forEach((user) => {
      if (user.location) {
        const color = user.role === 'organization' ? '#3B82F6' : user.role === 'volunteer' ? '#8B5CF6' : '#F97316';
        const emoji = getUserEmoji(user.role);
        
        const marker = new google.maps.Marker({
          position: { lat: user.location.lat, lng: user.location.lng },
          map: map,
          title: user.name,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" fill="${color}" stroke="white" stroke-width="2"/>
                <text x="12" y="16" text-anchor="middle" fill="white" font-size="10">${emoji}</text>
              </svg>
            `),
            scaledSize: new google.maps.Size(24, 24),
          }
        });

        let infoContent = `
          <div class="p-2">
            <h4 class="font-semibold">${user.name}</h4>
            <p class="text-sm text-gray-600 capitalize">${user.role}</p>
        `;

        if (user.role === 'organization') {
          const orgResources = state.resources.filter(r => r.organizationId === user.id);
          if (orgResources.length > 0) {
            infoContent += '<div class="mt-2"><p class="text-xs font-medium">Resources:</p>';
            orgResources.forEach(resource => {
              infoContent += `<p class="text-xs">${resource.name}: ${resource.available}/${resource.quantity}</p>`;
            });
            infoContent += '</div>';
          }
        }
        
        infoContent += '</div>';

        const infoWindow = new google.maps.InfoWindow({
          content: infoContent
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
        });
        
        newMarkers.push(marker);
      }
    });

    setMarkers(newMarkers);
  }, [map, state.incidents, state.users, state.resources, state.currentUser]);

  return <div ref={mapRef} className="w-full h-full" />;
};

const GOOGLE_MAPS_API_KEY = "AIzaSyBmZa1qvPMGBU-p2kdn6VUd8kDZXV2O2sw";

const InteractiveMap: React.FC<InteractiveMapProps> = (props) => {
  return (
    <Wrapper apiKey={GOOGLE_MAPS_API_KEY} version="beta" libraries={['marker']}>
      <GoogleMapComponent {...props} />
    </Wrapper>
  );
};

export default InteractiveMap;