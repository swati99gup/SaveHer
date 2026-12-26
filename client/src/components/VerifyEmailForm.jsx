import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config";

function VerifyEmailForm({ email, password }) {

  const navigate = useNavigate();

  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (path, body) => {

    setLoading(true);
    setMessage("");

    try {

      const res = await axios.post(
        `${API_URL}/api/auth/${path}`,
        body
      );

      return res.data;

    } catch (err) {

      setMessage(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );

    } finally {

      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    const data = await send(
      "verify-email",
      { email, password, code }
    );

    if (data) {
      localStorage.setItem("token", data.token);
      navigate("/dashboard");
    }
  };

  const handleResend = async () => {

    const data = await send("resend-code", { email });

    if (data) setMessage(data.message);
  };

  return (
    <div className="auth-page">

      <form
        onSubmit={handleSubmit}
        className="auth-card"
      >

        <div className="auth-logo">📧</div>

        <h1 className="auth-title">
          Verify Your Email
        </h1>

        <p className="auth-subtitle">
          Enter the 6-digit code sent to {email}.
          Check your Spam folder too.
        </p>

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
          {loading ? "Please wait..." : "Verify"}
        </button>

        <p className="auth-link">
          Didn't get it?{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={loading}
            className="auth-text-btn"
          >
            Send a new code
          </button>
        </p>

      </form>

    </div>
  );
}

export default VerifyEmailForm;
