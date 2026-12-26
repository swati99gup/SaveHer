import admin from "../config/firebaseAdmin.js";
import User from "../models/User.js";
import SOS from "../models/SOS.js";
import { sendSOSMail } from "../services/emailService.js";

const sendPush = async (contact, userName, latitude, longitude) => {
  if (!contact.fcmToken) return false;

  const locationLink =
    `https://maps.google.com/?q=${latitude},${longitude}`;

  try {
    await admin.messaging().send({
      token: contact.fcmToken,
      notification: {
        title: "🚨 SOS ALERT",
        body: `${userName} may be in danger. Tap to see their location: ${locationLink}`
      },
      // Opens the map when the notification is tapped
      webpush: {
        fcmOptions: { link: locationLink }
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

const sendEmail = async (contact, userName, latitude, longitude) => {
  try {
    await sendSOSMail(contact.email, userName, latitude, longitude);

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

    const sos = await SOS.create({
      userId: user._id,
      latitude,
      longitude
    });

    const contacts = user.emergencyContacts;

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
          sendPush(contact, user.name, latitude, longitude),
          sendEmail(contact, user.name, latitude, longitude)
        ]);

        return sent.includes(true);
      })
    );

    const alerted = results.filter(Boolean).length;

    if (alerted === 0) {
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
