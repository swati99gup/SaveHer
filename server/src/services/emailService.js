import dotenv from "dotenv";
dotenv.config();

import SibApiV3Sdk from "sib-api-v3-sdk";

const apiInstance =
  new SibApiV3Sdk.TransactionalEmailsApi();

const apiKey =
  SibApiV3Sdk.ApiClient.instance.authentications["api-key"];

apiKey.apiKey = process.env.BREVO_API_KEY;

const escapeHtml = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (char) => `&#${char.charCodeAt(0)};`
  );

const sendMail = async (toEmail, subject, htmlContent) => {
  const email = new SibApiV3Sdk.SendSmtpEmail();

  email.subject = subject;
  email.htmlContent = htmlContent;
  email.sender = {
    name: "SaveHer",
    email: "swatigupta060605@gmail.com"
  };
  email.to = [{ email: toEmail }];

  try {
    await apiInstance.sendTransacEmail(email);
  } catch (err) {
    // Don't log the whole error: it can contain the API key
    console.error(
      "Failed to send email:",
      err.message,
      err.response?.text ?? ""
    );

    throw err;
  }
};

export const sendCodeMail = (toEmail, code, purpose) => {
  const action =
    purpose === "reset"
      ? "reset your password"
      : "verify your email";

  return sendMail(
    toEmail,
    `Your SaveHer code to ${action}`,
    `
      <p>Use this code to ${action}:</p>

      <h1>${code}</h1>

      <p>
        It works for 10 minutes. Don't share it with anyone.
        If you didn't ask for it, ignore this email.
      </p>
    `
  );
};

export const sendSOSMail = (
  toEmail,
  userName,
  latitude,
  longitude,
  trackingLink
) => {
  const locationLink =
    `https://maps.google.com/?q=${latitude},${longitude}`;

  return sendMail(
    toEmail,
    "🚨 SOS EMERGENCY ALERT",
    `
      <h2>🚨 EMERGENCY ALERT 🚨</h2>

      <p>
        <strong>${escapeHtml(userName)}</strong>
        may be in danger.
      </p>

      <p>
        <a href="${trackingLink}">
          <strong>Follow live location</strong>
        </a>
        (log in to SaveHer to see it)
      </p>

      <p>
        <a href="${locationLink}">
          Open the location where SOS was sent
        </a>
      </p>

      <br><br>

      <p>
        Please contact immediately.
      </p>
    `
  );
};
