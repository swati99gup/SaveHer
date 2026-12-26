import { useContext, useEffect, useState } from "react";
import { SharingContext } from "../context/SharingContext";
import LocationMap from "../components/LocationMap";
import axios from "axios";
import { API_URL } from "../config";
import {requestPermission}from "../services/notification";
import ShakeDetector from "../components/ShakeDetector";
import Navbar from "../components/Navbar";

import SOSButton from "../components/SOSButton";

import ContactForm from "../components/ContactForm";

import ContactList from "../components/ContactList";

function Dashboard() {

  const { startSharing } =
    useContext(SharingContext);

  const [contacts, setContacts] =
    useState([]);
const [loading, setLoading] =
  useState(false);

const [message, setMessage] =
  useState("");
const [contactMessage, setContactMessage] =
  useState("");
  const [motionLevel, setMotionLevel] =
  useState(0);


  const [formData, setFormData] =
  useState({
    name: "",
    email: ""
  });
  const token =
    localStorage.getItem("token");

  const fetchContacts = async () => {

    try {

      const res = await axios.get(

        `${API_URL}/api/contacts`,

        {
          headers: {
            Authorization: token
          }
        }
      );

      setContacts(res.data);

    } catch (err) {

      console.log(err);

      setContactMessage(
        "❌ Could not load your contacts"
      );
    }
  };

  useEffect(() => {

    requestPermission();
    // State only changes after the server replies
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchContacts();

    // Only when the dashboard first opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {

    setFormData({

      ...formData,

      [e.target.name]:
      e.target.value
    });
  };

  const addContact = async () => {

    setContactMessage("");

    try {

      const res = await axios.post(

        `${API_URL}/api/contacts`,

        formData,

        {
          headers: {
            Authorization: token
          }
        }
      );

      setContactMessage(res.data.message);

      fetchContacts();

      setFormData({
  name: "",
  email: ""
});

    } catch (err) {

      console.log(err);

      setContactMessage(
        err.response?.data?.message ||
        "❌ Could not add contact"
      );
    }
  };

  const deleteContact = async (id) => {

    try {

      await axios.delete(

        `${API_URL}/api/contacts/${id}`,

        {
          headers: {
            Authorization: token
          }
        }
      );

      setContactMessage("");
      fetchContacts();

    } catch (err) {

      console.log(err);

      setContactMessage(
        "❌ Could not delete contact"
      );
    }
  };
const handleSOS = () => {

  if (loading) return;

  setLoading(true);
  setMessage("");

  navigator.geolocation.getCurrentPosition(

    async (position) => {

      const latitude =
        position.coords.latitude;

      const longitude =
        position.coords.longitude;

      try {

        const res = await axios.post(
          `${API_URL}/api/sos`,

          {
            latitude,
            longitude
          },

          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json"
            },

            // Render can take up to a minute to wake up
            timeout: 90000
          }
        );

        setMessage(res.data.message);
        startSharing(res.data.sos._id);

      } catch (err) {

        console.error(
          "❌ SOS ERROR:",
          err
        );

        console.error(
          "Response:",
          err.response?.data
        );

        setMessage(
          err.response?.data?.message ||
          "❌ Could not confirm your SOS was sent. Call emergency services if you are in danger."
        );

      } finally {

        setLoading(false);
      }
    },

    (error) => {

      console.error(
        "❌ Location Error:",
        error
      );

      setMessage(
        error.code === error.PERMISSION_DENIED
          ? "❌ SOS not sent: location permission denied"
          : "❌ SOS not sent: could not get your location. Try again."
      );

      setLoading(false);
    },

    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    }
  );
};
  return (

    <div>

      <Navbar />

      <div className="dashboard">
<div className="welcome-card">
    <h2>Welcome Back

</h2>

    <p>
      Your safety companion is active.
SOS alerts, live tracking and emergency assistance are ready. 
    </p>
  </div>
  <div className="stats-grid">

  <div className="stat-card">
    <h2>{contacts.length}</h2>
    <p>Emergency Contacts</p>
  </div>

  <div className="stat-card">
    <h2>Active</h2>
    <p>Protection Status</p>
  </div>

</div>

  <div className="hero-section">
    <SOSButton
      handleSOS={handleSOS}
      loading={loading}
      message={message}
    />
  </div>

  <div className="feature-grid">

    <div className="feature-card">
      <h3>📍 Your Location</h3>
      <LocationMap />
    </div>

    <div className="feature-card">
  <h3>📳 Shake Detection</h3>

  <div className="shake-status">
    <div className="status-dot"></div>

    <h3>Protection Active</h3>

    <p>
      Shake your phone to trigger an
      emergency SOS alert.
    </p>

    <div className="motion-container">
      <h4>Motion Detection</h4>

      <div className="motion-bar">
        <div
          className="motion-fill"
          style={{
            width: `${motionLevel}%`
          }}
        ></div>
      </div>

      <p>{motionLevel}%</p>

      <p>
  {motionLevel < 40
    ? "🟢 Safe"
    : motionLevel < 70
    ? "🟡 Alert"
    : "🔴 SOS Ready"}
</p>
    </div>

  </div>

  <ShakeDetector
    onShake={handleSOS}
    onMotionChange={setMotionLevel}
  />
</div>
  </div>
  <div className="contacts-grid">

  <div className="contact-form-card">
    

    <ContactForm
      formData={formData}
      handleChange={handleChange}
      addContact={addContact}
      message={contactMessage}
    />
  </div>

  <div className="contact-list-card">
    <ContactList
      contacts={contacts}
      deleteContact={deleteContact}
    />
  </div>

</div>
</div>
    </div>
  );
}




export default Dashboard;
