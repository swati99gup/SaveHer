import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import LiveMap from "../components/LiveMap";
import { createSocket } from "../services/socket";

// Opened by an emergency contact from the SOS link
function TrackSOS() {

  const { id } = useParams();

  const [sos, setSos] = useState(null);
  const [message, setMessage] = useState("Connecting...");

  useEffect(() => {

    const socket = createSocket();

    // Also runs after a reconnect, to join the room again
    socket.on("connect", () => {

      socket.emit("track", id, (reply) => {

        if (reply.error) {
          setMessage(
            reply.error === "not-allowed"
              ? "You can't view this location. Log in with the account that received the SOS."
              : "Something went wrong. Refresh the page."
          );
          return;
        }

        setSos(reply);
        setMessage("");
      });
    });

    socket.on("location", (location) =>
      setSos((current) => ({ ...current, ...location }))
    );

    socket.on("sos-ended", () =>
      setSos((current) => ({ ...current, active: false }))
    );

    socket.on("disconnect", () =>
      setMessage("⚠️ Connection lost. Reconnecting...")
    );

    socket.on("connect_error", (err) =>
      setMessage(
        err.message === "login-required"
          ? "Your login has expired. Please log in again."
          : "⚠️ Could not connect. Trying again..."
      )
    );

    return () => socket.disconnect();

  }, [id]);

  const name = sos?.name || "Your contact";

  return (
    <div>

      <Navbar />

      <div className="track-page">

        {message && <p role="status">{message}</p>}

        {sos && (
          <>
            <h1>
              {sos.active
                ? `🚨 ${name} needs help`
                : `${name} stopped sharing`}
            </h1>

            <p>
              {sos.active
                ? "The map moves when their location changes. Call them or emergency services."
                : "This is the last location we received. If you haven't heard from them, call to check they are safe."}
            </p>

            <LiveMap
              latitude={sos.latitude}
              longitude={sos.longitude}
              label={name}
              zoom={16}
            />

            <p>
              Last update:{" "}
              {new Date(sos.updatedAt).toLocaleTimeString()}
            </p>

            <a
              className="track-link"
              href={`https://maps.google.com/?q=${sos.latitude},${sos.longitude}`}
              target="_blank"
              rel="noreferrer"
            >
              Open in Google Maps
            </a>
          </>
        )}

      </div>

    </div>
  );
}

export default TrackSOS;
