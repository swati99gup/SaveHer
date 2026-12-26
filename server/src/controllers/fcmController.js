import User from "../models/User.js";

export const saveFCMToken =
async (req, res) => {

  try {

    const { token } = req.body ?? {};

    // null clears the token on logout
    if (token !== null && (typeof token !== "string" || !token)) {

      return res.status(400).json({

        message: "Invalid FCM token"
      });
    }

    // A device belongs to whoever logged in on it last
    if (token) {

      await User.updateMany(
        { fcmToken: token, _id: { $ne: req.user.id } },
        { fcmToken: null }
      );
    }

    await User.findByIdAndUpdate(

      req.user.id,

      {
        fcmToken: token
      }
    );

    res.json({

      message:
        "FCM Token Saved"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({

      error: err.message
    });
  }
};