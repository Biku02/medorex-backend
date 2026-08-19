const mongoose = require("mongoose");

const healthPackageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    tests: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0 },
    image: { type: String, required: true },
    description: { type: String, default: "" },
    includes: [{ type: String }],
  },
  { timestamps: true }
);

healthPackageSchema.pre("save", function () {
  if (this.mrp > 0) {
    this.discount = Math.round(((this.mrp - this.price) / this.mrp) * 100);
  }
});

module.exports = mongoose.model("HealthPackage", healthPackageSchema);