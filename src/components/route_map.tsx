'use client'

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { SiteTP } from '@/types/sites';


const greenIcon = new L.Icon({
  iconUrl: "marker-icon.png",  
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const redIcon = new L.Icon({
  iconUrl: "antena-inativo.png",
  iconSize: [25, 41], 
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export default function RouteMap({sites}:{sites:SiteTP[]}) {
  const AnimatedMarker = ({emissor, site_lct}:{emissor:[number, number], site_lct:[number, number]}) => {
    const startPoint = emissor 
    const endPoint = site_lct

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


    return (
    <MapContainer className="w-full h-[750px] z-0 rounded-lg" center={[16.0, -24.1]} zoom={8}>
      {/* <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /> */}
      <TileLayer
        url="http://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
        maxZoom={20}
        subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
      />
        { sites.length > 0 ? sites.map((site, i) => {
          if (site.emissor == "" ) return null;
          return (
              <Marker
                  key={i}
                  position={[site.lat, site.long]}
                  // icon={station.values.ative == 1 ? greenIcon : redIcon}
                  icon={greenIcon}
              >
                <Popup>{site.name}</Popup>
                <Polyline 
                  positions={[[Number(site.emissor.split(',')[0].trim()), Number(site.emissor.split(',')[1].trim())], [Number(site.lat), Number(site.long)]]} 
                  color="blue" 
                  weight={3} 
                  opacity={0.5} 
                />
                <AnimatedMarker 
                  emissor={[Number(site.emissor.split(',')[0].trim()), Number(site.emissor.split(',')[1].trim())]} 
                  site_lct={[site.lat, site.long]}
                />
              </Marker>
          );
        }) : "" }
     </MapContainer>
  );
}