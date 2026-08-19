const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    medicine: { type: mongoose.Schema.Types.ObjectId, ref: "Medicine", required: true },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const timelineStepSchema = new mongoose.Schema(
  { label: { type: String, required: true }, date: { type: String, required: true }, done: { type: Boolean, default: false } },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [orderItemSchema], validate: (v) => v.length > 0 },
    subtotal: { type: Number, required: true },
    discountAmount: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true },
    couponCode: { type: String, default: null },
    deliveryAddress: { type: String, required: true },
    paymentMethod: { type: String, enum: ["COD", "UPI", "CREDIT_CARD", "DEBIT_CARD"], required: true },
    status: {
      type: String,
      enum: ["Order Confirmed", "Packed", "Out for Delivery", "Delivered", "Cancelled"],
      default: "Order Confirmed",
    },
    timeline: { type: [timelineStepSchema], default: [] },
    deliveryAgent: {
      name: { type: String, default: "" },
      phone: { type: String, default: "" },
      rating: { type: Number, default: 0 },
    },
    prescriptionUrl: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
