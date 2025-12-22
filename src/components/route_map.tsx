'use client'

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import to prevent SSR issues
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);
const Polyline = dynamic(
  () => import('react-leaflet').then((mod) => mod.Polyline),
  { ssr: false }
);

const RouteMap: React.FC = () => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Ensure leaflet CSS is loaded
    import('leaflet/dist/leaflet.css');
    setIsClient(true);
  }, []);

  // Define route points
  const startPoint: [number, number] = [14.91340784085548, -23.527749284347827];
  const endPoint: [number, number] = [14.9310639, -23.5210806];

  // Animated marker logic
  const AnimatedMarker = () => {
    const [position, setPosition] = useState<[number, number]>(startPoint);

    useEffect(() => {
      let animationFrame: number;
      let progress = 0;
      const duration = 3000; // 3 seconds for complete route

      const moveMarker = () => {
        progress += 20;   // Update every 20ms
        const fraction = progress / duration;

        if (fraction <= 1) {
          const lat = startPoint[0] + (endPoint[0] - startPoint[0]) * fraction;
          const lng = startPoint[1] + (endPoint[1] - startPoint[1]) * fraction;
          
          setPosition([lat, lng]);
          
          animationFrame = requestAnimationFrame(moveMarker);
        }
      };

      moveMarker();

      return () => {
        if (animationFrame) cancelAnimationFrame(animationFrame);
      };
    }, []);

    return (
      <Marker 
        position={position} 
        icon={L.divIcon({
          className: 'custom-div-icon',
          html: `<div class="arrow-icon"></div>`,
          iconSize: [30, 30]
        })}
      />
    );
  };

  if (!isClient) return null;

  return (
    <MapContainer 
      center={startPoint} 
      zoom={13} 
      style={{ height: '500px', width: '100%' }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <Marker position={startPoint} />
      <Marker position={endPoint} />
      <Polyline 
        positions={[startPoint, endPoint]} 
        color="blue" 
        weight={3} 
        opacity={0.5} 
      />
      <AnimatedMarker />
    </MapContainer>
  );
};

export default RouteMap;
