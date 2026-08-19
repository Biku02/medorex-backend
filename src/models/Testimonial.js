const mongoose = require("mongoose");
const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, default: "Verified Patient" },
    photo: { type: String, default: "" },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);
module.exports = mongoose.model("Testimonial", testimonialSchema);
