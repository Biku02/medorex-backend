const Offer = require("../models/Offer");
const asyncHandler = require("../utils/asyncHandler");

const getOffers = asyncHandler(async (req, res) => {
  const offers = await Offer.find({ active: true }).sort({ createdAt: -1 });
  res.json({ success: true, data: offers });
});

module.exports = { getOffers };
