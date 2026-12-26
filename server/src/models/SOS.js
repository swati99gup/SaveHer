import mongoose from "mongoose";

const sosSchema = new mongoose.Schema({

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  latitude: Number,

  longitude: Number,

  // When the position above was last updated
  updatedAt: Date,

  // Live sharing: who may watch, and until when
  active: Boolean,

  expiresAt: Date,

  contacts: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  ],

  createdAt: {
    type: Date,
    default: Date.now
  }

});

export default mongoose.model(
  "SOS",
  sosSchema
);