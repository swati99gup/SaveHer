import mongoose from "mongoose";
import { Server } from "socket.io";
import SOS from "../models/SOS.js";
import { readToken } from "./session.js";

let io;

const sosRoom = (sosId) => `sos:${sosId}`;
const userRoom = (userId) => `user:${userId}`;

const isId = (value) =>
  typeof value === "string" && mongoose.isValidObjectId(value);

export const isActive = () => ({
  active: true,
  expiresAt: { $gt: new Date() }
});

// Tells everyone watching that sharing has stopped
export const closeRoom = (sosId) => {
  io.to(sosRoom(sosId)).emit("sos-ended");
  io.in(sosRoom(sosId)).socketsLeave(sosRoom(sosId));
};

// Used when someone is deleted as an emergency contact
export const removeWatcher = async (ownerId, contactId) => {
  const sessions = await SOS.find({
    userId: ownerId,
    contacts: contactId,
    ...isActive()
  });

  await SOS.updateMany(
    { userId: ownerId, ...isActive() },
    { $pull: { contacts: contactId } }
  );

  for (const sos of sessions) {
    io.in(userRoom(contactId)).socketsLeave(sosRoom(sos._id));
  }
};

export const disconnectUser = (userId) =>
  io.in(userRoom(userId)).disconnectSockets(true);

export const startTracking = (server, origin) => {
  io = new Server(server, {
    cors: { origin, methods: ["GET", "POST"] }
  });

  io.use(async (socket, next) => {
    try {
      const user = await readToken(socket.handshake.auth?.token);

      if (!user) return next(new Error("login-required"));

      socket.data.user = user;
      next();
    } catch (err) {
      console.error("Socket login check failed:", err.message);
      next(new Error("server-error"));
    }
  });

  io.on("connection", (socket) => {
    const { user } = socket.data;

    socket.join(userRoom(user.id));

    // The person in danger sends each new position
    socket.on("send-location", async (data, reply) => {
      if (typeof reply !== "function") return;

      try {
        const { sosId, latitude, longitude } = data ?? {};

        if (
          !isId(sosId) ||
          !Number.isFinite(latitude) ||
          !Number.isFinite(longitude)
        ) {
          return reply({ ok: false });
        }

        const updatedAt = new Date();

        const sos = await SOS.findOneAndUpdate(
          { _id: sosId, userId: user.id, ...isActive() },
          { latitude, longitude, updatedAt }
        );

        if (!sos) {
          // Only the owner may end it for the people watching
          if (await SOS.exists({ _id: sosId, userId: user.id })) {
            closeRoom(sosId);
          }

          return reply({ ok: true, active: false });
        }

        socket.to(sosRoom(sosId)).emit("location", {
          latitude,
          longitude,
          updatedAt
        });

        reply({ ok: true, active: true });
      } catch (err) {
        console.error("Sharing location failed:", err.message);
        reply({ ok: false });
      }
    });

    // An emergency contact opens the tracking link
    socket.on("track", async (sosId, reply) => {
      if (typeof reply !== "function") return;

      try {
        const sos = isId(sosId) && await SOS.findOne({
          _id: sosId,
          $or: [{ userId: user.id }, { contacts: user.id }]
        }).populate("userId", "name");

        if (!sos) return reply({ error: "not-allowed" });

        const active =
          sos.active === true && sos.expiresAt > new Date();

        if (active) await socket.join(sosRoom(sosId));

        reply({
          active,
          name: sos.userId?.name,
          latitude: sos.latitude,
          longitude: sos.longitude,
          updatedAt: sos.updatedAt ?? sos.createdAt
        });
      } catch (err) {
        console.error("Tracking failed:", err.message);
        reply({ error: "server-error" });
      }
    });
  });
};
