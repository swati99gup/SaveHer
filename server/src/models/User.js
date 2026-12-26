import mongoose from "mongoose";

const userSchema =
new mongoose.Schema({

  name: String,

  email: {
    type: String,
    unique: true
  },

  phone: String,

  password: String,

  // Logins from before this moment stop working
  passwordChangedAt: Date,

  // false until a new user enters the code we email them.
  // Accounts made before this check don't have the field.
  emailVerified: Boolean,

  // Current sign-up or password reset code (hashed)
  authCode: {
    type: new mongoose.Schema({
      hash: String,
      purpose: String,
      expiresAt: Date,
      attempts: Number,
      sentAt: Date,
      sends: Number,
      windowStart: Date
    }, { _id: false }),
    select: false
  },

  fcmToken: String,

  emergencyContacts: [

    {
      type:
        mongoose.Schema.Types.ObjectId,

      ref: "User"
    }
  ]
});

const User = mongoose.model(
  "User",
  userSchema
);

// Exact match first, then ignoring capital letters
export const findUserByEmail = async (email) =>
  (await User.findOne({ email: email.trim() })) ??
  User.findOne({ email: email.trim() })
    .collation({ locale: "en", strength: 2 });

export default User;