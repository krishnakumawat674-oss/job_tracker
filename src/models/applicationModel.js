
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
    },

    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },

    jobRole: {
      type: String,
      required: [true, "Job role is required"],
      trim: true,
    },

    experience: {
      type: String,
      trim: true,
      default: "Not specified",
    },

    skills: {
      type: [
        {
          type: String,
          trim: true,
        },
      ],
      default: [],
    },

    degree: {
      type: [
        {
          type: String,
          trim: true,
        },
      ],
      default: [],
    },

    status: {
      type: String,
      required: [true, "Application status is required"],
      enum: {
        values: [
          "Applied",
          "Interview",
          "Rejected",
          "Offer",
        ],
        message: "Please provide a valid application status",
      },
      default: "Applied",
      trim: true,
    },

    applicationDate: {
      type: Date,
      default: Date.now,
    },

    jobUrl: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: function (value) {
          if (!value) return true;

          try {
            const url = new URL(value);
            return ["http:", "https:"].includes(url.protocol);
          } catch {
            return false;
          }
        },
        message: "Please provide a valid HTTP or HTTPS job URL",
      },
    },

    notes: {
      type: [
        {
          type: String,
          trim: true,
        },
      ],
      default: [],
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: [true, "Application owner is required"],
    },
  },
  { timestamps: true }
);

const applicationModel = mongoose.model(
  "application",
  applicationSchema
);

module.exports = applicationModel;