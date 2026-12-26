import {

  MapContainer,
  TileLayer,
  Marker,
  Popup

} from "react-leaflet";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import socket from "../services/socket";
import { useEffect, useState } from "react";

// Leaflet can't find its own marker images after Vite bundles them
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow
});

function LocationMap() {

  const [error, setError] =
    useState("");

  const [position, setPosition] =
    useState(null);


   useEffect(() => {

  const watchId =
    navigator.geolocation.watchPosition(

      (pos) => {

        const newPosition = [

          pos.coords.latitude,

          pos.coords.longitude
        ];

        setPosition(newPosition);

        socket.emit(
          "send-location",

          {
            latitude:
              pos.coords.latitude,

            longitude:
              pos.coords.longitude
          }
        );
      },

      (err) => {

        setError(
          err.code === err.PERMISSION_DENIED
            ? "Allow location access to see the map"
            : "Could not get your location"
        );
      }
    );

  return () => {

    navigator.geolocation.clearWatch(
      watchId
    );
  };

}, []);

  

  if (!position) {

    return <h3>{error || "Loading Map..."}</h3>;
  }

  return (

    <div style={styles.container}>

      <h2>
        Your Live Location
      </h2>

      <MapContainer

        center={position}

        zoom={13}

        style={styles.map}
      >

        <TileLayer

          attribution='&copy; OpenStreetMap contributors'

          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker position={position}>

          <Popup>
            You are here
          </Popup>

        </Marker>

      </MapContainer>

    </div>
  );
}

const styles = {

  container: {

    width: "90%",

    maxWidth: "700px"
  },

  map: {

    height: "400px",

    width: "100%",

    borderRadius: "10px"
  }
};

export default LocationMap;