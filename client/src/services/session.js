import axios from "axios";

const DAY = 24 * 60 * 60 * 1000;
const TOKEN_LIFETIME = 30 * DAY; // same as the server

// Asks for a new login a day early, so that it
// doesn't expire while the app is being used
export const isLoggedIn = () => {

  try {

    const payload = localStorage
      .getItem("token")
      .split(".")[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const { iat } = JSON.parse(atob(payload));

    return Date.now() < iat * 1000 + TOKEN_LIFETIME - DAY;

  } catch {

    return false;
  }
};

// Go to the login page when the server rejects the login.
// SOS is left out: its error message must stay on the screen.
axios.interceptors.response.use(null, (err) => {

  const isSOS = err.config?.url?.endsWith("/api/sos");

  if (err.response?.status === 401 && !isSOS) {
    localStorage.removeItem("token");
    window.location.assign("/");
  }

  return Promise.reject(err);
});
