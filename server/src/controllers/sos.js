import mongoose from "mongoose";
import admin from "../config/firebaseAdmin.js";
import User from "../models/User.js";
import SOS from "../models/SOS.js";
import { sendSOSMail } from "../services/emailService.js";
import { isActive, closeRoom } from "../services/tracking.js";

const SHARING_TIME = 2 * 60 * 60 * 1000; // 2 hours

const CLIENT_URL =
  process.env.CLIENT_URL || "https://save-her.vercel.app";

const sendPush = async (contact, userName, latitude, longitude, trackingLink) => {
  if (!contact.fcmToken) return false;

  const locationLink =
    `https://maps.google.com/?q=${latitude},${longitude}`;

  try {
    await admin.messaging().send({
      token: contact.fcmToken,
      notification: {
        title: "🚨 SOS ALERT",
        body: `${userName} may be in danger. Tap to follow them live. SOS sent from: ${locationLink}`
      },
      // Opens live tracking when the notification is tapped
      webpush: {
        fcmOptions: { link: trackingLink }
      },
      data: {
        latitude: String(latitude),
        longitude: String(longitude)
      }
    });

    console.log("✅ FCM sent to:", contact.email);
    return true;

  } catch (err) {
    console.error("❌ FCM failed for:", contact.email, err.message);
    return false;
  }
};

const sendEmail = async (contact, userName, latitude, longitude, trackingLink) => {
  try {
    await sendSOSMail(
      contact.email,
      userName,
      latitude,
      longitude,
      trackingLink
    );

    console.log("✅ Email sent to:", contact.email);
    return true;

  } catch (err) {
    console.error("❌ Email failed for:", contact.email, err.message);
    return false;
  }
};

export const createSOS = async (req, res) => {
  try {
    const { latitude, longitude } = req.body ?? {};

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return res.status(400).json({
        success: false,
        message: "Location is required"
      });
    }

    const user = await User.findById(
      req.user.id
    ).populate("emergencyContacts");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const contacts = user.emergencyContacts;
    const now = Date.now();

    const session = {
      latitude,
      longitude,
      updatedAt: now,
      expiresAt: now + SHARING_TIME,
      active: contacts.length > 0,
      contacts: contacts.map((contact) => contact._id)
    };

    // Pressing SOS again keeps the same link and room
    const running = await SOS.findOneAndUpdate(
      { userId: user._id, ...isActive() },
      session,
      { returnDocument: "after" }
    );

    const sos = running ??
      await SOS.create({ userId: user._id, ...session });

    const trackingLink = `${CLIENT_URL}/track/${sos._id}`;

    if (contacts.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "❌ Nobody was alerted: you have no emergency contacts. Call emergency services if you are in danger."
      });
    }

    // Alert everyone at the same time, so one slow send doesn't delay the rest
    const results = await Promise.all(
      contacts.map(async (contact) => {
        const sent = await Promise.all([
          sendPush(contact, user.name, latitude, longitude, trackingLink),
          sendEmail(contact, user.name, latitude, longitude, trackingLink)
        ]);

        return sent.includes(true);
      })
    );

    const alerted = results.filter(Boolean).length;

    if (alerted === 0) {
      // Nobody got the link. An earlier SOS may still be watched.
      if (!running) {
        await SOS.updateOne({ _id: sos._id }, { active: false });
      }

      return res.status(502).json({
        success: false,
        message:
          "❌ Your contacts could not be alerted. Call emergency services if you are in danger."
      });
    }

    return res.json({
      success: true,
      message: `🚨 SOS sent to ${alerted} of ${contacts.length} emergency contacts`,
      alerted,
      totalContacts: contacts.length,
      sos
    });

  } catch (err) {
    console.error("🔥 SOS ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "❌ SOS failed. Call emergency services if you are in danger."
    });
  }
};

// Lets the app carry on sharing after a page refresh
export const getActiveSOS = async (req, res) => {
  const sos = await SOS.findOne({
    userId: req.user.id,
    ...isActive()
  });

  res.json({ sosId: sos?._id ?? null });
};

export const stopSOS = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "SOS not found" });
  }

  const sos = await SOS.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { active: false }
  );

  if (!sos) {
    return res.status(404).json({ message: "SOS not found" });
  }

  closeRoom(sos._id);

  res.json({ message: "Live location sharing stopped" });
};
