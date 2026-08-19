const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    brand: { type: String, required: true, trim: true },
    category: { type: String, required: true, index: true },
    image: { type: String, required: true },
    images: [{ type: String }],
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
    stock: { type: Number, default: 0, min: 0 },
    prescriptionRequired: { type: Boolean, default: false },
    packSize: { type: String, default: "" },
    manufacturer: { type: String, default: "" },
    description: { type: String, default: "" },
    uses: [{ type: String }],
    sideEffects: [{ type: String }],
    dosage: { type: String, default: "" },
    reviews: [reviewSchema],
  },
  { timestamps: true }
);

medicineSchema.index({ name: "text", brand: "text", category: "text" });

medicineSchema.pre("save", function () {
  if (this.mrp > 0) this.discount = Math.round(((this.mrp - this.price) / this.mrp) * 100);
  if (this.reviews?.length) {
    this.reviewsCount = this.reviews.length;
    this.rating = Number((this.reviews.reduce((s, r) => s + r.rating, 0) / this.reviews.length).toFixed(1));
  }
});

module.exports = mongoose.model("Medicine", medicineSchema);