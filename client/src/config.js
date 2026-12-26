// Set VITE_API_URL=http://localhost:5000 in client/.env to use a local backend
export const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://saveher.onrender.com";
