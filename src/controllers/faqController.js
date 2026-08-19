const Faq = require("../models/Faq");
const asyncHandler = require("../utils/asyncHandler");

const getFaqs = asyncHandler(async (req, res) => {
  const faqs = await Faq.find().sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: faqs });
});

module.exports = { getFaqs };
