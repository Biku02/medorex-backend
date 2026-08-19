const HealthPackage = require("../models/HealthPackage");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

const getHealthPackages = asyncHandler(async (req, res) => {
  const packages = await HealthPackage.find().sort({ price: 1 });
  res.json({ success: true, data: packages });
});

const getHealthPackageById = asyncHandler(async (req, res) => {
  const pkg = await HealthPackage.findById(req.params.id);
  if (!pkg) throw new ApiError(404, "Health package not found");
  res.json({ success: true, data: pkg });
});

module.exports = { getHealthPackages, getHealthPackageById };
