import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from "react-leaflet";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Leaflet can't find its own marker images after Vite bundles them
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow
});

// MapContainer only uses `center` once, so move the map ourselves
function FollowMarker({ latitude, longitude }) {

  const map = useMap();

  useEffect(() => {
    map.panTo([latitude, longitude]);
  }, [map, latitude, longitude]);

  return null;
}

function LiveMap({ latitude, longitude, label, zoom = 13 }) {

  return (
    <MapContainer
      center={[latitude, longitude]}
      zoom={zoom}
      className="live-map"
    >

      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <Marker position={[latitude, longitude]}>
        <Popup>{label}</Popup>
      </Marker>

      <FollowMarker
        latitude={latitude}
        longitude={longitude}
      />

    </MapContainer>
  );
}

export default LiveMap;
