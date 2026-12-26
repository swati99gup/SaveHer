import { io } from "socket.io-client";
import { API_URL } from "../config";

// The server only accepts connections with a valid login
export const createSocket = () =>
  io(API_URL, {
    auth: (send) =>
      send({ token: localStorage.getItem("token") })
  });
