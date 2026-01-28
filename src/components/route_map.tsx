'use client';

import { useEffect, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SiteTP } from '@/types/sites';

/* =========================
   ÍCONES
========================= */

const greenIcon = new L.Icon({
  iconUrl: '/marker-icon.png',
  iconSize: [18, 30],
  iconAnchor: [9, 30],
  popupAnchor: [1, -25],
});

const redIcon = new L.Icon({
  iconUrl: '/antena-inativo.png',
  iconSize: [18, 30],
  iconAnchor: [9, 30],
  popupAnchor: [1, -25],
});

/* =========================
   MARCADOR ANIMADO
========================= */

function AnimatedMarker({
  emissor,
  site_lct,
}: {
  emissor: [number, number];
  site_lct: [number, number];
}) {
  const [position, setPosition] = useState<[number, number]>(emissor);

  useEffect(() => {
    let animationFrame: number;
    let progress = 0;
    const duration = 3000;

    setPosition(emissor); // resetar posição

    const moveMarker = () => {
      progress += 20;
      const fraction = progress / duration;

      if (fraction <= 1) {
        const lat =
          emissor[0] + (site_lct[0] - emissor[0]) * fraction;
        const lng =
          emissor[1] + (site_lct[1] - emissor[1]) * fraction;

        setPosition([lat, lng]);
        animationFrame = requestAnimationFrame(moveMarker);
      }
    };

    moveMarker();

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, [emissor, site_lct]);

  return (
    <Marker
      position={position}
      icon={L.divIcon({
        className: 'custom-div-icon',
        html: `<div class="arrow-icon"></div>`,
        iconSize: [20, 20],
      })}
    />
  );
}

/* =========================
   CONTROLE DE ZOOM (SANTIAGO)
========================= */

const SANTIAGO_CENTER: [number, number] = [15.111, -23.616];

function MapZoomController() {
  const map = useMap();

  useEffect(() => {
    const timeout = setTimeout(() => {
      map.flyTo(SANTIAGO_CENTER, 11, {
        animate: true,
        duration: 2.5,
      });
    }, 3000);

    return () => clearTimeout(timeout);
  }, [map]);

  return null;
}

/* =========================
   MAPA PRINCIPAL
========================= */

export default function RouteMap({ sites }: { sites: SiteTP[] }) {
  const [cycle, setCycle] = useState(0);

  // Reiniciar tudo a cada 10 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      setCycle((prev) => prev + 1);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <MapContainer
      center={[16.0, -24.1]}
      zoom={8}
      className="w-full h-[750px] z-0 rounded-lg"
    >
      <TileLayer
        url="http://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
        maxZoom={20}
        subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
      />

      {/* Zoom ta reinicia a cada ciclo */}
      <MapZoomController key={cycle} />

      {sites.map((site, i) => {
        if (!site.emissor) return null;

        const emissorLatLng: [number, number] = [
          Number(site.emissor.split(',')[0].trim()),
          Number(site.emissor.split(',')[1].trim()),
        ];

        return (
          <Marker
            key={`${cycle}-${i}`}
            position={[site.lat, site.long]}
            icon={greenIcon}
          >
            <Popup>{site.name}</Popup>

            <Polyline
              positions={[emissorLatLng, [site.lat, site.long]]}
              color="blue"
              weight={3}
              opacity={0.5}
            />

            {/* Animação ta reinicia a cada ciclo */}
            <AnimatedMarker
              key={cycle}
              emissor={emissorLatLng}
              site_lct={[site.lat, site.long]}
            />
          </Marker>
        );
      })}
    </MapContainer>
  );
}
