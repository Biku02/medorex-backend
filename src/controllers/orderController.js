const mongoose = require("mongoose");
const Order = require("../models/Order");
const Medicine = require("../models/Medicine");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

const DELIVERY_FEE = 40;
const TAX_RATE = 0.05;
const FREE_DELIVERY_THRESHOLD = 499;

const generateOrderNumber = () => `ORD-${Math.floor(70000 + Math.random() * 9999)}`;

/**
 * POST /api/v1/orders (protected)
 * Body: { items: [{ medicineId, qty }], deliveryAddress, paymentMethod, couponCode }
 * Prices are always recalculated server-side from the DB — never trust client-sent prices/totals.
 */
const createOrder = asyncHandler(async (req, res) => {
  const { items, deliveryAddress, paymentMethod, couponCode } = req.body;

  if (!items || !items.length) throw new ApiError(400, "Order must contain at least one item");
  if (!deliveryAddress) throw new ApiError(400, "deliveryAddress is required");
  if (!paymentMethod) throw new ApiError(400, "paymentMethod is required");

  const medicineIds = items.map((i) => i.medicineId);
  const medicines = await Medicine.find({ _id: { $in: medicineIds } });

  const orderItems = items.map(({ medicineId, qty }) => {
    const medicine = medicines.find((m) => m._id.toString() === medicineId);
    if (!medicine) throw new ApiError(404, `Medicine not found: ${medicineId}`);
    if (medicine.stock < qty) throw new ApiError(400, `Insufficient stock for ${medicine.name}`);
    return { medicine: medicine._id, name: medicine.name, image: medicine.image, qty, price: medicine.price };
  });

  const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discountAmount = couponCode?.toUpperCase() === "MEDOREX25" ? Math.round(subtotal * 0.25) : 0;
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const tax = Math.round((subtotal - discountAmount) * TAX_RATE);
  const total = subtotal - discountAmount + deliveryFee + tax;

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: orderItems,
    subtotal,
    discountAmount,
    deliveryFee,
    tax,
    total,
    couponCode: discountAmount ? couponCode.toUpperCase() : null,
    deliveryAddress,
    paymentMethod,
    status: "Order Confirmed",
    timeline: [{ label: "Order Confirmed", date: new Date().toLocaleString("en-IN"), done: true }],
  });

  // Decrement stock for each purchased medicine.
  await Promise.all(
    orderItems.map((i) => Medicine.findByIdAndUpdate(i.medicine, { $inc: { stock: -i.qty } }))
  );

  res.status(201).json({ success: true, data: order });
});

/** GET /api/v1/orders (protected) — the current user's order history */
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

/** GET /api/v1/orders/:id (protected) */
const getOrderById = asyncHandler(async (req, res) => {
  const query = mongoose.isValidObjectId(req.params.id)
    ? { _id: req.params.id }
    : { orderNumber: req.params.id };

  const order = await Order.findOne({ ...query, user: req.user._id });
  if (!order) throw new ApiError(404, "Order not found");

  res.json({ success: true, data: order });
});

module.exports = { createOrder, getMyOrders, getOrderById };
