# 🛡️ SaveHer – Safety Web Application

> A full-stack MERN application designed to improve people safety by providing instant emergency assistance, real-time location sharing, and AI-powered support.

---

## 📌 Overview

SaveHer is a women safety platform that enables users to quickly alert trusted contacts during emergencies. It includes features like live location tracking, emergency contacts, push notifications, shake detection, and an AI Safety Assistant.

---

## ✨ Features

- 🚨 One-click SOS Button
- 📍 Live Location Sharing with Emergency Contacts during an SOS (while the app is open)
- 👥 Emergency Contact Management
- 📳 Shake Detection to Trigger SOS
- 🔔 Push Notifications
- 🤖 AI Safety Assistant
- 🔐 Secure Login with Email Verification and Password Reset
- 📱 Responsive User Interface

---

## 🛠️ Tech Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Axios
- Socket.IO Client

### Backend
- Node.js
- Express.js
- Socket.IO

### Database
- MongoDB
- Mongoose

### APIs & Services
- Leaflet and OpenStreetMap (maps)
- Firebase Cloud Messaging (push notifications)
- Brevo (SOS and verification emails)
- Google Gemini (AI Safety Assistant)

---

## 📂 Project Structure

```
SaveHer/
│
├── client/          # React Frontend
├── server/          # Express Backend
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Clone the Repository

```bash
git clone https://github.com/swati99gup/SaveHer.git
```

### Environment Variables

Create `server/.env`:

```
MONGO_URI=
JWT_SECRET=
BREVO_API_KEY=
GEMINI_API_KEY=
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
CLIENT_URL=http://localhost:5173
```

Create `client/.env`:

```
VITE_API_URL=http://localhost:5000
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### Install Dependencies

#### Backend

```bash
cd server
npm install
npm start
```

#### Frontend

```bash
cd client
npm install
npm run dev
```

---

## 🎯 Future Enhancements

- 📞 Emergency Calling
- 💬 WhatsApp & SMS Alerts
- 🎤 Voice-Activated SOS
- 🚓 Nearby Police & Hospital Locator
- 📱 Mobile App with Background Location Tracking

---

## 📸 Screenshots

### Contact Page
![Login](screenshots/contact.jpeg)

### Dashboard
![Dashboard](screenshots/live-location.jpeg)

### SOS Feature
![SOS](screenshots/sos.jpeg)
Example:

```
screenshots/
contact.jpeg
live-location.jpeg
sos.jpeg
```

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a new branch

```bash
git checkout -b feature-name
```

3. Commit your changes

```bash
git commit -m "Add new feature"
```

4. Push to GitHub

```bash
git push origin feature-name
```

5. Open a Pull Request

---

## 👩‍💻 Author

**Swati Gupta**

- GitHub: https://github.com/swati99gup

---

⭐ If you found this project helpful, don't forget to star the repository!

