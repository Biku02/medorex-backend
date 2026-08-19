const User = require("../models/User");
const Medicine = require("../models/Medicine");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeObject() });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, email, avatar } = req.body;
  if (fullName) req.user.fullName = fullName;
  if (email !== undefined) req.user.email = email;
  if (avatar !== undefined) req.user.avatar = avatar;
  await req.user.save();
  res.json({ success: true, user: req.user.toSafeObject() });
});

const addAddress = asyncHandler(async (req, res) => {
  const { label, line, city, state, pincode, isDefault } = req.body;
  if (!label || !line || !city || !state || !pincode) {
    throw new ApiError(400, "label, line, city, state and pincode are required");
  }
  if (isDefault) req.user.addresses.forEach((a) => (a.isDefault = false));
  req.user.addresses.push({ label, line, city, state, pincode, isDefault: !!isDefault });
  await req.user.save();
  res.status(201).json({ success: true, addresses: req.user.addresses });
});

const updateAddress = asyncHandler(async (req, res) => {
  const address = req.user.addresses.id(req.params.addressId);
  if (!address) throw new ApiError(404, "Address not found");

  const { label, line, city, state, pincode, isDefault } = req.body;
  if (label !== undefined) address.label = label;
  if (line !== undefined) address.line = line;
  if (city !== undefined) address.city = city;
  if (state !== undefined) address.state = state;
  if (pincode !== undefined) address.pincode = pincode;
  if (isDefault) {
    req.user.addresses.forEach((a) => (a.isDefault = false));
    address.isDefault = true;
  }

  await req.user.save();
  res.json({ success: true, addresses: req.user.addresses });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const address = req.user.addresses.id(req.params.addressId);
  if (!address) throw new ApiError(404, "Address not found");
  address.deleteOne();
  await req.user.save();
  res.json({ success: true, addresses: req.user.addresses });
});

const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate("wishlist");
  res.json({ success: true, data: user.wishlist });
});

const toggleWishlist = asyncHandler(async (req, res) => {
  const { medicineId } = req.params;
  const medicine = await Medicine.findById(medicineId);
  if (!medicine) throw new ApiError(404, "Medicine not found");

  const exists = req.user.wishlist.some((id) => id.toString() === medicineId);
  if (exists) {
    req.user.wishlist = req.user.wishlist.filter((id) => id.toString() !== medicineId);
  } else {
    req.user.wishlist.push(medicineId);
  }
  await req.user.save();

  res.json({ success: true, wishlisted: !exists, wishlist: req.user.wishlist });
});

module.exports = { getProfile, updateProfile, addAddress, updateAddress, deleteAddress, getWishlist, toggleWishlist };
