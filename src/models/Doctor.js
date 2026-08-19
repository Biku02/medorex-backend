const mongoose = require("mongoose");

const doctorReviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    specialization: { type: String, required: true, index: true },
    education: { type: String, required: true },
    experience: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
    fees: { type: Number, required: true, min: 0 },
    languages: [{ type: String }],
    availableToday: { type: Boolean, default: false },
    about: { type: String, default: "" },
    clinicAddress: { type: String, default: "" },
    reviews: [doctorReviewSchema],
  },
  { timestamps: true }
);

doctorSchema.pre("save", function () {
  if (this.reviews?.length) {
    this.reviewsCount = this.reviews.length;
    this.rating = Number(
      (this.reviews.reduce((sum, r) => sum + r.rating, 0) / this.reviews.length).toFixed(1)
    );
  }
});

module.exports = mongoose.model("Doctor", doctorSchema);