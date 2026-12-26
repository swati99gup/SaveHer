import { useState } from "react";
import axios from "axios";
import { API_URL } from "../config";
import { useNavigate, useLocation, Link } from "react-router-dom";
import VerifyEmailForm from "../components/VerifyEmailForm";

function Login() {

  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [verifying, setVerifying] =
    useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      const res = await axios.post(
        `${API_URL}/api/auth/login`,
        formData
      );

      localStorage.setItem(
        "token",
        res.data.token
      );

      navigate(
        location.state?.from || "/dashboard"
      );

    } catch (err) {

      if (err.response?.data?.needsVerification) {
        setVerifying(true);
        return;
      }

      console.log(err);

      alert(
        err.response?.data?.message || "Login failed"
      );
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
        Welcome Back
      </h1>

      <p className="auth-subtitle">
        Sign in to access SafeMe
      </p>

      <input
        type="email"
        name="email"
        placeholder="Email"
        onChange={handleChange}
        className="auth-input"
      />

      <div className="password-wrapper">

        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
          className="auth-input"
        />

      </div>

      <button
        type="submit"
        className="auth-btn"
      >
        Login
      </button>

      <p className="auth-link">
        <Link to="/forgot-password">
          Forgot password?
        </Link>
      </p>

      <p className="auth-link">

        No account?{" "}

        <Link to="/signup">
          Signup
        </Link>

      </p>

    </form>

  </div>
);
}

export default Login;
