import { useEffect, useState } from "react";
import LiveMap from "./LiveMap";

// Shows the user their own position. Sharing it
// with contacts happens in SharingContext.
function LocationMap() {

  const [error, setError] = useState("");
  const [position, setPosition] = useState(null);

  useEffect(() => {

    const watchId = navigator.geolocation.watchPosition(

      ({ coords }) =>
        setPosition({
          latitude: coords.latitude,
          longitude: coords.longitude
        }),

      (err) =>
        setError(
          err.code === err.PERMISSION_DENIED
            ? "Allow location access to see the map"
            : "Could not get your location"
        )
    );

    return () =>
      navigator.geolocation.clearWatch(watchId);

  }, []);

  if (!position) {
    return <h3>{error || "Loading Map..."}</h3>;
  }

  return (
    <LiveMap {...position} label="You are here" />
  );
}

export default LocationMap;
