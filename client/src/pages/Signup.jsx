import { useState } from "react";
import axios from "axios";
import { API_URL } from "../config";
import { Link } from "react-router-dom";
import VerifyEmailForm from "../components/VerifyEmailForm";

function Signup() {

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [verifying, setVerifying] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
if (
  !formData.name ||
  !formData.email ||
  !formData.password
) {
  alert("Please fill all fields");
  return;
}
    setLoading(true);

    try {

      await axios.post(
        `${API_URL}/api/auth/signup`,
        formData
      );

      setVerifying(true);

    } catch (err) {
      console.log(err);
      alert(
        err.response?.data?.message || "Signup failed"
      );
    } finally {
      setLoading(false);
    }
  };

if (verifying) {
  return (
    <VerifyEmailForm
      email={formData.email}
      password={formData.password}
    />
  );
}

return (
  <div className="auth-page">

    <form
      onSubmit={handleSubmit}
      className="auth-card"
    >

      <div className="auth-logo">
        🛡️
      </div>

      <h1 className="auth-title">
        Create Account
      </h1>

      <p className="auth-subtitle">
        Join SafeMe and stay protected
      </p>

      <input
        type="text"
        name="name"
        placeholder="Full Name"
        value={formData.name}
        onChange={handleChange}
        className="auth-input"
      />

      <input
        type="email"
        name="email"
        placeholder="Email"
        value={formData.email}
        onChange={handleChange}
        className="auth-input"
      />

      <input
        type="password"
        name="password"
        placeholder="Password (at least 8 characters)"
        minLength={8}
        value={formData.password}
        onChange={handleChange}
        className="auth-input"
      />

      <button
        type="submit"
        disabled={loading}
        className="auth-btn"
      >
        {loading ? "Please wait..." : "Signup"}
      </button>

      <p className="auth-link">
        Already have an account?{" "}

        <Link to="/">
          Login
        </Link>
      </p>

    </form>

  </div>
);
}


export default Signup;
