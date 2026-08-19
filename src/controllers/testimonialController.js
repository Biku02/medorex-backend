const Testimonial = require("../models/Testimonial");
const asyncHandler = require("../utils/asyncHandler");

const getTestimonials = asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find().sort({ createdAt: -1 });
  res.json({ success: true, data: testimonials });
});

module.exports = { getTestimonials };
