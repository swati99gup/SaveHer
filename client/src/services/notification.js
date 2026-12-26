import { getToken, onMessage } from "firebase/messaging";
import { messaging } from "../firebase";
import { API_URL } from "../config";

const saveToken = async (token) => {

  const res = await fetch(
    `${API_URL}/api/fcm/save-token`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
      },
      body: JSON.stringify({ token }),
      keepalive: true
    }
  );

  if (!res.ok) {
    throw new Error(`Saving FCM token failed: ${res.status}`);
  }
};

export const requestPermission = async () => {

  try {

    const permission =
      await Notification.requestPermission();

    if (permission !== "granted") return;

    await navigator.serviceWorker.register(
      "/firebase-messaging-sw.js"
    );

    // Wait until the service worker is active
    const registration =
      await navigator.serviceWorker.ready;

    const token = await getToken(messaging, {
      vapidKey:
        "BOfKbiv4YoGpvvKMOg0lPjc58Wx404EIgmv1Meab5_sm70TepRcMNK9cf9k8x12n3MPtEllG7n6FmB-Uk0w6ccM",
      serviceWorkerRegistration: registration
    });

    await saveToken(token);

  } catch (err) {

    console.error("FCM ERROR:", err);
  }
};

// Stops this device receiving alerts for the account being logged out
export const clearNotificationToken = () =>
  saveToken(null).catch((err) =>
    console.error("FCM ERROR:", err)
  );

// `new Notification()` throws in Chrome on Android,
// so foreground alerts go through the service worker
onMessage(messaging, async (payload) => {

  const registration =
    await navigator.serviceWorker.ready;

  registration.showNotification(
    payload.notification.title,
    {
      body: payload.notification.body,
      data: { url: payload.fcmOptions?.link }
    }
  );
});
