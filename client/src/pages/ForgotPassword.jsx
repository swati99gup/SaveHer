import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { API_URL } from "../config";

function ForgotPassword() {

  const navigate = useNavigate();

  const [codeSent, setCodeSent] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {

    e.preventDefault();
    setMessage("");

    if (codeSent && password !== confirm) {
      setMessage("The passwords don't match");
      return;
    }

    setLoading(true);

    try {

      const res = await axios.post(
        `${API_URL}/api/auth/${
          codeSent ? "reset-password" : "forgot-password"
        }`,
        codeSent ? { email, code, password } : { email }
      );

      if (codeSent) {
        alert(res.data.message);
        navigate("/");
        return;
      }

      setCodeSent(true);
      setMessage(res.data.message);

    } catch (err) {

      setMessage(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );

    } finally {

      setLoading(false);
    }
  };

  const startAgain = () => {
    setCodeSent(false);
    setCode("");
    setMessage("");
  };

  return (
    <div className="auth-page">

      <form
        onSubmit={handleSubmit}
        className="auth-card"
      >

        <div className="auth-logo">🔑</div>

        <h1 className="auth-title">
          Reset Password
        </h1>

        <p className="auth-subtitle">
          {codeSent
            ? `Enter the code sent to ${email} and choose a new password`
            : "Enter your email and we'll send you a code"}
        </p>

        {!codeSent && (
          <input
            type="email"
            placeholder="Email"
            aria-label="Email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="auth-input"
            required
          />
        )}

        {codeSent && (
          <>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="6-digit code"
              aria-label="6-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="auth-input"
              required
            />

            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              placeholder="New password (at least 8 characters)"
              aria-label="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="auth-input"
              required
            />

            <input
              type="password"
              autoComplete="new-password"
              placeholder="Confirm new password"
              aria-label="Confirm new password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="auth-input"
              required
            />
          </>
        )}

        {message && (
          <p className="auth-subtitle" role="status">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="auth-btn"
        >
          {loading
            ? "Please wait..."
            : codeSent ? "Change Password" : "Send Code"}
        </button>

        {codeSent && (
          <button
            type="button"
            onClick={startAgain}
            className="auth-text-btn"
          >
            Send a new code
          </button>
        )}

        <p className="auth-link">
          <Link to="/">Back to Login</Link>
        </p>

      </form>

    </div>
  );
}

export default ForgotPassword;
