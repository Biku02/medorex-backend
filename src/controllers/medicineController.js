const Medicine = require("../models/Medicine");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

const getMedicines = asyncHandler(async (req, res) => {
  const { search = "", category = "All", prescriptionOnly, otcOnly, maxPrice, sortBy = "popular", page = 1, limit = 8 } = req.query;

  const filter = {};
  if (search) filter.name = { $regex: search, $options: "i" };
  if (category && category !== "All") filter.category = category;
  if (prescriptionOnly === "true") filter.prescriptionRequired = true;
  if (otcOnly === "true") filter.prescriptionRequired = false;
  if (maxPrice) filter.price = { $lte: Number(maxPrice) };

  const sortMap = { "price-low": { price: 1 }, "price-high": { price: -1 }, rating: { rating: -1 }, popular: { reviewsCount: -1 } };
  const sort = sortMap[sortBy] || sortMap.popular;

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.max(1, Number(limit));

  const [items, total] = await Promise.all([
    Medicine.find(filter).sort(sort).skip((pageNum - 1) * limitNum).limit(limitNum),
    Medicine.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) || 1 },
  });
});

const getMedicineById = asyncHandler(async (req, res) => {
  const medicine = await Medicine.findById(req.params.id);
  if (!medicine) throw new ApiError(404, "Medicine not found");
  res.json({ success: true, data: medicine });
});

const getRelatedMedicines = asyncHandler(async (req, res) => {
  const medicine = await Medicine.findById(req.params.id);
  if (!medicine) throw new ApiError(404, "Medicine not found");
  const related = await Medicine.find({ category: medicine.category, _id: { $ne: medicine._id } }).limit(4);
  res.json({ success: true, data: related });
});

const addMedicineReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  if (!rating || !comment) throw new ApiError(400, "rating and comment are required");

  const medicine = await Medicine.findById(req.params.id);
  if (!medicine) throw new ApiError(404, "Medicine not found");

  medicine.reviews.push({ user: req.user._id, userName: req.user.fullName, rating, comment });
  await medicine.save();

  res.status(201).json({ success: true, data: medicine });
});

module.exports = { getMedicines, getMedicineById, getRelatedMedicines, addMedicineReview };
