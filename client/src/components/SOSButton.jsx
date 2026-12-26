function SOSButton({
  handleSOS,
  loading,
  message
}) {
  return (
    <div className="sos-container">

      <button
        onClick={handleSOS}
        disabled={loading}
        className={`sos-btn ${
          loading ? "sos-loading" : ""
        }`}
      >
        {loading ? "Sending..." : "SOS"}
      </button>

      <p className="sos-description">
        Tap to alert your emergency contacts
        and share your live location for 2 hours.
      </p>

      {message && (
        <p className="sos-message">
          {message}
        </p>
      )}

    </div>
  );
}

export default SOSButton;
