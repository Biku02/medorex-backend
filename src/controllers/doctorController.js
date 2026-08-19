const Doctor = require("../models/Doctor");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

const getDoctors = asyncHandler(async (req, res) => {
  const { search = "", specialization = "All", availableToday, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (search) filter.name = { $regex: search, $options: "i" };
  if (specialization && specialization !== "All") filter.specialization = specialization;
  if (availableToday === "true") filter.availableToday = true;

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.max(1, Number(limit));

  const [items, total] = await Promise.all([
    Doctor.find(filter).sort({ rating: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    Doctor.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) || 1 },
  });
});

const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) throw new ApiError(404, "Doctor not found");
  res.json({ success: true, data: doctor });
});

const getSpecializations = asyncHandler(async (req, res) => {
  const specializations = await Doctor.distinct("specialization");
  res.json({ success: true, data: specializations });
});

const addDoctorReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  if (!rating || !comment) throw new ApiError(400, "rating and comment are required");

  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) throw new ApiError(404, "Doctor not found");

  doctor.reviews.push({ user: req.user._id, userName: req.user.fullName, rating, comment });
  await doctor.save();

  res.status(201).json({ success: true, data: doctor });
});

module.exports = { getDoctors, getDoctorById, getSpecializations, addDoctorReview };
