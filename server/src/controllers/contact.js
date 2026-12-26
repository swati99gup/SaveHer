import User, { findUserByEmail } from "../models/User.js";
import { removeWatcher } from "../services/tracking.js";

export const addContact =
async (req, res) => {

  try {

    const { email } = req.body ?? {};

    if (typeof email !== "string" || !email.trim()) {

      return res.status(400).json({

        message:
          "Contact email is required"
      });
    }

    // FIND USER

    const contactUser =

      await findUserByEmail(email);

    if (
      !contactUser ||
      contactUser.emailVerified === false
    ) {

      return res.status(404).json({

        message:
          "This person needs to sign up before you can add them"
      });
    }

    if (contactUser._id.equals(req.user.id)) {

      return res.status(400).json({

        message:
          "You can't add yourself as an emergency contact"
      });
    }

    const user =

      await User.findById(
        req.user.id
      );

    // AVOID DUPLICATES

    const alreadyAdded =

      user.emergencyContacts.includes(
        contactUser._id
      );

    if (alreadyAdded) {

      return res.json({

        message:
          "Already Added"
      });
    }

    user.emergencyContacts.push(
      contactUser._id
    );

    await user.save();

    res.json({

      message:
        "Emergency Contact Added"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({

      error:
        err.message
    });
  }
};
export const getContacts =
async (req, res) => {

  try {

    const user =

      await User.findById(
        req.user.id
      ).populate(

        "emergencyContacts",

        "name email phone"
      );

    res.json(
      user.emergencyContacts
    );

  } catch (err) {

    res.status(500).json({

      error:
        err.message
    });
  }
};
export const deleteContact = async (
  req,
  res
) => {

  try {

    const user = await User.findById(
      req.user.id
    );

    user.emergencyContacts =
      user.emergencyContacts.filter(

        (contact) =>

          contact._id.toString() !==
          req.params.id
      );

    await user.save();

    // They must not keep watching a live SOS
    await removeWatcher(user._id, req.params.id);

    res.json({
      message: "Contact Deleted"
    });

  } catch (err) {

    res.status(500).json({
      error: err.message
    });
  }
};