/* global importScripts, firebase */
importScripts(
  "https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js"
);

importScripts(
  "https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js"
);

firebase.initializeApp({

  apiKey: "AIzaSyBZimPa0ETsBnsGoCcAf9UDelPx2ujgToE",

  authDomain:
    "safeher-ddaad.firebaseapp.com",

  projectId:
    "safeher-ddaad",

  storageBucket:
    "safeher-ddaad.firebasestorage.app",

  messagingSenderId:
    "325144050834",

  appId:
    "1:325144050834:web:b196b848d344d284f3ba4b"
});

// Firebase shows background notifications itself. Showing them here
// as well would display every alert twice.
firebase.messaging();

// Opens the map for alerts shown while the app is open
self.addEventListener("notificationclick", (event) => {

  const url = event.notification.data?.url;
  if (!url) return;

  event.notification.close();
  event.waitUntil(self.clients.openWindow(url));
});
