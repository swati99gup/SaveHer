import { createContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../config";
import { createSocket } from "../services/socket";
import { isLoggedIn } from "../services/session";

const SEND_EVERY_MS = 5000;

// eslint-disable-next-line react-refresh/only-export-components
export const SharingContext = createContext();

const authHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  }
});

// Lives above the pages, so sharing continues
// when the user moves around the app
export const SharingProvider = ({ children }) => {

  const [sosId, setSosId] = useState(null);
  const [status, setStatus] = useState("");

  // Re-checked on every page change, so it notices a login
  useLocation();
  const loggedIn = isLoggedIn();

  // Carry on sharing after a refresh
  useEffect(() => {

    if (!loggedIn) return;

    axios.get(`${API_URL}/api/sos/active`, authHeaders())
      .then((res) =>
        setSosId((current) => current ?? res.data.sosId)
      )
      .catch((err) => console.log(err));

  }, [loggedIn]);

  useEffect(() => {

    if (!sosId) return;

    let position = null;
    let wakeLock = null;
    let stopped = false;

    const socket = createSocket();

    const send = () => {

      if (!position || !socket.connected) return;

      socket.emit(
        "send-location",
        { sosId, ...position },
        (reply) => {

          if (reply.active === false) {
            setSosId(null);
            return;
          }

          setStatus(
            reply.ok
              ? "Your contacts can see where you are."
              : "⚠️ Your location is not updating."
          );
        }
      );
    };

    const keepScreenOn = async () => {

      if (document.visibilityState !== "visible") return;

      try {
        const lock =
          await navigator.wakeLock?.request("screen");

        if (stopped) lock?.release();
        else wakeLock = lock;
      } catch (err) {
        console.log("Screen may turn off:", err);
      }
    };

    socket.on("connect", send);
    socket.on("disconnect", () =>
      setStatus("⚠️ Connection lost. Reconnecting...")
    );
    socket.on("connect_error", () =>
      setStatus("⚠️ Not connected. Your location is not updating.")
    );

    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {

        const isFirst = !position;

        position = {
          latitude: coords.latitude,
          longitude: coords.longitude
        };

        if (isFirst) send();
      },
      () => setStatus("⚠️ Could not get your location."),
      { enableHighAccuracy: true }
    );

    const timer = setInterval(send, SEND_EVERY_MS);

    keepScreenOn();
    document.addEventListener("visibilitychange", keepScreenOn);

    return () => {
      stopped = true;
      clearInterval(timer);
      navigator.geolocation.clearWatch(watchId);
      document.removeEventListener("visibilitychange", keepScreenOn);
      wakeLock?.release();
      socket.disconnect();
      setStatus("");
    };

  }, [sosId]);

  const stopSharing = async () => {

    try {

      await axios.post(
        `${API_URL}/api/sos/${sosId}/stop`,
        {},
        authHeaders()
      );

      setSosId(null);

    } catch (err) {

      console.log(err);
      setStatus("⚠️ Could not stop sharing. Try again.");
    }
  };

  return (
    <SharingContext.Provider
      value={{
        startSharing: setSosId,
        leaveSharing: () => setSosId(null)
      }}
    >

      {sosId && (
        <div className="sharing-bar" role="status">

          <div>
            <strong>🔴 Sharing your live location</strong>
            <p>
              {status || "Connecting..."} Keep SaveHer open.
            </p>
          </div>

          <button onClick={stopSharing}>
            I am safe
          </button>

        </div>
      )}

      {children}

    </SharingContext.Provider>
  );
};
