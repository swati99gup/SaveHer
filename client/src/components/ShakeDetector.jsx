import { useEffect, useRef, useState } from "react";

const SAMPLE_MS = 100;
const FULL_SCALE = 30; // change in acceleration (m/s²) shown as 100%
const STRONG_LEVEL = 70; // same level the dashboard labels "SOS Ready"
const SHAKES_NEEDED = 4;
const SHAKE_WINDOW_MS = 1500;
const COOLDOWN_MS = 30000;

// iPhones only send motion events after the user taps to allow them
const needsPermission = () =>
  typeof window.DeviceMotionEvent?.requestPermission ===
  "function";

function ShakeDetector({ onShake, onMotionChange }) {

  const [showButton, setShowButton] =
    useState(needsPermission);

  // Keep the latest callbacks in a ref so that a dashboard
  // re-render doesn't restart detection and lose the shake count
  const callbacks = useRef({ onShake, onMotionChange });

  useEffect(() => {
    callbacks.current = { onShake, onMotionChange };
  });

  useEffect(() => {

    let last = null;
    let lastTime = 0;
    let lastSOS = -Infinity;
    let shakes = [];

    const handleMotion = (event) => {

      const a = event.accelerationIncludingGravity;
      if (!a || a.x === null) return;

      const now = Date.now();
      if (now - lastTime < SAMPLE_MS) return;

      const change = last
        ? Math.hypot(a.x - last.x, a.y - last.y, a.z - last.z)
        : 0;

      last = { x: a.x, y: a.y, z: a.z };
      lastTime = now;

      const level = Math.min(
        Math.round((change / FULL_SCALE) * 100),
        100
      );

      callbacks.current.onMotionChange?.(level);

      shakes = shakes.filter(
        (time) => now - time < SHAKE_WINDOW_MS
      );

      if (level >= STRONG_LEVEL) shakes.push(now);

      if (
        shakes.length >= SHAKES_NEEDED &&
        now - lastSOS > COOLDOWN_MS
      ) {
        shakes = [];
        lastSOS = now;
        callbacks.current.onShake();
      }
    };

    window.addEventListener("devicemotion", handleMotion);

    return () =>
      window.removeEventListener("devicemotion", handleMotion);

  }, []);

  const allowMotion = async () => {

    try {
      const result =
        await window.DeviceMotionEvent.requestPermission();

      if (result === "granted") setShowButton(false);

    } catch (err) {
      console.error("Motion permission error:", err);
    }
  };

  if (!showButton) return null;

  return (
    <button
      onClick={allowMotion}
      className="contact-submit-btn"
    >
      Enable shake detection
    </button>
  );
}

export default ShakeDetector;
